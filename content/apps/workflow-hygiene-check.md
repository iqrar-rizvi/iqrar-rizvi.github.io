# Workflow Hygiene Check

## The Problem

An issue tracker drifts: work sits in progress with nobody on it, a card has not moved for weeks, something is marked done with no resolution, a field that should never be blank is blank. Nobody notices until a report or an audit goes wrong. This tool reads an issue export and puts the issues that need tidying first.

## How It Decides

Paste an issue export as CSV, or load the file. It needs a Key and a Status column, and uses Assignee, Priority, Type, Created, Updated and Resolution when they are there. Seven checks run on every issue, and the worst issue is listed first. Copy Markdown and Download .md give the report. The first load is an illustrative example.

| Check | What it looks for |
|---|---|
| No owner | In progress with nobody assigned; a to-do or done issue with nobody assigned is normal |
| Stale | In progress and not updated for longer than the limit (14 days unless you change it) |
| No resolution | Done with no resolution |
| Resolution on open work | Not done, but a resolution is filled in |
| Missing field | An empty cell in a required column you name (Priority and Type at first) |
| Dates | Updated before created, or a date that cannot be read |
| Repeated key | The same key on more than one row |

- **Worst first:** work nobody owns counts most, then stale work and a missing resolution, then the rest.
- **Today is not guessed from the clock:** it is the as-of date you give, or the newest date in the export, and the page shows which, so the same export always gives the same report.
- **A missing column is said:** without an Assignee, Updated or Resolution column, the checks that need it are named as not run, not passed.
- **Read-only:** nothing is fetched from Jira or Linear, and no issue is changed.

## How It Was Checked

<ul class="proof"><li class="k-app i-run"><b>72</b> browser runs for this app</li><li class="k-all i-suite"><b>1386</b> browser runs in the full suite</li><li class="i-browser"><b>2</b> browsers used</li></ul>
<div class="proof-share"><div class="fn-bar" aria-hidden="true"><i class="fz-a" style="flex:72"></i><i class="fz-r" style="flex:1314"></i></div><div class="pf-row"><ul class="fn-key"><li><i class="fz-a" aria-hidden="true"></i><b>72</b> this app<small>5% of the suite</small></li><li><i class="fz-r" aria-hidden="true"></i><b>1314</b> rest of the full suite<small>95%</small></li></ul><p class="pf-total"><b>1386</b> runs in total</p></div></div>

- **The rules:** tested apart from the page, for the CSV reader (quotes, line breaks, tabs), the dates, the three status groups, each of the seven checks, the as-of date, the limits and the Markdown.
- **The screen:** browser tests in Chromium and Firefox paste and load an export, change the limit, the as-of date and the required fields, copy and download the report, and reload to find the draft kept. The full suite is the count in the latest CI run of the Workbench repository.
- **The page itself:** axe finds no serious problems in either theme, the page has no sideways scroll at 390 px wide, and it sends no request off the device.
- **Deliberate breaks:** a rule was broken on purpose (stale counted one day early) and put back to show its test fails.
- **Based on a sibling page:** it follows the pattern of the Escalation Router page: plain rules on pasted text, with the reason for each finding shown.

## Limits

The issues are illustrative, and the tool checks the exported text only.

<details><summary>All the limits <span class="count">3</span></summary>

- It reads up to 2,000 issues and a file of 2 MB. Status names are sorted by name, so an unusual workflow may need its statuses renamed in the export.
- It cannot tell whether an owner is the right owner or whether a stale issue is really stuck: it points at what to look at.
- The export stays in the browser on that device. Copy Markdown needs the browser to allow clipboard access, and says so if it does not.

</details>
