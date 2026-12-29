# Repeated Claim Finder

## The Problem

The same sentence is often copied onto several docs pages, and over time one copy picks up a condition the others leave out. Readers then get two answers to one question. The Repeated Claim Finder app lists the sentences that appear on more than one page and shows which copy has drifted.

## How It Decides

Paste several docs pages into the box. Each page starts with a line such as `=== Sign-in guide ===`. The page opens on an illustrative example. Copy Markdown and Download .md give the report. It is read-only: it never edits a page.

Two sentences are the same claim when their words match after capitals, punctuation and spacing are ignored. Front matter, headings, code and tables are skipped.

| What the page finds | What the page does |
|---|---|
| A sentence on more than one page | It is listed with every page that has it |
| A drifted copy | One page adds a condition word (if, unless, only, after, before, when, once, until, within or except) that the other leaves out, and the page shows what it adds |
| Copied word for word | It is listed as a repeat, with no drift |
| Nothing repeated | The page says so |

- **Three illustrative examples:** a reset time that drifted, a sentence copied word for word, and pages with nothing repeated.
- **The same rules run elsewhere:** as a read-only check on the Success Enablement Playbook guides in its repository (`npm run claims`).

## How It Was Checked

<ul class="proof"><li class="k-app i-run"><b>70</b> browser runs for this app</li><li class="i-browser"><b>2</b> browsers</li><li class="k-ok i-check"><b>3</b> repeats, no flakes</li></ul>

- **The rules:** tested apart from the page, for the same sentence in different capitals and punctuation, a drifted copy, a copy word for word, and text that must be skipped.
- **The screen:** browser tests in Chromium and Firefox paste pages, read the findings, copy and download the report, and reload to find the draft kept.
- **Deliberate breaks:** letting a drifted copy count without a condition word, reading code blocks as claims, and counting a sentence twice on one page each made tests fail, and putting them back made them pass again.

## Limits

It compares words, not meaning, so a claim reworded in different words is not found.

<details><summary>All the limits</summary>

- It reads up to 30 pages, 800 sentences, and 60,000 characters a page.
- The examples are illustrative.
- The pages stay in the browser on that device.

</details>
