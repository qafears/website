# Image & media manifest

> **Status (updated):** The slots below are now filled with real images pulled
> from the live site via `tools/fetch_site_images.py`, selected by vision, and
> optimized for web (in `assets/img/`, ~3 MB total). The full 88-image source
> dump lives on the **`site-images`** branch under `assets/img/site-dump/` (it's
> git-ignored on `main`) if you want to swap any choice — every file maps back to
> a page in that branch's `manifest.json`.
>
> **Videos:** the site's videos are hosted on **YouTube** (his Sheen Talk Live
> show *The Journey*). They're embedded, not downloaded — the Speak page plays
> them via click-to-load iframes and links the episodes:
> Larry Sims `WR8hbFuHeqg`, Angela Robinson `7EeeYig__4o`, Tanisha Long `LtZsCVGCOaI`.
> To reuse elsewhere, embed `https://www.youtube-nocookie.com/embed/<id>`.
>
> **Instagram reels** appear on the **Ideas** page (`reels.items` in
> `content/ideas.yaml`). Each is either a poster + caption that links to Instagram
> (the default — no video bytes stored) or a self-hosted `<video>` at
> `public/assets/video/reel-*.mp4` with a poster at `public/assets/img/reel-*.jpg`.
> Produce the self-hosted pair with `python3 tools/prepare_reel.py <source.mp4>
> --name reel-<slug> …` (compact H.264, ~1-2 MB each). Both play via a CSP-safe
> click-to-load — no external embed script.
>
> To change any image: drop a replacement at the same path in `assets/img/` (or
> pick a different file from the `site-images` branch) and it appears — no code
> change needed.


Every image on the site is a real `<img>` tag pointing at `assets/img/`. Until a
file exists, the tag removes itself and a **tasteful labeled placeholder** shows in
its place (the label describes exactly what belongs there). Drop a correctly-named
file in and it appears automatically — no code change required.

**Grab everything from the live site automatically:** run
`python3 tools/fetch_site_images.py` on your own machine (it needs to reach the
site). It crawls quentinfears.com, downloads every image at full Wix resolution
into `assets/img/site-dump/`, writes a `manifest.json`, and — by default —
pushes the dump to a `site-images` branch so Claude can pull it in, view the
images, and place the good ones. Then just say: "the images are on branch
site-images". Add `--no-push` to only download.

Reuse the existing photography from the current quentinfears.com portfolio and the
@mrqfears Instagram grid wherever possible. The one net-new shoot worth commissioning
is **new portraits of Quentin in "leader mode"** — speaking, directing, on set giving
direction — since the current site shows almost everyone except him in that role.

## Recommended specs
- **Format:** `.jpg` (photos) or `.webp`. Keep filenames exactly as listed below.
- **Portraits:** ~1200×1500 (4:5). **Wide/case:** ~1600×1000 (16:10). **Archive squares:** ~1000×1000. **Reel poster:** ~1920×1080 (16:9).
- Compress to < ~300 KB each; the layout is dark, so favor rich, high-contrast images.

## Slots

| File | Page | What to use |
|---|---|---|
| `assets/img/hero-portrait.jpg` | Home hero | **Filled** — current studio headshot (smile, glasses, striped knit, wood backdrop; IG 3432270796993228309). The single most important image. |
| `assets/img/speak-still.jpg` | Home (speak teaser) | On-camera still from Sheen Talk Live / BNC / Hilfiger footage. |
| `assets/img/work-four-brands.jpg` | Work — case 01; Home (Selected Work card) | **Filled**: Quentin styling the window at the September 2026 NYC pop-up, a 4:5 crop of `work-popup-shop.jpg`. |
| `assets/img/work-creators-summit.jpg` | Work — case 02 | **Filled**: owner-supplied photo of Quentin merchandising the display at the Forbes x Walmart Creators Summit, a 4:5 crop. Opens the `live-event` gallery (this photo, then `gallery/creators-summit-creator-house.jpg`). |
| `assets/img/work-spring-windows.jpg` | Work — case 03 | **Filled** — the "Spring Awakening" Fashion Statement Window in Bentonville, cropped to one bay so it reads in the 4:5 case frame. The rest of the shoot is in `assets/img/gallery/spring-awakening-*.jpg` (Archives, Commercial). |
| `assets/img/work-time.jpg` | Work — case 04 | The TIME feature screenshot or a related office-dressing image. |
| `assets/img/work-editorial.jpg` | Work — case 05 | A strong Glitter/Ladygunn editorial spread he art-directed. |
| `assets/img/work-celebrity.jpg` | Work — case 05 | A standout red-carpet or Sheen cover look. |
| `assets/img/archive-macygray.jpg` | Work — archive | Existing Macy Gray styling photo. |
| `assets/img/archive-skaijackson.jpg` | Work — archive | Existing Skai Jackson styling photo. |
| `assets/img/archive-normanreedus.jpg` | Work — archive | Existing Norman Reedus styling photo. |
| `assets/img/archive-garcelle.jpg` | Work — archive | Existing Garcelle Beauvais styling photo. |
| `assets/img/archive-keeshasharp.jpg` | Work — archive | Existing Keesha Sharp styling photo. |
| `assets/img/archive-ejjohnson.jpg` | Work — archive | Existing EJ Johnson styling photo. |
| `assets/img/archive-sheen.jpg` | Work — archive | Sheen cover story image. |
| `assets/img/archive-ladygunn.jpg` | Work — archive | Ladygunn editorial image. |
| `assets/img/idea-time.jpg` | Ideas | Portrait or TIME feature visual. |
| `assets/img/speak-reel.jpg` | Speak | Poster frame for the speaking reel. |
| `assets/img/speak-stage.jpg` | Speak (`stage` section) | Quentin speaking on stage (100 Black Men of America conference). |
| `assets/img/media-wway.jpg` | Speak (`media` credits) | Cover image of the WWAY Carolina Beat interview with Katie Sasser (16:9). |
| `assets/img/media-bnc.jpg` | Speak (`media` credits) | Still from the BNC holiday-shopping segment with Marcel Clarke (16:9). |
| `assets/img/media-cali.jpg` | Speak (`tv` featured player) | Still from the California Live fashion-trends segment (16:9). Click-to-play poster. |
| `assets/img/media-glamour.jpg` | Speak (`media` credits) | Poster frame for Glamour's styling competition *Dress to Kill* (16:9). Source video: https://www.youtube.com/watch?v=_KzZ2pqT_6g |
| `assets/img/about-portrait.jpg` | About | A strong editorial portrait of Quentin. |

## The Archives page

`/archives` is the portfolio, driven by `content/archives.yaml`
(`sections[].shoots[].images`), not by fixed slots: each entry is a
`{ src, alt, cap }` pointing at any file under `public/assets/img/`. Most of them
currently live in `assets/img/gallery/`.

- **A shoot is one tile.** Its first photo is the thumbnail, and clicking the tile
  opens the rest, so put the strongest frame first.
- **Budget 5 to 10 shoots per section**, ordered by name recognition first, then
  by how dynamic the image is. Past that, adding means replacing.
- **Name the person in `alt` and `cap` when the shoot is a named client.** That, plus
  the `clients.names` line on the page, is what makes a search for that name reach
  the site. Get the spelling exactly right.
- Sections: `celebrity`, `editorial`, `commercial`, `red-carpet`. A section with no
  shoots is skipped on the page, so one can be defined before its photos exist.
- **Adding photos from the admin:** drag them into the photo field at `/keystatic`;
  they commit straight into `public/assets/img/`. Then run, in order:
  `python3 tools/normalize_uploads.py` (gallery uploads arrive named after their
  list position, like `sections/0/images/8/src.jpg`; this renames them from their
  caption and rewrites the YAML) and `python3 tools/optimize_images.py`.
- **Adding photos from GitHub instead:** the owner can also drag files onto
  `github.com/qafears/website/upload/main/public/assets/img/gallery`, which opens a
  PR. These keep the filename they arrived with, so `normalize_uploads.py` does not
  apply: rename them by hand from the caption, and convert to `.jpg` first if they
  land as `.webp`, since `optimize_images.py` only picks up `.jpg` paths.
- **Run `python3 tools/optimize_images.py` after adding files.** It now covers the
  `gallery/` subfolder, and without it the new photos ship as single oversized JPEGs.
- **Rights:** only publish photos the owner has the rights to. Press-agency comps
  (Getty, WireImage, Shutterstock) carry visible watermarks and are licensed for
  review, not publication. Ask for the clean licensed file instead of shipping one.

## Video — the speaking reel
The Speak page has a play-button poster linking to `contact.html` as a placeholder.
Replace it with the real two-minute reel cut from the **Tommy Hilfiger interview**,
**Sheen Talk Live (_The Journey_)**, and **Black News Channel** footage. Either:
1. Swap the `<a class="reel">` for a `<video>`/`<iframe>` embed in `speak.html`, or
2. Point the link at a hosted reel (YouTube/Vimeo).

## Testimonials — verify before launch
The three testimonial quotes on the Home page (Santana Dempsey, Brian S., and the
Thumbtack review) are drawn from the existing testimonials but should be replaced with
the **exact verbatim wording** from the current Press & Testimonials page before launch.
They're flagged with an HTML comment in `index.html`.

## Contact form endpoint
`contact.html`'s form submits through **FormSubmit** (`formsubmit.co`) — no account or
API key. Submissions are emailed to the address in the form's `action`
(`https://formsubmit.co/hello@quentinfears.com`); change that email to route anywhere.

- **One-time activation:** the FIRST real submission triggers a confirmation email to
  that address — click its link once and the form is live. Until then FormSubmit holds
  submissions.
- JS (`assets/js/main.js`) posts to the `/ajax/` endpoint and shows an inline success or
  error message; with JavaScript off, the form does a normal POST to the same endpoint.
- A hidden `_honey` honeypot filters bots; `_subject` is set to include the inquiry type.
- Alternatives if you'd rather: swap the `action` to a **Formspree** endpoint (same fetch
  works), point it at a **Google Form** `formResponse` URL, or — if you ever host on
  **Netlify** instead of GitHub Pages — add `data-netlify="true"` + a hidden `form-name`
  and Netlify captures it natively (JS auto-detects a non-FormSubmit action and lets it
  POST normally).

## Behind the Seams interview (`content/behind-the-seams.yaml`)

| Slot | File | Notes |
|---|---|---|
| Newsletter clipping | `assets/img/press-behind-the-seams.jpg` | 722×452 crop of the BAARG newsletter header (headline and photos); replace with a higher-resolution copy if one turns up |
| Answer photos | `popup-free-assembly.jpg`, `popup-plaid-and-denim.jpg` (360×540), `popup-storefront.jpg` (540×360), `popup-main-floor.jpg` (1080×720) | Owner-supplied; all but the main floor are small, so shown in pairs at native size. Swap in larger originals if they turn up |
| Closing pair | `work-popup-shop.jpg`, `work-popup-team.jpg` | Reused from the Work page video posters |

## Written interviews (`content/reynolds-interview.yaml`, `content/elgort-interview.yaml`, `content/goreski-interview.yaml`)

| Slot | File | Notes |
|---|---|---|
| Elgort issue cover | `gallery/visionarios-issue-2-cover-paisley-jacket.jpg` | Quentin's own cover story, so shown uncropped above the text |
| Reynolds tear sheets | `gallery/sheen-magazine-july-august-2020-cover.jpg`, `gallery/supreme-force-marcellas-reynolds-sheen-page-40.jpg`, `-page-41.jpg` | Owner-supplied scans of the printed Sheen July/August 2020 pages (~800px); each thumbnail links to its full scan. Swap in larger scans if they turn up |
| Elgort tear sheets | `gallery/painter-and-the-light-elgort-visionarios-pages-94-95.jpg`, `-96-97.jpg`, `-98-99.jpg` | Owner-supplied two-page spreads (960px wide); spreads stack full width instead of sitting in a row |
| Goreski tear sheets | `gallery/its-a-brad-brad-world-brad-goreski-glitter-page-88.jpg` to `-page-91.jpg` | Owner-supplied scans of Glitter Magazine (2012), pages 88 to 91; the issue cover (Isabelle Fuhrman) is left off since it does not mention the piece |
| Sheen single-page tear sheets | `gallery/the-power-of-gold-…-page-32.jpg`, `the-avenues-of-design-…-page-30.jpg` | Rendered from the owner's print PDFs (1500px tall); a lone page shows at up to 420px wide |
