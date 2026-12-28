import pathlib,re,sys

def render(previous,current):
 for pattern,label in [(r'set \$admin_backend [^;]+;','admin'),(r'proxy_pass http://yingyao-noon-app:[0-9]+;','Noon')]:
  values=set(re.findall(pattern,current));assert len(values)==1,'Ambiguous current '+label+' routing'
  replacement=next(iter(values));previous,count=re.subn(pattern,lambda m:replacement,previous)
  assert count>0,'Missing '+label+' routing in previous configuration'
 return previous

if __name__=='__main__':
 old,live,output=[pathlib.Path(x) for x in sys.argv[1:]]
 output.write_text(render(old.read_text(),live.read_text()))
