"""Read every curriculum file and cross-check the supplied representations."""
from pathlib import Path
from html import unescape
import csv, json, hashlib, re, sys, zipfile
r=Path(sys.argv[1] if len(sys.argv)>1 else '../Mira-STEM')
data={p.name:p.read_text(encoding='utf-8-sig') for p in r.iterdir() if p.is_file()}
catalog=json.loads(data['curriculum.json'])
assert catalog==json.loads(Path('docs/stem/catalog/curriculum.json').read_text())
for line in data['MANIFEST.sha256'].splitlines():
    h,k=line.split('  ')
    assert hashlib.sha256((r/k).read_bytes()).hexdigest()==h
if len(sys.argv)>2:
    with zipfile.ZipFile(sys.argv[2]) as f:
        assert {Path(t).name for t in f.namelist()}==set(data)
        for t in f.namelist():
            assert f.read(t)==(r/Path(t).name).read_bytes()
countries=list(csv.reader(data['countries.csv'].splitlines()))[1:]
sources=list(csv.reader(data['references.csv'].splitlines()))[1:]
atlas=unescape(data['Mira-STEM-Atlas.html'])
missing=[]
for u in catalog['universes']:
    doc=next(v for k,v in data.items() if k.startswith(u['id']+'-'))
    def expect(s,where=doc):
        if s not in where:missing.append((u['id'],s))
    expect(u['story'])
    for source in u['sources']:
        assert [source['id'],u['name'],source['title'],source['url'],source['scope']] in sources
        for k in ['title','url','scope']:expect(source[k])
    for item in u['lesson']['script']:expect(item['narration'])
    for k,v in u['lesson'].items():
        if isinstance(v,str):expect(v)
    for p in u['planets']:
        for k in ['name','id','goal','lab','teachingPoint','capstone']:
            expect(p[k]);expect(p[k],atlas)
        for c in p['countries']:
            topics=[t['topic'] for t in c['cities']]
            assert [c['id'],u['name'],p['name'],c['name'],c['level'],' • '.join(topics),c['capital'],','.join(c['requires'])] in countries,c['id']
            for line in [*topics,c['name'],c['capital']]:
                expect(line);expect(line,atlas)
for route in catalog['pathways']:
    assert route['name'] in atlas and route['project'] in atlas
print(len(data),'files read and verified.',len(countries),'capital rows,',len(sources),'source rows,',len(missing),'text differences across JSON, Markdown and rendered atlas.')
print(missing[:3])
assert not missing
