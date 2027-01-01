# Shadow-Mode Comparator

## The Problem

When a new version of a service runs beside the old one on the same requests, most answers match, and the few that differ are buried. This tool takes what both versions answered and lists only the requests that differ, grouped by the kind of difference, so a person reads ten lines instead of ten thousand.

## How It Decides

Paste or load the results of the old version and the new version, one request on each line as a request id and a result. Requests are matched by id, so the order of the lines does not matter. Copy Markdown and Download .md give the report. The first load is an illustrative example.

| Kind of difference | What it means |
|---|---|
| Changed result | Both answered, with different results; the most common changes are counted |
| Number moved | Both gave a number and it moved by more than the tolerance; the move and its percent are shown |
| Missing from the new version | The old version answered, the new one did not |
| Only in the new version | The new version answered a request the old one never saw |
| Formatting only | The same words, apart from capitals, spaces or punctuation at the ends |

- **Only the differences:** matching requests are counted and left out, with the share that matched at the top.
- **A tolerance you set:** numbers that differ by no more than a percent of the old number count as matching, and the page says how many did.
- **Common changes counted:** if approved became declined 14 times, that is one line with a count, not 14 lines to read.
- **Either order, any size:** the lines can be in any order, and a long group shows the first 100 with the rest counted.

## How It Was Checked

<ul class="proof"><li class="k-app i-run"><b>58</b> browser runs for this app</li><li class="k-all i-suite"><b>1386</b> browser runs in the full suite</li><li class="i-browser"><b>2</b> browsers used</li></ul>
<div class="proof-share"><div class="fn-bar" aria-hidden="true"><i class="fz-a" style="flex:58"></i><i class="fz-r" style="flex:1328"></i></div><div class="pf-row"><ul class="fn-key"><li><i class="fz-a" aria-hidden="true"></i><b>58</b> this app<small>4% of the suite</small></li><li><i class="fz-r" aria-hidden="true"></i><b>1328</b> rest of the full suite<small>96%</small></li></ul><p class="pf-total"><b>1386</b> runs in total</p></div></div>

- **The rules:** tested apart from the page, for the reader, each of the five kinds, the tolerance, other alphabets and symbols, the common changes, long groups, the limits and the Markdown.
- **The screen:** browser tests in Chromium and Firefox paste and load both lists, change the tolerance, copy and download the report, and reload to find the draft kept. The full suite is the count in the latest CI run of the Workbench repository.
- **The page itself:** axe finds no serious problems in either theme, the page has no sideways scroll at 390 px wide, and it sends no request off the device.
- **Deliberate breaks:** a rule was broken on purpose (formatting-only stopped ignoring capitals) and put back to show its test fails.
- **Based on a sibling page:** it follows the pattern of the Repeated Claim Finder page: compare two sets of text and show only what differs.

## Limits

The requests and results are illustrative, and the tool compares what was pasted.

<details><summary>All the limits <span class="count">3</span></summary>

- It reads up to 5,000 requests for each version and a file of 2 MB. A number with a percent sign or a unit is compared as text.
- It does not say which version is right: a difference is a question for a person, not a verdict.
- The lists stay in the browser on that device. Copy Markdown needs the browser to allow clipboard access, and says so if it does not.

</details>
