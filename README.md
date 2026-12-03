# Van Mobilya Montaj — scroll film demo

One-page demo site for Van Mobilya Montaj (Instagram `@vanmobilyamontaj`), a furniture assembly
service in Van and the surrounding provinces. The opener is a photo film scrubbed by page scroll
(ölçü → hazırlık → montaj → teslim); the page ends with a quote form that opens WhatsApp with the
message ready.
No build step: `index.html`, `css/`, `js/`, `fonts/`, `img/` and `favicon.svg` are the whole site.

Preview locally: `python3 -m http.server 5540` in this folder, then http://localhost:5540.
Deploy: GitHub Pages (`.github/workflows/pages.yml`, on every push to `main`) or Vercel (`vercel.json`).

## The film (`js/film.js`)

Four frames of one room from one camera (`img/film/`, 1024 × 572; `*-m` are the 9:16 versions for
tall screens), scrubbed over film seconds 0–12: **Ölçü** (sketch) → **Hazırlık** (finished surfaces
wipe in behind a warm line) → **Montaj** (furniture fades in) → **Teslim** (evening, closing call to action).

- `html.live-film` is set by the inline script in `<head>`. Without it (reduced motion, no JS,
  `?still`) the film is the evening frame with the chapters as text.
- Tags use `data-p` (a point on the 16:9 frame as fractions) and `data-from`/`data-to` in film
  seconds; `data-m` is the same point on the 9:16 frames, `data-mob="0"` hides a tag on phones.
- `__film.seek(t)` in the console jumps to a film second.
- The frames are generic generated pictures (see `GEMINI.md`) and are placeholders: replace them with
  the business's own before/after photos before going live.

## Sections

Hakkımızda · Kurulumlar (horizontal reel of line drawings, pinned and moved by scroll on wide
screens) · Hizmetler · Neden usta? · Süreç (a line lit by scroll) · İletişim (form → WhatsApp, or copy + Instagram DM).

All copy comes from the business's own Instagram profile and posts: phone 0530 450 75 65,
"Aynı gün kurulum", "Van ve çevre illere hizmet", the service list from their poster.

## Security

- No third-party requests: fonts and images are served from this folder.
- CSP `<meta>` in `index.html`; the inline head script is allowed by hash. After changing it,
  run `python3 tools/csp.py`. `vercel.json` sets the header-only rules on Vercel.
- `innerHTML` is never used with visitor text.

## Before going live

- Confirm the WhatsApp number (`WA` in `js/site.js`), the service list and "aynı gün" wording with the owner.
- Add real before/after photos; add `og:image`, `og:url` and `canonical` once the final URL is known.
- Fonts (`python3 tools/fonts.py`, SIL OFL): Fraunces, Manrope, JetBrains Mono.
