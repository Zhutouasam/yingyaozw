"""校验已抓取资料头像并压缩为本地缩略图；不接触原名单联系方式。"""
import argparse
import hashlib
import json
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('report', type=Path, help='仓库外抓取结果，只取成功图片的来源证据')
    args = parser.parse_args()
    reports = {item['id']: item for item in json.loads(args.report.read_text())}
    target = ROOT / 'shared/creators/community.json'
    records = json.loads(target.read_text())
    evidence = []
    for record in records:
        record['avatar'] = ''
        file = ROOT / 'public/assets/amazon-creators-20261214' / (record['id'] + '.jpg')
        if not file.exists() or reports.get(record['id'], {}).get('status') != 'verified-profile-image':
            continue
        with Image.open(file) as image:
            image = ImageOps.exif_transpose(image).convert('RGB')
            image.thumbnail((180, 180))
            image.save(file, format='JPEG', quality=85, optimize=True)
        record['avatar'] = '/assets/amazon-creators-20261214/' + file.name
        evidence.append({'id': record['id'], 'imageUrl': reports[record['id']]['imageUrl'],
                         'retrievedDate': '2026-12-14', 'sha256': hashlib.sha256(file.read_bytes()).hexdigest()})
    target.write_text(json.dumps(records, ensure_ascii=False, indent=2) + '\n')
    (ROOT / 'shared/creators/community-photos.json').write_text(json.dumps(evidence, indent=2) + '\n')
    provenance_file = ROOT / 'shared/creators/community-provenance.json'
    provenance = json.loads(provenance_file.read_text())
    provenance.update({'verifiedProfileImages': len(evidence), 'initialsFallback': len(records) - len(evidence),
                       'photoAttempts': len(reports), 'verificationRequired': any(row['status'] == 'verification-required' for row in reports.values())})
    provenance_file.write_text(json.dumps(provenance, ensure_ascii=False, indent=2) + '\n')
    print(json.dumps({'images': len(evidence), 'fallback': len(records) - len(evidence)}))


if __name__ == '__main__':
    main()
