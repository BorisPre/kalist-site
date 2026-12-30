# Pictures of the collection pages: python3 scripts/collection-images.py <folder of shoot.mjs steps> <folder of cards> <part> <parts>
# <id>-start.webp and <id>-peak.webp (800 px) are copied, a small card is made for the lists, and a 1200 x 630 share picture shows both moments.
import sys,json,shutil
from pathlib import Path
from PIL import Image
steps,cards,part,parts=Path(sys.argv[1]),Path(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]);root=Path(__file__).resolve().parent.parent
to=root/'assets/media/collection';og=root/'assets/og/collection';to.mkdir(parents=True,exist_ok=True);og.mkdir(parents=True,exist_ok=True)
for i,m in enumerate(json.loads((root/'data/collection.json').read_text())):
    if i%parts!=part:continue
    n=m['id'];a,b=[Image.open(steps/f'{n}-{k}.webp').convert('RGB') for k in('start','peak')]
    for k in('start','peak'):shutil.copy(steps/f'{n}-{k}.webp',to/f'{n}-{k}.webp')
    Image.open(cards/f'{n}.webp').convert('RGB').resize((360,360),Image.LANCZOS).save(to/f'{n}-card.webp',quality=80,method=6)
    W=Image.new('RGB',(1200,630),a.getpixel((3,3)));s=600
    for k,p in enumerate((a,b)):W.paste(p.resize((s,s),Image.LANCZOS),(k*600,15))
    W.save(og/f'{n}.jpg',quality=80,optimize=True,progressive=True)
