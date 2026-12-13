from pathlib import Path
import argparse,json,re,zipfile,xml.etree.ElementTree as E,hashlib,openpyxl
parser=argparse.ArgumentParser(description='导入红人公开资料；导出已授权的B/D/E/F/G列与头像，价格保持原表值。')
parser.add_argument('source',type=Path)
args=parser.parse_args()
root=Path(__file__).resolve().parents[1]
source=args.source
categories=[('home','家居生活','Home & Living'),('fashion','服装鞋包','Fashion & Accessories'),('tech','电子数码','Electronics'),('parenting','母婴亲子','Baby & Parenting'),('beauty','美妆个护','Beauty & Personal Care'),('general','综合测评','General Reviews'),('pets','宠物用品','Pet Supplies'),('outdoor','户外露营','Outdoors & Camping'),('tools','工具家装','Tools & Home Improvement'),('kitchen','厨房餐饮','Kitchen & Dining'),('fitness','运动健身','Sports & Fitness'),('health','健康护理','Health & Wellness'),('travel','旅行用品','Travel Essentials'),('toys','玩具游戏','Toys & Games'),('office','办公文具','Office & Stationery'),('seasonal','节庆装饰','Seasonal & Party'),('books','阅读文教','Books & Learning'),('food','食品饮料','Food & Beverages'),('garden','园艺庭院','Garden & Patio'),('auto','汽车用品','Automotive'),('music','乐器音乐','Musical Instruments')]
category_map={zh:(key,en) for key,zh,en in categories}
terms=dict(zip('电脑与外设|包袋与饰品|露营装备|食品与零食|儿童用品|乐器与配件|智能家居设备|办公与手工用品|宠物用品|充电器与电源配件|运动用品|旅行收纳与箱包|节庆与派对用品|玩具与益智游戏|手工与电动工具|服装|健身器材|家用清洁用品|户外推车|庭院与园艺用品|家居收纳用品|家具|汽车配件|健康护理用品|家居装饰|床品与床垫|鞋履|耳机与音箱|摄影与视频设备|图书与学习用品|家用灯具|婴幼儿用品|空气护理设备|营养补充品|美发与个护用品|彩妆用品|护肤品|投影设备|烹饪与烘焙工具|手机与平板配件|厨房小家电|杯具|厨房收纳用品|瑜伽与普拉提用品|户外电源'.split('|'),'computers and peripherals|bags and accessories|camping equipment|food and snacks|children’s products|musical instruments and accessories|smart home devices|office and craft supplies|pet supplies|chargers and power accessories|sports equipment|travel organizers and luggage|seasonal and party supplies|toys and educational games|hand and power tools|clothing|fitness equipment|household cleaning supplies|outdoor wagons|garden and patio supplies|home storage products|furniture|automotive accessories|health and wellness products|home decor|bedding and mattresses|footwear|headphones and speakers|photo and video equipment|books and learning supplies|home lighting|baby and toddler products|air care appliances|nutritional supplements|hair and personal care products|makeup|skincare|projectors|cooking and baking tools|phone and tablet accessories|small kitchen appliances|drinkware|kitchen organizers|yoga and Pilates equipment|portable power stations'.split('|')))
introductions=json.loads((Path(__file__).with_name('creator-introductions.json')).read_text())
def english(description,number):
 if number<=24:return introductions[description]
 parts=description.split('。');s=parts[0]
 if s=='分享 Amazon 产品的使用体验与选品内容':result='Shares product experiences and finds on Amazon.'
 elif s.startswith('分享'):
  names=s.removeprefix('分享').removesuffix('相关产品的使用体验与选品内容').split('、')
  result='Shares product experiences and finds in '+', '.join(category_map[n][1].lower() for n in names)+'.'
 elif s.startswith('以'):
  names=s.removeprefix('以').removesuffix('相关选品为主要内容方向').split('、')
  result='Focuses on product finds in '+', '.join(category_map[n][1].lower() for n in names)+'.'
 else:raise ValueError(description)
 if len(parts)>1 and parts[1]:
  if parts[1]=='页面包含多种产品的介绍视频':result+=' Features introduction videos for a range of products.'
  else:
   examples=parts[1].removeprefix('内容涵盖').removesuffix('等内容').split('、')
   result+=' Topics include '+', '.join(terms[t] for t in examples)+'.'
 return result
w=openpyxl.load_workbook(source,read_only=True,data_only=True);sheet=w.active
assert [sheet.cell(5,c).value for c in [2,4,5,6,7]]==['红人编号','红人名称','佣金（元）','红人类目','红人介绍'], '表头不匹配，停止导入'
with zipfile.ZipFile(source) as z:
 ns={'d':'http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing','a':'http://schemas.openxmlformats.org/drawingml/2006/main','r':'http://schemas.openxmlformats.org/officeDocument/2006/relationships'}
 rel={x.get('Id'):x.get('Target').lstrip('/') for x in E.fromstring(z.read('xl/drawings/_rels/drawing1.xml.rels'))}
 images={int(a.find('d:from/d:row',ns).text)+1:rel[a.find('.//a:blip',ns).get('{'+ns['r']+'}embed')] for a in E.fromstring(z.read('xl/drawings/drawing1.xml'))}
 records=[];assets={}
 for row, cells in enumerate(sheet.iter_rows(min_row=6), start=6):
  id=cells[1].value;name=cells[3].value;tags=cells[5].value;description=cells[6].value
  if not id:continue
  if not re.fullmatch(r'YY\d{3}',id):raise ValueError(id)
  image=images[row];suffix=Path(image).suffix.lower();avatar='/assets/creators-20261214/'+id+suffix
  assets[avatar]=z.read(image)
  records.append(dict(id=id,name=name,price=str(cells[4].value).strip(),categories=[category_map[c][0] for c in tags.split('、')],description={'zh':description,'en':english(description,int(id[2:]))},avatar=avatar))
 assert len(records)==422 and len({r['id'] for r in records})==422
 (root/'public/assets/creators-20261214').mkdir(parents=True,exist_ok=True)
 (root/'shared/creators').mkdir(parents=True,exist_ok=True)
 for avatar,data in assets.items():(root/'public'/avatar.lstrip('/')).write_bytes(data)
 (root/'shared/creators/records.json').write_text(json.dumps(records,ensure_ascii=False,indent=2)+'\n')
 (root/'shared/creators/categories.json').write_text(json.dumps([dict(id=key,zh=zh,en=en) for key,zh,en in categories],ensure_ascii=False,indent=2)+'\n')
 print('Published-safe data prepared',len(records),'avatars',len(images),'source SHA256',hashlib.sha256(source.read_bytes()).hexdigest())
