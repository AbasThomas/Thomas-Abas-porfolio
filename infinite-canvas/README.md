# The Infinite Canvas

A second, separate design for thomasabas.cv. It does not share code with the letter design in the folder above.

The canvas is a lettering sheet for the name "Thomas". Each letter is a place:
**T**homas, **h**ow I build, **o**dds and ends, **m**y work, **a**bout me, **s**ay hello.

## Run it

    npm install
    npm run dev

`npm run build` also writes the full text of the site into `dist/index.html`, for search engines and visitors without JavaScript.

## Where things are

| To change | Edit |
| --- | --- |
| Projects, links, facts | `src/data/content.js` |
| Introduction, about and contact wording | `src/world/Objects.jsx` (canvas) and `src/parts/List.jsx` (list and phones) |
| Where anything sits on the canvas | `src/world/layout.js` |
| Pan, zoom, pinch, flights | `src/world/camera.js` |
| Colours and type | top of `src/styles/base.css` |

World units are the only coordinates. `layout.js` holds a rectangle for every object and a frame for every place; the camera is a centre point and a zoom.

`tools/letters.py` turned the six letters into outlines (needs `fonttools` and `brotli`). It is not part of the build.

Error monitoring starts only if `VITE_WATCHUP_API_KEY` is set in `.env.local`.

Fonts: Newsreader and Geist, both SIL Open Font License 1.1.
