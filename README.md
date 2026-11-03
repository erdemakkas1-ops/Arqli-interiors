# Arqli Interiors — scroll film demo

One-page demo for Arqli Interiors (@arqli.interiors), an interior design and architecture studio
founded by @ozgeeralpp and @mina_gurkan. Same family as the Maviron Çelik and D&M Mutfak demos:
the opener is a 3D film scrubbed by page scroll, and the page ends with a "design your own" tool.
No build step: `index.html`, `css/`, `js/`, `fonts/`, `img/` and `favicon.svg` are the whole site.

Live: https://erdemakkas1-ops.github.io/arqli-interiors/ (GitHub Pages, `.github/workflows/pages.yml`,
deployed on every push to `main`; Settings → Pages → Source must be GitHub Actions).

Preview locally: `python3 -m http.server 5540` in this folder, then http://localhost:5540.

## The film (`js/film.js`)

Four Gemini frames of one living room from one camera (`img/film/`, 1024 × 572), scrubbed over
film seconds 0–12. Prompts and the edit chain are in `GEMINI.md`; the originals sit in `gemini/`
(kept out of git) and `python3 tools/keyframes.py` writes `img/film/` and `img/og.jpg`.

1. **Plan** (`1-plan`) — the architect's sketch of the room.
2. **Doku** (`2-doku`) — wipes in from left to right behind a warm line: finished walls, niche, bookcase, samples.
3. **Mobilya** (`3-gunduz`) — fades in: the furnished room by day.
4. **Işık** (`4-aksam`) — fades in: evening, LEDs and the ring light on; closing call to action.

- `html.live-film` is set by the inline script in `<head>`. Without it (reduced motion, no JS,
  `?still`) the film is the evening frame with the chapters as text.
- Tags use `data-p` (a point on the 16:9 frame as fractions) and `data-from`/`data-to` in film
  seconds; `data-m` is the same point on the 9:16 frames, `data-mob="0"` hides a tag on phones.
- Tall screens (`max-aspect-ratio:4/5`, the same query in the `<source>` elements and `film.js`) get
  the 9:16 frames (`*-m`). Those were generated one by one, so `tools/keyframes.py` scales and moves
  each to put its arch on the day frame's (`PHONE` holds the measured arch and floor positions).
- `__film.seek(t)` in the console jumps to a film second.
- The 3D room (`js/room.js`, three.js) now lives only in **Mekânını tasarla**;
  `img/film-poster.webp` is its still before WebGL is ready.

## Other sections

Stüdyo (founders, facts) · Projeler (horizontal reel, pinned and moved by scroll on wide screens) ·
Hizmetler · Malzeme notu ("Neden porselen?", from their story highlight) · Süreç (a line lit by
scroll) · **Mekânını tasarla** · İletişim.

**Mekânını tasarla** (`js/studio.js`): style palette (Sıcak minimal, Japandi, Modern lüks,
Toprak & kil), wall detail (kemerli niş, ahşap çıta, mermer panel, sade), floor, ceiling light,
colour temperature and room size rebuild the same room in 3D; drag or arrow keys turn it, day /
evening switches the light. The result is copied and Instagram DM opens (`ig.me/m/arqli.interiors`);
Instagram cannot prefill messages, so the visitor pastes it.

## Security

- No third-party requests: fonts, three.js and images are served from this folder.
- CSP `<meta>` in `index.html`; the two inline scripts are allowed by hash. After changing either,
  run `python3 tools/csp.py`. `vercel.json` sets the header-only rules on Vercel.
- `innerHTML` is never used with visitor text.

## Content sources and tools

- Bio, founders, the porcelain note: their Instagram profile and story highlight.
- Project photos: cropped from a phone screenshot of their grid (`python3 tools/instagram.py`,
  source in `instagram-raw/`, kept out of git), ~356 px wide, then upscaled 4× with Real-ESRGAN
  (`tools/upscale.py`) and saved 900 px wide. Fine detail is invented by the model: ask for the
  original files before going live.
- Fonts (`python3 tools/fonts.py`, SIL OFL): Fraunces, Manrope, JetBrains Mono.
- Floor texture: CC0 Poly Haven `oak_veneer_01` (same files as the D&M demo).

## Before going live

- Get: phone / WhatsApp, e-mail, city/address, full names of the founders, a vector logo,
  full-resolution project images and the post links for each project.
- Confirm the services list (especially "uygulama takibi" / anahtar teslim) and the process steps.
- The film and the configurator are visualisations, not one of their projects.
