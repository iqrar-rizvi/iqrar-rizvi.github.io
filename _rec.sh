set -u
cd /d/Projects/GitHub/rizvihiqrar.github.io
for app in release-triage release-gate; do for sc in light dark; do
  for i in 1 2 3 4 5 6; do
    node scripts/record-app.mjs https://iqrar-rizvi.github.io/small-apps/ assets/apps $app $sc 2>&1 | tail -1 | sed "s/^/[$app $sc] /"
    if npm run -s check:names 2>&1 | grep -q "apps.$app-$sc\."; then :; else break; fi
  done
done; done
node scripts/record-page.mjs all assets/real 2>&1 | cut -c1-260
for key in $(node -e "console.log(Object.keys(JSON.parse(require('fs').readFileSync('assets/real/starts.json'))).join(' '))"); do
  sc=${key##*-}; base=${key%-*}
  for i in 1 2 3 4 5 6 7 8; do
    if npm run -s check:names 2>&1 | grep -q "real.$key\."; then node scripts/record-page.mjs $base assets/real $sc >/dev/null 2>&1; else break; fi
  done
done
npm run -s check:names 2>&1 | tail -3
echo RECORDINGS_DONE
