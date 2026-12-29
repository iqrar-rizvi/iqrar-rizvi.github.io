# Omitted-Step Finder

## The Problem

Docs promise an outcome on several pages, such as a listing or a scheduled report, but a page can leave out a step that outcome needs. Readers follow that page and it fails. The Omitted-Step Finder app lists the pages that make a claim without one of the steps it needs, and names the step.

## How It Decides

Write a small claims list, then paste your docs pages. Each page starts with a line such as `=== Quick start ===`. The claims list is plain text lines for a mock product, Tasklane:

```
When: a report can be scheduled
Needs: choose a recipient list
Needs: set the time zone
```

The page opens on an illustrative example. Copy Markdown and Download .md give the report. It is read-only: it never edits a page.

A page makes the claim when one line of it has every word of the When line. It covers a step when one line of it has every word of the Needs line, or when it links to a page that does (one link hop). Small words (the, must, should and so on) are ignored, and a word matches the same word with an ordinary ending (s, es, d, ed, ing, er, ers) when the shorter one has 4 or more letters (state and states, list and listing). So user is not username, and time is not timeout.

| What the page finds | What the page does |
|---|---|
| A page that makes the claim but leaves a step out | It is listed first, with the missing step |
| A step that is covered | It is shown with a tick and, when a link covers it, which page |
| Every step covered | The page says so |
| No page makes the claim | The page says so |

- **Three illustrative examples:** a gap, all steps covered with one covered by a link, and no page that makes the claim.
- **The same check runs elsewhere:** as a script on the Success Enablement Playbook guides in its repository (`npm run omitted`). It never fails CI; `--strict` fails on a gap.

## How It Was Checked

<ul class="proof"><li class="k-app i-run"><b>76</b> browser runs for this app</li><li class="i-browser"><b>2</b> browsers</li><li class="k-ok i-check"><b>3</b> repeats, no flakes</li></ul>

- **The rules:** tested apart from the page, for a page that makes the claim, a step on one line, a step covered by a link, words that start another, and small words that are ignored.
- **The screen:** browser tests in Chromium and Firefox write a claim, paste pages, read the findings, copy and download the report, and reload to find the draft kept.
- **Deliberate breaks:** letting a word match any word that starts it, counting a step as covered when only one of its words is on the line, and letting a link cover a step through a page that does not say it each made tests fail, and putting them back made them pass again.
- **On the real guides:** the script reads the eight playbook guides against four claims and finds one step left out on one page (the sign-in guide does not say not to guess a cause under If Nothing Fixes It).

## Limits

It checks words on a line, not meaning, so a page can use the words and still not explain the step. Fenced code is read like any other line, and links written in reference style are not followed.

<details><summary>All the limits</summary>

- Links are followed one hop and are matched to a page by its name or file name.
- It reads up to 30 pages of 60,000 characters each, 20 claims, and 10 steps for each claim.
- The examples are illustrative.
- The pages and claims stay in the browser on that device.

</details>
