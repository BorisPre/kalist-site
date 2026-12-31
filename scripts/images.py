"""One-off image preparation (needs Pillow): python3 scripts/images.py ../KALIST
App screenshots and icons, resized and encoded as WebP/PNG into assets/img/.
The home picture (hero-athlete-*.webp) is not made here: it was supplied as a finished image."""
import sys
from pathlib import Path
from PIL import Image

root = Path(__file__).resolve().parents[1]
app = Path(sys.argv[1] if len(sys.argv) > 1 else root / '../KALIST').resolve()
out = root / 'assets/img'
out.mkdir(parents=True, exist_ok=True)

shots = {'parcours': '01-parcours', 'mouvement': '03-mouvement', 'programme': '05-programme', 'progression': '06-progression', 'coach': '08-coach'}
for lang in ('fr', 'en'):
    for name, file in shots.items():
        im = Image.open(app / f'store/screenshots/google-play-phone/{lang}/{file}.png').convert('RGB')
        im.resize((600, round(im.height * 600 / im.width)), Image.LANCZOS).save(out / f'app-{lang}-{name}.webp', quality=80, method=6)

icon = Image.open(app / 'store/app-store/icon-1024.png').convert('RGB')
icon.resize((180, 180), Image.LANCZOS).save(out / 'apple-touch-icon.png', optimize=True)
icon.resize((512, 512), Image.LANCZOS).save(out / 'icon-512.png', optimize=True)
icon.resize((512, 512), Image.LANCZOS).save(out / 'kalist-logo-512.png', optimize=True)  # the logo search engines read
print('images prêtes dans', out)
