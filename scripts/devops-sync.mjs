// Reads the check count of each DevOps proof package from the qa-automation-platform README and writes content/devops-numbers.json,
// which the DevOps roadmap page, its home card and its tests are built from. Run after any platform count change: npm run devops:sync.
// With --check it compares against the live README (needs the network, so the tests do not run it); exit 1 if they differ.
// PLATFORM_README_PATH points at a local README instead of the raw GitHub URL.
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

export const PACKAGES = ['linux-drill', 'git-habits', 'python-ops-toolkit', 'docker-packaging', 'release-pipeline', 'kubernetes-starter', 'terraform-stack', 'monitoring-pack', 'gitops-demo'];
const URL_README = process.env.PLATFORM_README_URL || 'https://raw.githubusercontent.com/rizvihiqrar/qa-automation-platform/main/README.md';
const OUT = new URL('../content/devops-numbers.json', import.meta.url);

/** The Checks cell of each package's row in the platform README tables: | [name](packages/name) | what it does | N |. */
export function fromReadme(text) {
  const packages = {};
  for (const name of PACKAGES) {
    const row = text.split(/\r?\n/).find((l) => l.startsWith(`| [${name}](packages/${name})`));
    if (!row) throw new Error(`The platform README has no table row for ${name}`);
    const n = row.trim().replace(/\|$/, '').split('|').pop().trim().replace(/,/g, '');
    if (!/^\d+$/.test(n)) throw new Error(`The Checks cell for ${name} is not a number: ${n}`);
    packages[name] = Number(n);
  }
  const total = Object.values(packages).reduce((a, b) => a + b, 0);
  return { built: PACKAGES.length, total, packages };
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  let text;
  if (process.env.PLATFORM_README_PATH) text = fs.readFileSync(process.env.PLATFORM_README_PATH, 'utf8');
  else {
    const res = await fetch(URL_README);
    if (!res.ok) throw new Error(`${URL_README}: ${res.status}`);
    text = await res.text();
  }
  const next = JSON.stringify(fromReadme(text), null, 2) + '\n';
  const now = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : '';
  if (process.argv.includes('--check')) {
    if (now !== next) { console.error('devops-numbers.json differs from the platform README: run npm run devops:sync, then npm run build'); process.exit(1); }
    console.log('devops-numbers.json matches the platform README');
  } else {
    fs.writeFileSync(OUT, next);
    console.log(now === next ? 'devops-numbers.json already matches the platform README' : 'devops-numbers.json updated: run npm run build');
  }
}
