# Iqrar Rizvi: Portfolio Site

One site for my enablement, training, test automation, product, writing and art work. An Apps section appears once it has a card.
Live at https://iqrar-rizvi.github.io/.

## How it works

The page is built from `src/` into plain files: `index.html`, `assets/site.css` and `assets/site.js`.
The built files are committed, so GitHub Pages serves them as they are.
Everything except the robot slideshow, the contact check and the theme switch works with JavaScript turned off.

| Path | What it holds |
|---|---|
| `src/data.js` | Sections, cards, icons and the animated card pictures |
| `src/body.html` | Page markup (the side panel and cards are filled in at build time) |
| `src/site.css` | All styles, light and dark |
| `src/pages.mjs` | Turns the Markdown in `content/` into case-study pages (a short page and a full page for each), and one page per writing sample listed in `SAMPLES` |
| `src/enablement.mjs`, `src/training.mjs` | Build the playbook pages and the course pages (with previews of the Word handouts) |
| `content/` | Case-study and writing-sample Markdown, one folder per section. The illustrations are in `assets/<section>/` |
| `src/client.js` | Slideshow, scroll highlight, contact check |
| `src/theme.js` | Light and dark switch, used by the home page and every case-study page |
| `build.mjs` | Builds the three output files |

## Change something

1. Edit a file in `src/`.
2. Run `npm run build`.
3. Commit the source and the built files together. CI fails if they disagree.

## Checks

`npm ci`, then:

| Command | What it proves |
|---|---|
| `npm run check:pins` | Every dependency is an exact version |
| `npm run check:names` | No employer, product or client names in any file |
| `npm run check:links` | Every link and image on every page works, including anchors |
| `npm test` | Accessibility (axe, light and dark), no sideways scroll on a phone, page works without JavaScript, email not in the source, contact check, theme, pause, size budget; Chrome and Firefox |

Diagrams in the full case studies are drawn once with Mermaid (`npm run diagrams`) and saved as SVG files in `content/`, so no diagram script runs on the page. Each diagram also has its text version under it.

Every case-study page carries a note that it was drafted with Claude and reviewed by me.

The email address is never written in the page. It is assembled by a script after a short sum is answered.
