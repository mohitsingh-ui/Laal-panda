# Laal Panda

The Laal Panda agency website, with its own admin panel.

- Website: https://mohitsingh-ui.github.io/Laal-panda/
- Admin panel: https://mohitsingh-ui.github.io/Laal-panda/admin/

## How it works

Everything on the page is kept in `content.json`. The admin panel edits that file, rebuilds `index.html` from it and saves both here. GitHub Pages then puts them online in about a minute. Do not edit `index.html` by hand, because the next publish replaces it.

The panel signs in with a GitHub key that can only change this repository. The key stays on the device, locked with a password.

Visits and enquiries are stored in a free Supabase project. `admin/setup.sql` creates the tables. Visitors can only add to them. Reading them needs the report password.

## For developers

| File | What it does |
| --- | --- |
| `js/render.js` | Turns `content.json` into the page |
| `js/main.js` | Animations, forms and the WhatsApp popup |
| `js/stats.js` | Counts visits |
| `admin/schema.js` | Which fields each section has |
| `scripts/build.mjs` | Rebuilds the page: `node scripts/build.mjs` |

After changing `css/style.css` or a file in `js/`, raise `VER` in `js/render.js` and run the build, so visitors get the new version.

GSAP, Lenis and qrcode-generator are in `js/vendor/`. Fonts are Baloo 2 and Anek Latin, in `fonts/`.
