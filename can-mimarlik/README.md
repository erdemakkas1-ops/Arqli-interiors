# Can Mimarlık — scroll film demo

One-page demo for Can Mimarlık (@canmimarlik_studio, "Cem Can | İç Mimarlık & Tasarım"): interior
design and projecting, 3D visualisation, technical drawing. Same family as the Maviron Çelik, D&M
Mutfak and Arqli demos: the opener is a photo film scrubbed by page scroll, the page ends with a
"design your own" 3D tool. No build step: `index.html`, `css/`, `js/`, `fonts/`, `img/`, `favicon.svg`.

Preview: `python3 -m http.server 5540` in this folder, then http://localhost:5540 (`?still` = no film).
After editing the two inline scripts in `index.html`: `python3 tools/csp.py`.

## What is real, what is placeholder

- Real: name, bio line, services, copy themes and the six post links in **Projeler** (taken from the
  Instagram profile and its latest posts). DM goes to `ig.me/m/canmimarlik_studio` (`js/site.js`).
- Placeholder: the film frames, service pictures, studio picture and the 3D room are the Arqli
  visualisations (generated, not Can Mimarlık projects). **Projeler** cards are numbered panels
  because we have none of their photos yet.

## Before going live

1. Ask for: phone / WhatsApp, e-mail, city, logo (vector), full-size photos of finished projects.
2. Put the photos into the Projeler cards (`.ph--ig` panels in `index.html`) and swap the film frames
   for their own interiors (prompts in the Arqli `GEMINI.md`).
3. Confirm the services list and the five process steps.
4. Choose the domain, then add absolute `og:image`, `og:url` and `canonical`; regenerate `img/og.jpg` with their name.
5. Deploy: this folder is self-contained, so it can be moved to its own repo (its `.vercelignore` and
   `vercel.json` are ready) or served from a sub-path.
