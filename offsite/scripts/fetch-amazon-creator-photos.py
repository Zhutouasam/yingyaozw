"""读取标准公开店铺的头像；仅返回已核实的profile image，不请求联系人接口。"""
import argparse
from concurrent.futures import ThreadPoolExecutor
import html
import json
from pathlib import Path
import re
import subprocess
from threading import Event, Lock
from time import sleep
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
PROFILE_IMAGE = re.compile(r'<img\b(?=[^>]*\bid="shop-influencer-profile-image")(?=[^>]*\bsrc="([^"]+)")[^>]*>')


def request(url):
    return subprocess.run(['curl', '--compressed', '--location', '--silent', '--show-error',
                           '--fail', '--max-time', '8', url], capture_output=True)


def collect(row, context):
    report, results, lock, stop = context
    if stop.is_set():
        return
    if not re.fullmatch(r'SI\d{4}', row['id']):
        raise ValueError('Unexpected profile ID')
    url = urlsplit(row['url'])
    if url.scheme != 'https' or url.netloc != 'www.amazon.com' or not url.path.startswith('/shop/'):
        raise ValueError('Only public Amazon shop profiles are accepted')
    sleep(0.4)
    response = request(row['url'])
    result = {'id': row['id'], 'status': 'unavailable'}
    if response.returncode == 0:
        page = response.stdout.decode('utf-8', errors='replace')
        if re.search(r'<title>[^<]*(?:Robot Check|CAPTCHA)|action="[^"]*validateCaptcha', page, re.I):
            stop.set()
            result['status'] = 'verification-required'
        else:
            match = PROFILE_IMAGE.search(page)
            if match:
                save_image(row, html.unescape(match[1]), result)
    elif b'429' in response.stderr:
        stop.set()
        result['status'] = 'rate-limited'
    with lock:
        results.append(result)
        report.write_text(json.dumps(results))


def save_image(row, image_url, result):
    if not image_url.startswith('https://m.media-amazon.com/images/'):
        return
    image = request(image_url)
    if image.returncode or not image.stdout.startswith(b'\xff\xd8') or len(image.stdout) > 1024 * 1024:
        return
    destination = ROOT / 'public/assets/amazon-creators-20261214'
    destination.mkdir(exist_ok=True)
    (destination / (row['id'] + '.jpg')).write_bytes(image.stdout)
    result.update({'status': 'verified-profile-image', 'imageUrl': image_url})


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('input', type=Path)
    parser.add_argument('report', type=Path)
    args = parser.parse_args()
    if ROOT in args.input.resolve().parents or ROOT in args.report.resolve().parents:
        raise ValueError('Input/report must remain outside the repository')
    rows = json.loads(args.input.read_text())
    results = json.loads(args.report.read_text()) if args.report.exists() else []
    if any(row['status'] in ('verification-required', 'rate-limited') for row in results):
        raise RuntimeError('Previous run requires verification or rate-limit recovery; no automatic retry')
    checked = {row['id'] for row in results}
    context = (args.report, results, Lock(), Event())
    with ThreadPoolExecutor(max_workers=4) as pool:
        list(pool.map(lambda row: collect(row, context), [row for row in rows if row['id'] not in checked]))
    print(json.dumps({'checked': len(results), 'images': sum(row['status'] == 'verified-profile-image' for row in results)}))


if __name__ == '__main__':
    main()
