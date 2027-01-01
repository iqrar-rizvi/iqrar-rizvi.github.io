# Sort-Option Comparison

## The Problem

One sort order gets more clicks than another, and it is tempting to call it the winner. But two groups never give exactly the same numbers, even when nothing differs. This tool takes the numbers for two sort orders and says, in plain words, whether the gap is bigger than noise, could be noise, or rests on too little data.

## How It Decides

Paste one line for each sort order (shown and clicked), or one line for each rating. The first order listed is A and the second is B. Copy Markdown and Download .md give the report. The first load is an illustrative example.

| Part of the page | What it shows |
|---|---|
| The two results | Click rate (or average rating) for each order, with how many people it rests on |
| The gap | B minus A, with a 95% range where the true gap probably sits |
| The chance | How often luck alone would make a gap this big if the two orders were really equal |
| The answer | Bigger than noise (chance under 0.05), could be noise, or too little data |
| Views needed | For a gap that could be noise, how many views each order would need to settle it |

- **Too little data wins:** each order needs at least 100 views, 10 clicks and 10 views without a click, or at least 30 ratings. Below that the page says so instead of giving a verdict.
- **Same items, same people:** the page asks for two orders shown the same items to similar people at the same time, because it cannot fix a test where the groups were different.
- **Explained for a beginner:** a short section under the result says what the chance figure and the 95% range mean.
- **Never random:** it uses the numbers you paste and nothing else, so the same numbers always give the same answer.

## How It Was Checked

<ul class="proof"><li class="k-app i-run"><b>60</b> browser runs for this app</li><li class="k-all i-suite"><b>1386</b> browser runs in the full suite</li><li class="i-browser"><b>2</b> browsers used</li></ul>
<div class="proof-share"><div class="fn-bar" aria-hidden="true"><i class="fz-a" style="flex:60"></i><i class="fz-r" style="flex:1326"></i></div><div class="pf-row"><ul class="fn-key"><li><i class="fz-a" aria-hidden="true"></i><b>60</b> this app<small>4% of the suite</small></li><li><i class="fz-r" aria-hidden="true"></i><b>1326</b> rest of the full suite<small>96%</small></li></ul><p class="pf-total"><b>1386</b> runs in total</p></div></div>

- **The numbers:** the z-test is checked against hand-worked examples, and the normal curve against the known values at 1.96 and 2.576. Swapping the two orders flips the sign and keeps the chance.
- **The screen:** browser tests in Chromium and Firefox switch between clicks and ratings, change numbers and watch the answer change, copy and download the report, and reload to find the draft kept. The full suite is the count in the latest CI run of the Workbench repository.
- **The page itself:** axe finds no serious problems in either theme, the page has no sideways scroll at 390 px wide, and it sends no request off the device.
- **Deliberate breaks:** the spread used in the test was broken on purpose and put back to show its test fails.
- **Based on a sibling page:** it follows the pattern of the AI Delivery Metrics page: two groups side by side, never a claim about the cause.

## Limits

The numbers are illustrative, and the tool compares exactly two sort orders.

<details><summary>All the limits <span class="count">3</span></summary>

- It does not say why one order did better, and it cannot repair a test where the two groups were different kinds of people or were seen at different times.
- A gap can be bigger than noise and still too small to matter for the business: the page shows the size so a person can judge.
- The numbers stay in the browser on that device. Copy Markdown needs the browser to allow clipboard access, and says so if it does not.

</details>
