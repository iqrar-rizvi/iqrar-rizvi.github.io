// The numbers about the idea list come from one file, content/product-management/ideas-numbers.json, which
// scripts/ideas-sync.mjs writes from the tracker. Text anywhere on the site says {{ideas.done}} and the build fills it in.
import fs from 'node:fs';

const N = JSON.parse(fs.readFileSync(new URL('../content/product-management/ideas-numbers.json', import.meta.url), 'utf8'));
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const [y, m, d] = N.asOf.split('-').map(Number);
export const IDEAS = { ...N, asOfLong: `${d} ${MONTHS[m - 1]} ${y}` };

export const fillIdeas = (text) => text.replace(/\{\{ideas\.(\w+)\}\}/g, (_, k) => {
  if (!(k in IDEAS)) throw new Error(`{{ideas.${k}}} is not a number in ideas-numbers.json`);
  return String(IDEAS[k]);
});
