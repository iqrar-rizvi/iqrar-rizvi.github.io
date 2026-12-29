// The DevOps roadmap's check counts come from content/devops-numbers.json, which scripts/devops-sync.mjs writes from the platform README.
// Text says {{devops.total}}, {{devops.built}} or {{devops.linux-drill}} (any package name) and the build fills it in.
import fs from 'node:fs';

export const DEVOPS = JSON.parse(fs.readFileSync(new URL('../content/devops-numbers.json', import.meta.url), 'utf8'));

export const fillDevops = (text) => text.replace(/\{\{devops\.([\w-]+)\}\}/g, (_, k) => {
  const v = k === 'total' ? DEVOPS.total.toLocaleString('en-US') : k === 'built' ? DEVOPS.built : DEVOPS.packages[k];
  if (v === undefined) throw new Error(`{{devops.${k}}} is not a number in devops-numbers.json (run npm run devops:sync)`);
  return String(v);
});
