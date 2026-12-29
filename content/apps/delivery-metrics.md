# AI Delivery Metrics

## The Problem

Teams that start using AI help are soon asked "is it working?", and the answer usually comes from feelings. This app compares merged changes marked as AI-assisted with the others on four plain numbers.

## How It Decides

Paste a table of finished changes, one row each, with a header row and commas or tabs between columns. It opens on an illustrative example for a mock product, Tasklane. Copy Markdown and Download .md give the table.

| What the page finds | What the page does |
|---|---|
| Header names | Matched by words, most specific first: fixed, review rounds, lines, ai, then days or merged. AI-assisted and days to merge are needed. The others are optional, and a missing one is said |
| A group with fewer than 5 changes | Shown but not compared, and the page says so. A number is compared only when each group has at least 5 changes with that number |
| A row with an unreadable yes or no, or an unreadable number | Ignored, and the rows ignored are counted |
| The cause | Never claimed. The note says these numbers describe the changes you pasted and do not show why they differ |

- **The columns:** the change, AI-assisted (yes or no), days to merge, review rounds, lines changed, and fixed within 7 days (yes or no).
- **The numbers:** for each group, the count of changes, the median days to merge, review rounds, and lines changed, and the share fixed within 7 days. Each gets a plain word: Lower, Higher, or About the same (within 10%).
- **Three illustrative examples:** AI-assisted changes slower to merge but fixed less often, about the same, and too few AI-assisted changes to compare.

## How It Was Checked

<ul class="proof"><li class="k-app i-run"><b>64</b> browser runs for this app</li><li class="i-browser"><b>2</b> browsers</li><li class="k-ok i-check"><b>3</b> repeats, no flakes</li></ul>

- **The rules:** tested apart from the page, for the median, the share fixed in 7 days, the 10% band, the group of fewer than 5, header names matched by words, and rows that are ignored and counted.
- **The screen:** browser tests in Chromium and Firefox paste a table, read the numbers and their words, copy and download the table, and try the three examples.
- **Deliberate breaks:** an even count taking one middle value, a group of 4 being compared, an unreadable yes or no being read as no, and the header columns claimed in the wrong order each made tests fail. Putting them back made them pass again.

## Limits

It reads the table you paste and does not connect to GitHub or any tracker. The yes or no for AI help is yours to mark, because the page cannot tell which changes used AI. The examples are illustrative.

<details><summary>All the limits <span class="count">4</span></summary>

- It reads up to 500 rows and uses the median, so one very slow change does not move the numbers.
- Small groups are not compared.
- Commas inside a cell are not supported, and columns such as Reverted or Failed are not used.
- The table stays in the browser on that device.

</details>
