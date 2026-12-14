"""从私有原始名单生成公开白名单；不复制邮箱、店铺链接或原始文件。"""
import argparse
import hashlib
import json
import re
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
CATEGORY_MAP = {
    'Appliances': ['kitchen'], 'Arts, Crafts & Sewing': ['crafts'],
    'Automotive': ['auto'], 'Baby': ['parenting'], 'Beauty': ['beauty'],
    'Clothing, Shoes & Jewelry': ['fashion'], 'Electronics': ['tech'],
    'Grocery & Gourmet Food': ['food'], 'Health & Personal Care': ['health'],
    'Home & Kitchen': ['home', 'kitchen'], 'Industrial & Scientific': ['tools'],
    'Musical Instruments': ['music'], 'Office Products': ['office'],
    'Patio, Lawn & Garden': ['garden', 'outdoor'], 'Pet Supplies': ['pets'],
    'Sports & Outdoors': ['fitness', 'outdoor'], 'Tools & Home Improvement': ['tools'],
    'Toys & Games': ['toys']
}
METHODS = {
    'Affiliate Network': ('联盟推广', 'Affiliate network'),
    'Commerce Tools': ('电商工具', 'Commerce tools'),
    'Content/Review': ('内容测评', 'Content & reviews'),
    'Deal/Coupon': ('优惠分享', 'Deals & coupons'),
    'Loyalty/Rewards': ('会员奖励', 'Loyalty & rewards'),
    'Media Buying': ('媒体投放', 'Media buying'),
    'Social influencer': ('社交内容', 'Social content')
}


def clean_text(value):
    text = str(value or '')
    # 先去HTML和链接，再逐句排除邮件、电话、社媒handle等联系入口。
    text = re.sub(r'<[^>]*>', ' ', text)
    text = re.sub(r'https?://\S+|www\.\S+', ' ', text, flags=re.I)
    sentences = re.split(r'(?<=[.!?])\s+|[\r\n]+', text)
    private = re.compile(r'@|\b(?:email|e-mail|contact|reach me|DM me|whatsapp|telegram|phone|text me|call me|follow me|instagram:|tiktok:|youtube:|link in bio)\b|\+?\d[\d ()-]{7,}\d', re.I)
    safe = ' '.join(part for part in sentences if not private.search(part))
    return re.sub(r'\s+', ' ', safe).strip()[:1600]


def storefront_key(value):
    url = urlsplit(str(value))
    return (url.netloc.lower().removeprefix('www.') + url.path.rstrip('/')).lower()


def generate(source):
    data = json.loads(source.read_text())
    groups = {}
    for row in data['influencers']:
        key = storefront_key(row.get('amazon_storefront', '')) or 'id:' + str(row['id'])
        groups.setdefault(key, []).append(row)
    labels = json.loads((ROOT / 'shared/creators/categories.json').read_text())
    label_by_id = {row['id']: row['zh'] for row in labels}
    label_by_id['crafts'] = '手工创作'
    records, photos = [], []
    for rows in groups.values():
        first = rows[0]
        categories = sorted({category for row in rows for value in row['categories']
                             for category in CATEGORY_MAP.get(value, ['general'])}) or ['general']
        methods = sorted({value for row in rows for value in row['promotion_methods']})
        biography = clean_text(' '.join(dict.fromkeys(row.get('description', '') for row in rows)))
        identifier = 'SI' + str(first['id']).zfill(4)
        zh = '公开资料记录的产品方向：' + '、'.join(label_by_id[key] for key in categories) + '。'
        if not any(row['categories'] for row in rows):
            zh = '原始公开资料未提供产品品类，具体内容方向需进一步确认。'
        records.append({
            'id': identifier, 'name': clean_text(first['name']) or identifier, 'price': '350 起',
            'source': 'community', 'categories': categories,
            'description': {'zh': zh, 'en': biography or 'No biography was provided in the public source. Confirm content fit and availability before shortlisting.'},
            'biography': biography,
            'methods': [{'zh': METHODS[value][0], 'en': METHODS[value][1]} for value in methods if value in METHODS],
            'avatar': ('/assets/amazon-creators-20261214/' + identifier + '.jpg') if (ROOT / 'public/assets/amazon-creators-20261214' / (identifier + '.jpg')).exists() else '', 'snapshotDate': '2026-12-14', 'sourceRecordCount': len(rows)
        })
        url = urlsplit(first.get('amazon_storefront', ''))
        if url.netloc.lower() in ('amazon.com', 'www.amazon.com', 'us.amazon.com') and re.fullmatch(r'/shop/[A-Za-z0-9_.-]+/?', url.path):
            photos.append({'id': identifier, 'url': 'https://www.amazon.com' + url.path})
    return records, photos, len(data['influencers'])


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('source', type=Path)
    parser.add_argument('--photo-input', type=Path, required=True, help='仅写到仓库外的临时路径')
    args = parser.parse_args()
    if ROOT.resolve() in args.photo_input.resolve().parents:
        raise ValueError('头像抓取输入必须放在仓库外')
    records, photos, count = generate(args.source)
    destination = ROOT / 'shared/creators/community.json'
    destination.write_text(json.dumps(records, ensure_ascii=False, indent=2) + '\n')
    args.photo_input.write_text(json.dumps(photos))
    report = {'snapshotDate': '2026-12-14', 'sourcePage': 'https://stackinfluence.com/free-tools/free-amazon-influencer-finder-database',
              'sourceSha256': hashlib.sha256(args.source.read_bytes()).hexdigest(),
              'originalRecords': count, 'publicProfiles': len(records), 'mergedDuplicateRecords': count - len(records),
              'standardProfilePhotoCandidates': len(photos), 'contactsIncluded': False,
              'pricePolicy': {'ownerAuthorized': True, 'currency': 'CNY', 'startingPrice': 350, 'usdStartingPrice': 80, 'sourceProvided': False},
              'notes': 'Public discovery snapshot; not verified partners. Audience metrics and availability are not supplied; CNY350 starting price is set by the site owner, not the source.'}
    (ROOT / 'shared/creators/community-provenance.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')
    print(json.dumps(report))


if __name__ == '__main__':
    main()
