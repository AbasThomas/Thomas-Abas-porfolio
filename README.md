# Thomas Abas, a letter

The portfolio at [thomasabas.cv](https://thomasabas.cv). A visitor gets an air mail envelope. The letter inside is one sheet of paper that travels through a single day, and the whole portfolio is laid out along its route. Sending a message at the end makes the plane take off with it.

Every colour comes from the illustrated portrait on the stamp. The sheet is white in front and printed air mail blue behind, so each fold shows two colours.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # outputs to dist/
npm run lint
```

## The route

1. **The envelope** opens, and the letter says hello.
2. The page folds into a plane, loops, and flies past **six projects**. Each has a screen to itself and opens into its own page. The plane rides behind the pictures and only shows itself in the gaps.
3. It unfolds as **where I've worked**, with the résumé ticket.
4. It is crumpled in the rain and opened again as **how I work**.
5. Folded once more, it passes **off the clock** (event passes, and two agents on a string). As night falls it opens in mid-air and becomes the screen of a paper theatre for the **films**, with the set of each film still standing behind it.
6. It folds again, passes the **hackathons**, and lands beside the reply form.

## Change the content

Nearly everything is in `src/data/letter.js`, and each list has a comment above it.

| To do this | Edit |
| --- | --- |
| Add a film | `films`. Use `src` for a file (MP4, ideally under 30 MB) and `poster` for its picture. Add `tall: true` if it was shot upright. It then appears on the screen with the others. |
| Change a film’s set | `src/sets/`, one file each, styled in `src/styles/sets.css`. `Films.jsx` pairs them with films by title. Their pictures come from `strip`: frames side by side in one image in `public/assets/film/strips/`, with the second each was taken from in `at`. |
| Add a hackathon or a result | `hackathons`: each one is a pass on the rail |
| Add or reorder a project | `projects`: all of them appear at `/#all-projects`, and `route` is the list of the ones that fly past. Each stop has its own way of arriving, in `src/components/Scene.jsx` and `src/styles/projects.css`. A new one works without: it simply shows its picture. |
| Change a job, or its logo | `experience`, and `src/components/Clipped.jsx` for the logo cards |
| Tools and habits | `toolbox`, `habits` |
| Update the résumé | Edit `tools/resume/resume.html`, print it to PDF from Chrome (A4, no margins, no headers) and save it as `public/Thomas Resume.pdf`. The small picture is `public/assets/resume.webp`. |

The introduction is prose, in `src/chapters/Introduction.jsx`.

Spacing comes from one scale, `--s1` to `--s8`, at the top of `src/styles/base.css`.

Full-size originals go in `public/films`, which Git ignores: the site only uses the smaller copies in `public/assets/film`.

## How the paper works

- **One mesh.** `public/paper/sheet.bin` is a flat sheet of 4,352 triangles whose edges already include the letter folds, the airplane creases and the crumple creases.
- **Folding is maths.** `src/paper/sheet.js` rotates points about each crease in turn, the way you would fold a dart.
- **Crumpling is a recording.** `tools/paper/sim.c` simulates the sheet being squeezed by an uneven hand. 31 frames of it, with soft shadowing baked in, are stored in `crumple.bin` (about 320 KB) and blended at runtime.
- **Loading is part of it.** The envelope in `index.html` shows at once, and is addressed and stamped while the rest arrives. `src/post.js` then swaps it for the one that opens. Only what the closed envelope needs loads first (see `names` and `rest` in `src/paper/gl.js`).
- **Addressed letters.** `/?to=Ada` writes Ada's name on the envelope and greets her inside (up to 32 characters). `/#to-ada` does the same. See the script in `index.html`.
- **The short version.** `/#short` is the whole letter on one page, built from the same `letter.js`.
- **The reply is the plane.** `deliver` in `src/paper/stage.js` prints the visitor's message on the sheet, folds it and flies it to the mailbox, but only after the email has really been sent.
- **Sound** is off until asked for. `src/sound.js` makes all of it: paper, pen, wind, sea, rain, crickets, and a small thumb piano that plays while the plane flies. There are no audio files.
- **The country underneath** is drawn by `tools/paper/land.py` into `public/sky/land`. `LAND` in `src/sky/Sky.jsx` says when each scene comes and goes.
- **The words are on the paper.** `src/paper/photo.js` photographs each page and prints it on the folding sheet. If a browser refuses, the words fade in once the page is flat.
- **The signature is written, not faded in.** `src/data/signature.js` holds the ink and the path of the pen; `src/components/Signature.jsx` plays it.
- **The wheel has weight.** `src/glide.js` eases mouse-wheel scrolling. Touch, keyboard and the scrollbar are left to the browser.
- **Scroll in, picture out.** `src/paper/stage.js` turns a scroll position into a pose with no memory of earlier frames, so stopping, reversing and jumping all work.
- **The hand-off.** The shader is balanced so a flat sheet comes out the page colour. When the paper lands, the HTML sheet takes its place, so all text is real, selectable HTML.
- `src/paper/gl.js` is a small WebGL2 renderer. There is no 3D library. It draws only while something is moving.

Visitors who prefer reduced motion, or whose browser lacks WebGL2, get the same letter with no choreography.

The scripts that made the paper data are in `tools/paper`. You do not need them to run or build the site.

## The sky

`src/sky/Sky.jsx` holds the day as a short table of colours (`DAY`) and the clouds as positions along the route (`CLOUDS`). `stage.js` tells it the time of day and how far the paper has travelled. A section in the open air marks itself with `data-air`, its hour with `data-time`, and any picture the plane may hide behind with `data-tuck`; gaps for the plane are `data-leg`. Add or remove sections and the flight adjusts itself.

## Services

The contact form sends through EmailJS. Error monitoring uses Watchup if `VITE_WATCHUP_API_KEY` is set.

## Credits

- Pen marks: adapted from the Highlighter in [Magic UI](https://magicui.design) (MIT), drawn by [rough-notation](https://github.com/rough-stuff/rough-notation) (MIT).
- Day counter: [NumberFlow](https://number-flow.barvian.me) (MIT).
- Timelines: GSAP.
- Type: Fraunces, Geist and La Belle Aurore, SIL Open Font License 1.1. The files and licences are in `src/fonts`.
- The portrait is Thomas's own illustrated avatar, separated into layers by `tools/paper/portrait.py`. The envelope, stamp, clouds, hills and paper were made for this site.
