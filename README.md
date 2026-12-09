# Iqrar Rizvi: Portfolio Site

One site for my enablement, training, test automation, product, writing and art work.
Live at https://rizvihiqrar.github.io/ once GitHub Pages is switched on.

## How it works

The page is built from `src/` into plain files: `index.html`, `assets/site.css` and `assets/site.js`.
The built files are committed, so GitHub Pages serves them as they are.
Everything except the robot slideshow, the contact check and the theme switch works with JavaScript turned off.

| Path | What it holds |
|---|---|
| `src/data.js` | Sections, cards, icons and the animated card pictures |
| `src/body.html` | Page markup (the side panel and cards are filled in at build time) |
| `src/site.css` | All styles, light and dark |
| `src/client.js` | Slideshow, scroll highlight, theme, contact check |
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
| `npm run check:links` | Every link on the page works |
| `npm test` | Accessibility (axe, light and dark), no sideways scroll on a phone, page works without JavaScript, email not in the source, contact check, theme, pause, size budget; Chrome and Firefox |

The email address is never written in the page. It is assembled by a script after a short sum is answered.
