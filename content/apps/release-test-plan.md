# Release Test Plan

## The Problem

After a release, someone reads the release notes and decides what to retest, and a new line in the notes is easy to miss. The Release Test Plan app turns the notes into a checklist by area, so the retest list is written down the same way every time.

## How It Decides

Paste the release notes and the plan updates as you type. The page opens on an invented example, with Try Another Example and Clear in the bar. Copy Markdown and Download .md give the plan as a short document for a ticket or a chat.

| Part of the notes | What the plan does with it |
|---|---|
| Headings such as Added, Changed, Fixed, Removed | Sets the kind of change for every line under them |
| A line that names an area (its name or its keywords) | Puts the line under that area with the checks that fit its kind of change |
| A line that names no area | Is listed as unmatched, so it is never dropped |

- **Checks by kind of change:** a new feature gets checks for every path, a fix gets a repeat of the original steps, a change gets old and new behaviour, and a removal gets a check that nothing still points at it.
- **Areas are yours to edit:** the starter areas are Login, Search, Reports, Export, Billing, Notifications, Sync and Settings, and each takes its own keywords.
- **Whole words only:** an area name inside a longer word does not match, so Search does not match Research.

## How It Was Checked

<ul class="proof"><li><b>70</b> browser runs for this app</li><li><b>366</b> runs in the full suite</li><li><b>2</b> browsers</li><li><b>3</b> repeats, no flakes</li></ul>

- **The rules:** tested apart from the page, for each heading, each kind of change, unmatched lines, odd headings and whole-word matching, including accented letters.
- **The screen:** browser tests in Chromium and Firefox paste notes, edit the areas, tick checks, copy and download the plan, undo, clear and reload to find the draft kept.
- **Code review:** it found two real faults before the merge: a line starting with an issue number was read as a heading, and a heading named constructor broke the plan. Each now has a test.
- **Deliberate breaks:** matching by part of a word, letting a line beat its heading, and dropping unmatched lines each made tests fail, and putting them back made them pass again.

## Limits

The examples are invented, and the app reads only the notes it is given.

<details><summary>All the limits</summary>

- It matches words in the notes to the areas you list. It does not know your product, and it does not run any tests.
- Ticks belong to one plan: changing the notes or the areas starts the list again.
- The notes stay in the browser on that device. Copy Markdown needs the browser to allow clipboard access, and says so if it does not.

</details>
