# Zhi Yang · 个人主页 (ruayz.github.io)

A plain static site: `index.html` (content), `style.css` (look), `script.js`
(optional extras: theme switch, photo gallery, sticky nav, the calico at
the bottom of the page, and the paw prints at its sides).
No build step. Push to GitHub and Pages serves it. `.nojekyll` must stay.

```
index.html      all the text: bio, publications, projects, …
style.css       colours, fonts, layout
script.js       small interactions (theme switch, gallery, nav, the cat, the paw prints)
favicon.svg     browser-tab icon (Bernese face)
404.html        shown for missing pages (e.g. old links from the previous site)
images/         profile.jpg / crim-dell.jpg (480×524, the hero photos) and their 400-wide copies;
                cat-sit.webp / cat-sleep.webp (the calico on the footer line, awake / asleep);
                pub-*.webp (the figure beside each paper, 720px wide) and pub-*-large.webp
                (the same figure about 1600px wide, shown when it is clicked)
files/          CV.pdf, paper and slide PDFs
```

## 本地预览 · Preview locally

```bash
cd path/to/this/folder
python3 -m http.server 8000
```

Then open <http://localhost:8000/>. (Opening `index.html` directly also works.)

## 添加论文 · Add a publication

Search `index.html` for `id="publications"`. Copy the template from the comment
above the list to the **top** of the list that starts with `<ol class="pubs"`.
Things to change:

- `id="pub-short-name"`: a short unique name, e.g. `pub-neurips26`. Projects
  can link to it with `href="#pub-neurips26"`.
- the badge (`<span class="badge">NeurIPS 2026</span>`), or for a preprint
  `<span class="badge badge-preprint">Preprint</span><span class="pub-year">2026</span>`
- title, authors (keep `<strong class="me">Zhi Yang</strong>` so your name is
  emphasised), venue, one-line summary
- links: put PDFs in `files/` and link them as `files/your_paper.pdf`
- the figure on the left: a picture from the paper (an overview figure works
  best; wide figures look best), saved in `images/` twice:
  `pub-short-name.webp`, 720px wide, and `pub-short-name-large.webp`, about
  1600px wide (clicking the figure shows this one, as big as the window
  allows). Put the small one's height in `height="…"` (for a 720px-wide
  picture that is its real height) and say what it shows in `alt="…"`. No
  figure: delete the `<figure …>` line and the text uses the full width.
  Every card is twice as wide as tall (`aspect-ratio: 2 / 1` in `style.css`);
  a figure of another shape is shrunk to fit, nothing is cut off. On phones
  the figure sits above the text. Card width: `--pub-fig-w` in `style.css`
  (264px on big screens, 220px on medium, 180px on tablets).

## 添加项目 · Add a research project

Search `index.html` for `id="projects"` and copy the template from the comment
to the top of the list. Every project shows one status pill:
`<span class="pill pill-live">Ongoing</span>`, or once it has ended
`<span class="pill">Concluded</span>`. A thesis also gets
`<span class="pill pill-note">M.Eng. thesis</span>`. Link to a paper on this
page (Publications is above Projects, hence the ↑) instead of repeating its title:
`<a class="meta-link" href="#pub-short-name">Paper (VENUE 2026)<span aria-hidden="true"> ↑</span></a>`.

## 添加奖项 / 助教 / 学位 · Add an award, a teaching entry or a degree

Search `index.html` for `id="honors"`, `id="teaching"` or `id="education"`.
Each has a comment just below its heading with a ready-made entry. Copy it to
the **top** of the list underneath and edit it. For an award, the grey detail
in `<span class="muted">(…)</span>` is optional, and an award won in several
years uses `<span class="date">2027, 2026</span>` in place of the `<time>` part.

## 更换照片 · Swap the photo

1. Replace `images/profile.jpg` with a photo already cut to the frame's shape,
   11 : 12 (slightly taller than wide), e.g. 480×524 — the current one is.
2. Re-make the small copy (macOS), keeping the same shape:
   ```bash
   sips -s format jpeg --resampleWidth 400 images/profile.jpg --out images/profile-400.jpg
   ```
   and set `width`/`height` on the first `<img class="portrait"` (and `og:image:width` /
   `og:image:height`) to the new photo's size.
3. The rounded frame shows the photo whole when the shapes match. To fine-tune
   what stays visible, edit these lines near the top of `style.css`:
   ```css
   --photo-pos: 50% 50%;   /* x% y%: which part of the picture stays in view */
   --photo-zoom: 1;        /* 1 = no zoom; bigger = zoom in */
   --photo-w: 240px;       /* photo width on medium screens (821–1099px wide) */
   --photo-x: 14px;        /* moves the photo right (0 = flush with the text below) */
   --photo-r: 32px;        /* corner roundness */
   ```
   On medium screens the space between the photo and the name is `column-gap`
   in the `.hero` rule (66px; bigger moves the whole text block to the right).
   On tablets and phones the photo stays at the left edge (`--photo-x: 0px` in
   the 820px block). Big screens (1100px and wider) have their own layout,
   see "Page layout" below.
   A bigger first number moves the view to the right side of the photo, a bigger
   second number moves it down (this only matters when you zoom in or the photo
   is not 11 : 12). The tinted tile behind the photo is `--photo-tile`: the light
   value is at the very top; the dark value appears twice, in the
   `prefers-color-scheme: dark` block and in `:root[data-theme="dark"]` just
   below it. Change both dark lines.
4. If you change the file name, also update the `src` / `srcset` of
   first `<img class="portrait"` in the hero (that is the photo people see first), plus
   `og:image` / `twitter:image` and the JSON-LD `"image"` in the `<head>` of
   `index.html`.

## 页面布局 · Page layout

- **Big screens (1100px and wider)**: the top of the page is two columns. On
  the left: role and school, the photo, the name, the tagline and the links; on
  the right: the About paragraphs. From "Research interests" down, every
  section uses the full width. The settings are in the block that starts with
  `Wide screens: photo beside the About text` in `style.css`:
  `--measure` is the page width (60rem = 960px; bigger = wider, less empty
  space at the sides), `--side-w` the left column (280px) and `--photo-w` the
  photo there (236px).
- **Medium screens (821–1099px)**: photo on the left, name and links beside
  it, everything else below in one column (44rem wide, `--measure` at the top
  of `style.css`).
- **Tablets and phones**: see the 820px and 640px blocks under "Responsive".

## 照片轮播 · Photo gallery

The photo frame at the top is a small gallery: your photo first, then the Crim
Dell bridge. Visitors swipe or scroll sideways, or use the dots under the photo,
the arrows that appear on the photo (mouse) and the ← → keys. In `index.html`,
search for `photo-slides`.

- **Add a photo**: cut it to the frame's 11 : 12 shape (e.g. 480×524) and make a
  400-wide copy, as for your own photo above; then copy one
  `<figure class="slide" …>…</figure>`, change the image file names and `alt`,
  the `aria-label` ("3 of 3") and the caption (or delete the `<figcaption>`),
  and add one more `<button …>` to `slide-dots` ("Photo 3"). Update the other
  slides' "1 of 3", "2 of 3".
- **Change the order**: move the `<figure class="slide">` blocks (the first one
  is shown when the page opens; keep `fetchpriority="high"` on that image and
  `loading="lazy"` on the others).
- **Only one photo again**: delete the other `<figure class="slide">` blocks;
  the dots and arrows then stay hidden by themselves.

## 更换简历 · Replace the CV

Overwrite `files/CV.pdf` with the new file (same name). Nothing else to change.

## 三花猫 · The cat

A felt calico sits at the right-hand end of the footer line, with three faint
cat paw prints leading up to it: it walked along the line and stopped there.
In the light theme it sits up awake; in the dark theme it is curled up asleep.
Click or tap it and a heart floats up. With "reduce motion" switched on the heart just appears; with
JavaScript off, pressing it still shows the heart for a moment.

- **The pictures:** `images/cat-sit.webp` (awake) and `images/cat-sleep.webp`
  (asleep), transparent background, twice the size they are shown. To swap
  one, keep the name. Which shows is set by `--cat-awake` / `--cat-asleep` with
  the theme colours at the top of `style.css` (to keep it asleep in both
  themes, set `--cat-awake: none` and `--cat-asleep: block` in the light block
  too).
- **Size:** `--cat-h` in `style.css` (its height asleep: `50px`, and `42px` on phones
  under `@media (max-width: 640px)`, so change both). If you make it much
  bigger, also raise the `height` of `.footer-ground` (90px, 82px on phones)
  so the heart still has room above it.
- **Remove it:** to remove the cat and its paw prints, delete the whole
  `<div class="footer-ground">…</div>` in the footer of `index.html`. To remove
  only the cat, delete the `<button class="cat" …>…</button>`; only the paw
  prints, the `<div class="paw-trail" …>…</div>`.

## 爪印 · Paw prints

On wide screens (1280px and wider) a cat and a dog have walked down the empty
space at the sides of the page: five short trails of faint paw prints, the
cat's small and round, the dog's bigger with claw marks. In one place they
walk side by side. Each print fades in as it scrolls into view; with "reduce
motion" switched on they are simply there. Narrower screens have no room at
the sides, so they show none.

- **Where they walk:** the list `WALKS` in `script.js`. Each line is one trail:
  the section it starts beside, `left` or `right`, how far into the margin
  (px), how far below the top of that section (px), `cat` or `dog`, the
  direction (180 = straight down), the number of prints and how much it turns
  at each step. Delete a line to remove that trail; copy one to add a trail.
- **How strong:** `--paw-o` with the theme colours at the top of `style.css`
  (0.27 light, 0.3 dark; 0 = invisible).
- **The shapes:** `<symbol id="paw">` (cat) and `<symbol id="dogpaw">` (dog)
  at the top of `index.html`.
- **Remove them all:** delete every line inside `WALKS` (keep `var WALKS = [`
  and `];`).

## 访客地图 · Visitor map

The world map at the end of the page comes from **MapMyVisitors** (account:
the owner's; public stats: <https://mapmyvisitors.com/web/1c8yu>). It is a
single image: loading it is what counts a visit and places a dot (dots appear
with a delay, red = earlier visitors, green = recent ones; their colours cannot
be changed in the image version). In `index.html`, search for `visitor-map`.

- **Colours**: in the `map.png` addresses, `co=` is the ocean (keep it the
  same as the page background: `faf7f1` light, `111726` dark) and `cl=` the land.
  `data-light` / `data-dark` hold the two versions; the `<noscript>` copy below
  them (for visitors without JavaScript) repeats both, so change it too.
- **Size**: `w=360` / `w=720` in the addresses (normal / sharp screens) and
  `width: 360px` under "Visitor map" in `style.css`. Keep the image's 2.04 : 1
  shape (the `width`/`height` on the `<img>`).
- **One image per visit**: the image has no address of its own in the HTML;
  the small script right after it copies `data-dark` or `data-light` into it
  (following the theme switch too), so the browser fetches only one version and
  a visit is not counted twice. Switching the theme while on the page loads the
  other version once.
- **Remove it**: delete the whole `<div class="visitor-map" …>…</div>` in
  `index.html` (the CSS and the lines in `script.js` then do nothing).
- **Privacy**: loading the image sends the visitor's IP address to
  MapMyVisitors, which turns it into an approximate location; it sets no
  cookies. If the image is blocked (some ad blockers do), the map is hidden.

## 其他 · Other notes

- **After editing `style.css` or `script.js`**: in the `<head>` of `index.html`,
  raise the number in `style.css?v=12` / `script.js?v=12` (e.g. to `v=13`).
  Browsers keep these files for about 10 minutes; a new number makes them
  fetch the new version at once instead of mixing new HTML with old styles.

- **Footer date**: edit "Last updated: Oct 2026" at the bottom of `index.html`.
- **Theme**: follows the visitor's system setting; the Bernese button in the top
  right switches it and the choice is remembered.
- **Colours** live at the top of `style.css` (`--accent` is the terracotta).
  The light colours come first. Every dark colour is written twice, in the
  `prefers-color-scheme: dark` block and in `:root[data-theme="dark"]`, so
  change a dark colour in both places.
- Everything works with JavaScript turned off (the theme switch is then
  hidden, and the cat just sleeps at the end of the line).
- **Email, CV, GitHub, LinkedIn**: the four icons under your name (`<ul class="contact">`
  in `index.html`). The envelope opens the W&M address (search `mailto:`;
  `&#64;` is the @, written that way to slow down spam bots). To add one, e.g.
  Google Scholar, copy a `<li>…</li>` and change the link, the `title="…"`
  (shown on hover), the hidden `<span class="sr-only">…</span>` name and the
  `<svg>` icon (any 24×24 icon; it takes the text colour).
- Respecting "reduce motion": all animation stops if the visitor asks for it.
