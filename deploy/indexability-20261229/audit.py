import concurrent.futures, datetime, json, pathlib, re, urllib.request, urllib.error, xml.etree.ElementTree as ET
from html.parser import HTMLParser
BASE='https://www.yingyaozw.com'
OUT=pathlib.Path('/opt/yingyao-audit/evidence')
class Parser(HTMLParser):
 def __init__(self):
  super().__init__(); self.links=[]; self.meta={}; self.headlinks=[]; self.h1=[]; self.title=''; self.text=[]; self.images=[]; self.jsonld=[]; self.tag=''; self.skip=0; self.inld=False; self.ld=''; self.inh1=False; self.intitle=False; self.lang=''
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if tag=='html': self.lang=a.get('lang','')
  if tag=='a': self.links.append({'href':a.get('href',''),'text':''})
  if tag=='meta': self.meta[a.get('name',a.get('property',''))]=a.get('content','')
  if tag=='link': self.headlinks.append(a)
  if tag=='h1': self.inh1=True; self.h1.append('')
  if tag=='title': self.intitle=True
  if tag=='img': self.images.append(a)
  if tag in ['script','style']: self.skip+=1
  if tag=='script' and a.get('type')=='application/ld+json': self.inld=True; self.ld=''
 def handle_endtag(self,tag):
  if tag=='h1': self.inh1=False
  if tag=='title': self.intitle=False
  if tag in ['script','style']: self.skip=max(0,self.skip-1)
  if tag=='script' and self.inld:
   try:self.jsonld.append(json.loads(self.ld))
   except ValueError:self.jsonld.append({'invalid':self.ld})
   self.inld=False
 def handle_data(self,data):
  if self.inld:self.ld+=data
  if self.intitle:self.title+=data
  if self.inh1:self.h1[-1]+=data
  if not self.skip:self.text.append(data.strip())
  if self.links and not self.skip:self.links[-1]['text']+=data.strip()
class NoRedirect(urllib.request.HTTPRedirectHandler):
 def redirect_request(self,*args):return None
opener=urllib.request.build_opener(NoRedirect)
def fetch(path):
 url=path if path.startswith('http') else BASE+path
 try:
  with opener.open(urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0 YingyaoAuthorizedAudit/1.0'}),timeout=25) as r: status=r.status; headers=dict(r.headers); body=r.read()
 except urllib.error.HTTPError as e:status=e.code;headers=dict(e.headers);body=e.read()
 except Exception as e:return {'url':url,'error':str(e)}
 name=re.sub(r'[^a-zA-Z0-9._-]','_',url.replace('https://','').replace('http://','http_'))
 OUT.joinpath(name+'.body').write_bytes(body)
 d={'url':url,'status':status,'headers':headers,'bytes':len(body),'evidence':name+'.body'}
 if 'html' in headers.get('Content-Type',headers.get('content-type','')):
  p=Parser();p.feed(body.decode('utf-8','replace'));d.update({'title':p.title,'meta':p.meta,'h1':p.h1,'lang':p.lang,'headlinks':p.headlinks,'links':p.links,'text':' '.join(filter(None,p.text)),'images':p.images,'jsonld':p.jsonld})
 return d
paths=['/','/quote','/creators','/buyer-qa/','/services/amazon-offsite/','/services/facebook-groups/','/services/influencer-video/','/services/pr-media/']
checks=paths+[p+'?lang=en' for p in paths]+['/index.html','/quote/','/creators/','/buyer-qa','/services/facebook-groups','/not-found-yingyao-audit-20261229','/robots.txt','/sitemap.xml','/llms.txt','http://yingyaozw.com/','http://www.yingyaozw.com/','https://yingyaozw.com/']
with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool: data=list(pool.map(fetch,checks))
report={'checkedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'results':data}
pathlib.Path('/opt/yingyao-audit/before.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
for d in data:
 print(json.dumps({k:d.get(k) for k in ['url','status','bytes','error','title','h1']},ensure_ascii=False))
 if 'headlinks' in d: print(json.dumps({'canonical':[x for x in d['headlinks'] if x.get('rel')=='canonical'],'alternates':[x for x in d['headlinks'] if x.get('hreflang')],'links':len(d['links']),'images':len(d['images']),'missing_dimensions':sum(not (x.get('width') and x.get('height')) for x in d['images']),'text_chars':len(d['text'])},ensure_ascii=False))
 if d.get('status') in [301,302,307,308]:print('Location:',d['headers'].get('Location'))
 if d['url'].endswith(('/robots.txt','/sitemap.xml','/llms.txt')): print(OUT.joinpath(d['evidence']).read_text()[:11000])
print('HOME LINKS',json.dumps(data[0].get('links'),ensure_ascii=False))
