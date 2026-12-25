# Iqrar Rizvi: Portfolio Site

One site for my QA automation, operations, enablement and training work. The home page opens with About, then one row of picture tiles for each of those four words, then Projects (the Workbench), then Art as side projects. Each tile is a small drawing of the thing, held still; the same drawings animate on the pages behind them.
Live at https://iqrar-rizvi.github.io/.

## How it works

The page is built from `src/` into plain files: `index.html`, `assets/site.css` and `assets/site.js`.
The built files are committed, so GitHub Pages serves them as they are.
Everything except the email check, the theme switch, the highlight in the left list and the Top button works with JavaScript turned off.

| Path | What it holds |
|---|---|
| `src/data.js` | The list of cards (title, link, result line) that the home page and the build read |
| `src/home.mjs` | Which cards sit under which of the five headings. A heading with an empty list shows one placeholder |
| `src/chrome.mjs` | The header (name and icons) and the left list, shared by every page |
| `src/body.html` | Home page markup (About is written here; the list and tiles are filled in at build time) |
| `src/site.css` | All styles, light and dark |
| `src/pages.mjs` | Turns the Markdown in `content/` into case-study pages (a short page and a full page for each), and one page per writing sample listed in `SAMPLES` |
| `src/enablement.mjs`, `src/training.mjs` | Build the playbook pages and the course pages (with previews of the Word handouts) |
| `content/` | Case-study and writing-sample Markdown, one folder per section. The illustrations are in `assets/<section>/` |
| `src/client.js` | The highlight in the left list while you scroll |
| `src/theme.js` | Light and dark switch, email check and Top button, used by the home page and every other page |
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
| `npm test` | Accessibility (axe, light and dark), no sideways scroll on a phone, page works without JavaScript, email not in the source, email check, theme, tiles (a still drawing, one result line each, no repeats), Top button, size budget; Chrome and Firefox |

Diagrams in the full case studies are drawn once with Mermaid (`npm run diagrams`) and saved as SVG files in `content/`, so no diagram script runs on the page. Each diagram also has its text version under it.

Every case-study page carries a note that it was drafted with Claude and reviewed by me.

The email address is never written in the page. It is assembled by a script after a short sum is answered.
