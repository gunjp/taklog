import csv,json,re,urllib.request,urllib.parse
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser
from pathlib import Path
class Cover(HTMLParser):
    image=''
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=='img' and 'desktop:hidden' in a.get('class','').split() and 'aspect-video' in a['class'] and a.get('alt'):
            self.image=urllib.parse.urljoin('https://mdms.jp',a['src']).replace('w=1920','w=640')
def resolve(link):
    try:
        p=Cover()
        p.feed(urllib.request.urlopen(link,timeout=18).read().decode())
        return link,p.image
    except OSError: return link,''
base='https://docs.google.com/spreadsheets/d/1K9HapJ5P6Xvpvs0k0T-is2v-oNckiwakRXoBhN0d9Cc/gviz/tq?tqx=out:csv&sheet='
path=Path('dist/covers.json')
cache=json.loads(path.read_text()) if path.exists() else {}
links=set()
for tab in ['プレイ履歴','気になる','予定']:
    data=urllib.request.urlopen(base+urllib.parse.quote(tab),timeout=20).read().decode()
    links.update(r['リンク'] for r in csv.DictReader(data.splitlines()) if not r['画像'] and re.fullmatch(r'https://mdms.jp/scenarios/\d+',r['リンク']))
with ThreadPoolExecutor(max_workers=4) as pool:
    cache.update((u,v) for u,v in pool.map(resolve,links-cache.keys()) if v)
path.write_text(json.dumps(cache,ensure_ascii=False,indent=2))
print(len(cache),'cached')
