"""Photographs envelope.html into the textures the letter uses."""
import pathlib, io
from PIL import Image
from playwright.sync_api import sync_playwright
here = pathlib.Path(__file__).parent; out = here.parent.parent / 'public/paper'
with sync_playwright() as p:
    g = p.chromium.launch(args=['--allow-file-access-from-files']).new_page(viewport={'width': 1700, 'height': 1000})
    g.goto(f'file://{here}/envelope.html'); g.wait_for_timeout(900)
    def shot(id, name):
        im = Image.open(io.BytesIO(g.locator('#' + id).screenshot())).convert('RGB')
        im.save(out / f'{name}.webp', quality=88, method=6); print(name, im.size, (out / f'{name}.webp').stat().st_size)
    for id, name in dict(front='env-front', back='env-back', flap='env-flap', liner='env-liner', reverse='reverse').items():
        shot(id, name)
    g.evaluate("document.getElementById('front').classList.add('blank')")
    shot('front', 'env-blank')
    # The stamp by itself, for the envelope that is drawn while the page loads.
    g.evaluate("(() => { const s = document.querySelector('.stamp svg').outerHTML; document.body.style.background = 'transparent'; document.body.innerHTML = '<div id=one style=\"width:240px;height:291px\">' + s + '</div>'; })()")
    g.wait_for_timeout(300)
    im = Image.open(io.BytesIO(g.locator('#one').screenshot(omit_background=True)))
    im.save(out / 'env-stamp.webp', quality=86, method=6); print('env-stamp', im.size, (out / 'env-stamp.webp').stat().st_size)
