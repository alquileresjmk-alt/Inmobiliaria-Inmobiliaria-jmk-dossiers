import re, json, sys, os
from PIL import Image
src, out = sys.argv[1], sys.argv[2]
txt = open(os.path.join(src,'Textos-y-enlaces.txt'),encoding='utf-8').read()
blocks=[b.strip() for b in txt.split('\n\n') if 'realestatejmk.com/propiedad/' in b]
items=[]
for b in blocks:
    l=[x.strip() for x in b.split('\n')]
    pid=re.search(r'propiedad/(\d+)',b).group(1)
    pr,loc=l[1].rsplit(' · ',1) if l[1].count(' · ')==1 else (l[1].split(' · ')[0],' · '.join(l[1].split(' · ')[1:]))
    m=re.search(r'aprox\. ₡([\d\.]+)',pr) or re.search(r'₡([\d\.]+)',pr)
    crc=int(m.group(1).replace('.',''))
    usd=re.search(r'US\$([\d\.]+)',pr)
    t=l[0].strip()
    if t.isupper():
        t=t.rstrip('. ').title()
        for a,b in [(' En ',' en '),(' De ',' de '),(' Del ',' del '),(' O ',' o '),(' Y ',' y '),('Ser','SER'),('Secrt','SECRT'),('Secret','SECRET')]: t=t.replace(a,b)
    items.append(dict(id=pid,title=t,price=pr,location=loc,crc=crc,
      currency='USD' if usd else 'CRC',img=f'assets/flyers/JMK-{pid}.webp',thumb=f'assets/flyers/JMK-{pid}-thumb.webp',
      url=f'https://realestatejmk.com/propiedad/{pid}'))
os.makedirs(os.path.join(out,'assets/flyers'),exist_ok=True)
for it in items:
    im=Image.open(os.path.join(src,f"JMK-{it['id']}.jpg")).convert('RGB')
    im.save(os.path.join(out,it['img']),'WEBP',quality=82,method=6)
    t=im.copy(); t.thumbnail((432,540)); t.save(os.path.join(out,it['thumb']),'WEBP',quality=78,method=6)
rate=re.search(r'₡([\d\.]+) por US\$1 \(([\d-]+)\)',txt)
data=dict(rate=rate.group(1),rateDate=rate.group(2),items=items)
open(os.path.join(out,'catalogo.json'),'w',encoding='utf-8').write(json.dumps(data,ensure_ascii=False,indent=1))
open(os.path.join(out,'catalogo.js'),'w',encoding='utf-8').write('window.CATALOGO='+json.dumps(data,ensure_ascii=False)+';')
print(len(items)); 
for it in items[:50]: print(it['id'],'|',it['title'],'|',it['price'],'|',it['location'])
