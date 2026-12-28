import argparse, collections, concurrent.futures, datetime, hashlib, html, json, pathlib, re, subprocess, urllib.parse, urllib.request, xml.etree.ElementTree as ET
p=argparse.ArgumentParser();p.add_argument('--base',default='http://127.0.0.1:4183');p.add_argument('--phase',default='candidate');p.add_argument('--check-build-stability',action='store_true');args=p.parse_args()
ROOT=pathlib.Path('/opt/yingyao-offsite/releases/20261229-indexability');AUDIT=pathlib.Path('/opt/yingyao-audit');ORIGIN='https://www.yingyaozw.com'
ns={};source=(AUDIT/'audit.py').read_text();exec(source[:source.index("paths=['/'")],ns)
ns['BASE']=args.base.rstrip('/');ns['OUT']=AUDIT/'evidence'/args.phase;ns['OUT'].mkdir(exist_ok=True)
fetch=ns['fetch'];core=['/','/quote/','/creators/','/buyer-qa/','/services/amazon-offsite/','/services/facebook-groups/','/services/influencer-video/','/services/pr-media/'];paths=core+[x+'?lang=en' for x in core]
with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:results=list(pool.map(fetch,paths))
checks=[]
def check(ok,label):
 checks.append({'pass':bool(ok),'check':label})
 if not ok:print('FAIL:',label)
sitemap=fetch('/sitemap.xml');xml=(ns['OUT']/sitemap['evidence']).read_text();tree=ET.fromstring(xml);entries={x.find('{*}loc').text:x.find('{*}lastmod').text for x in tree}
check(len(entries)==16,'sitemap contains exactly 16 indexable language URLs')
by={path:item for path,item in zip(paths,results)}
depth={'/':0};queue=collections.deque(['/'])
while queue:
 current=queue.popleft()
 for link in by[current].get('links',[]):
  u=urllib.parse.urlsplit(urllib.parse.urljoin(ORIGIN+current,link['href']))
  target=u.path+('?' + u.query if u.query else '')
  if u.netloc=='www.yingyaozw.com' and target in by and target not in depth:depth[target]=depth[current]+1;queue.append(target)
rows=[]
for path,d in by.items():
 url=ORIGIN+path;english='?lang=en' in path;canonical=[x['href'] for x in d.get('headlinks',[]) if x.get('rel')=='canonical'];alternates={x['hreflang']:x['href'] for x in d.get('headlinks',[]) if x.get('hreflang')};base=path.split('?')[0]
 check(d.get('status')==200,url+' returns 200');check(canonical==[url],url+' self canonical');check(alternates=={'zh-CN':ORIGIN+base,'en':ORIGIN+base+'?lang=en','x-default':ORIGIN+base},url+' reciprocal hreflang');check(len(d.get('h1',[]))==1 and bool(d['h1'][0].strip()),url+' exactly one nonempty H1');check(url in entries,url+' in sitemap');check(depth.get(path,99)<=2,url+' reachable within two links')
 check('milo@yingyaozw.com' in d.get('text','') and 'zane_air666' in d.get('text',''),url+' visible verified contact details')
 graph=[n for ld in d.get('jsonld',[]) for n in ld.get('@graph',[])]
 check(any(n.get('@type')=='BreadcrumbList' for n in graph),url+' breadcrumb schema')
 org=next((n for n in graph if n.get('@type')=='Organization'),{})
 check(org.get('name')=='深圳市荧耀科技有限公司' and org.get('email')=='milo@yingyaozw.com' and bool(org.get('logo')),url+' Organization identity, logo and email')
 if '/services/' in path:check(any(n.get('@type')=='Service' and n.get('url')==url for n in graph),url+' Service schema')
 visible=re.sub(r'\s+','',d.get('text',''))
 for faq in [n for n in graph if n.get('@type')=='FAQPage']:
  for q in faq['mainEntity']:check(re.sub(r'\s+','',q['name']) in visible and re.sub(r'\s+','',q['acceptedAnswer']['text']) in visible,url+' FAQ matches visible copy: '+q['name'])
 check(all(d.get('meta',{}).get(k) for k in ['description','og:title','og:description','og:image','og:url','twitter:card','twitter:title','twitter:description','twitter:image']),url+' social metadata complete')
 check(all(x.get('width') and x.get('height') and 'alt' in x for x in d.get('images',[])),url+' image dimensions and alt attributes')
 check(datetime.datetime.fromisoformat(entries[url].replace('Z','+00:00'))<=datetime.datetime.now(datetime.timezone.utc),url+' lastmod is not in the future')
 rows.append({'path':path,'status':d['status'],'canonical':canonical[0] if canonical else None,'hreflang':alternates,'inSitemap':url in entries,'clicks':depth.get(path),'title':d.get('title'),'h1':d.get('h1'),'description':d.get('meta',{}).get('description'),'lastmod':entries.get(url)})
for field in ['title','description','h1']:
 values=[json.dumps(x[field],ensure_ascii=False) for x in rows];check(len(set(values))==16,'all 16 pages have unique '+field)
redirects=[]
for old in ['/index.html','/quote','/creators','/buyer-qa']+[x.rstrip('/') for x in core if x.startswith('/services/')]:
 for query in ['', '?lang=en']:
  d=fetch(old+query);location=d.get('headers',{}).get('Location');target='/' if old=='/index.html' else old.rstrip('/')+'/'
  check(d.get('status')==301 and location==target+query,old+query+' single-hop 301')
  final=fetch(location) if location else {};check(final.get('status')==200,old+query+' redirect target returns 200')
  redirects.append({'from':old+query,'status':d.get('status'),'to':location,'finalStatus':final.get('status')})
for old, target in [('/home.html', '/'), ('/home.en.html', '/?lang=en'), ('/quote.html', '/quote/'), ('/quote.en.html', '/quote/?lang=en'), ('/creators.html', '/creators/'), ('/creators.en.html', '/creators/?lang=en'), ('/buyer-qa/index.html', '/buyer-qa/'), ('/buyer-qa/index.en.html', '/buyer-qa/?lang=en'), ('/services/amazon-offsite/index.html', '/services/amazon-offsite/'), ('/services/amazon-offsite/index.en.html', '/services/amazon-offsite/?lang=en'), ('/services/facebook-groups/index.html', '/services/facebook-groups/'), ('/services/facebook-groups/index.en.html', '/services/facebook-groups/?lang=en'), ('/services/influencer-video/index.html', '/services/influencer-video/'), ('/services/influencer-video/index.en.html', '/services/influencer-video/?lang=en'), ('/services/pr-media/index.html', '/services/pr-media/'), ('/services/pr-media/index.en.html', '/services/pr-media/?lang=en')]:
 d=fetch(old);check(d.get('status')==301 and d.get('headers',{}).get('Location')==target,old+' preserved via 301');check(fetch(target).get('status')==200,old+' alias target returns 200')
for path in ['/missing-indexability-20261229','/missing.html','/public-routes.json']:
 check(fetch(path).get('status')==404,path+' true 404')
for encoding,expected in [('br','br'),('gzip','gzip'),('br;q=0,gzip;q=0',None)]:
 with urllib.request.urlopen(urllib.request.Request(args.base+'/',headers={'Accept-Encoding':encoding})) as f:check(f.headers.get('Content-Encoding')==expected,'content negotiation '+encoding)
with urllib.request.urlopen(urllib.request.Request(args.base+'/assets/yingyao-logo-nav.jpg',headers={'Accept':'image/webp'})) as f:check(f.headers.get('Content-Type')=='image/webp' and 'max-age=86400' in f.headers.get('Cache-Control',''),'WebP response and image cache')
robots=fetch('/robots.txt');robotstext=(ns['OUT']/robots['evidence']).read_text();check('Allow: /' in robotstext and 'Sitemap: '+ORIGIN+'/sitemap.xml' in robotstext,'robots preserves Allow and Sitemap');check(not re.search(r'User-agent:\s*(GPTBot|ClaudeBot|PerplexityBot)',robotstext,re.I),'robots has no AI-specific blocking')
for agent in ['Googlebot','GPTBot','ClaudeBot','PerplexityBot']:
 with urllib.request.urlopen(urllib.request.Request(args.base+'/',headers={'User-Agent':agent})) as f:check(f.read()==(ns['OUT']/by['/']['evidence']).read_bytes(),agent+' receives identical HTML')
for file in (pathlib.Path('/opt/yingyao-offsite/current')/'public').glob('*.txt'):check((ROOT/'public'/file.name).read_bytes()==file.read_bytes(),'ownership file unchanged: '+file.name)
if args.check_build_stability:
 old=(ROOT/'dist/sitemap.xml').read_bytes();history=(ROOT/'shared/page-history.json').read_bytes()
 with (AUDIT/'build-stability.log').open('w') as f:subprocess.run(['npm','run','build'],cwd=ROOT,stdout=f,stderr=subprocess.STDOUT,check=True)
 check((ROOT/'dist/sitemap.xml').read_bytes()==old and (ROOT/'shared/page-history.json').read_bytes()==history,'unchanged rebuild preserves all lastmod timestamps')
report={'phase':args.phase,'base':args.base,'checkedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'summary':{'passed':sum(x['pass'] for x in checks),'failed':sum(not x['pass'] for x in checks)},'pages':rows,'redirects':redirects,'checks':checks}
(AUDIT/(args.phase+'-acceptance.json')).write_text(json.dumps(report,ensure_ascii=False,indent=2));(AUDIT/'sitemap-final.xml').write_text(xml);(AUDIT/'robots-final.txt').write_text(robotstext)
md='# '+args.phase+' 逐页验收\n\n此表的测试目标为 '+args.base+('；以下为上线后的正式域名实测。' if args.phase=='live' else '；正式站网址写入 canonical。候选验收不代表已经上线。')+'\n\n| 规范路径 | 状态 | canonical | hreflang | sitemap | 首页点击数 | lastmod |\n|---|---|---|---|---|---|---|\n'
for x in rows:md+=f"| {x['path']} | {x['status']} | {x['canonical']} | zh-CN / en / x-default | 是 | {x['clicks']} | {x['lastmod']} |\n"
md+='\n校验：'+str(report['summary'])+'\n';(AUDIT/(args.phase+'-ACCEPTANCE.md')).write_text(md)
print(json.dumps(report['summary']));print(md)
raise SystemExit(bool(report['summary']['failed']))
