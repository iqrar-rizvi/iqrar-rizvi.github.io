# Duration-Balanced Shards

## The Problem

Splitting a test run into shards by test count looks fair, but one shard can get all the slow tests and the run waits for it. This tool splits the tests by how long each takes, so the shards finish together, and shows the time saved next to the usual split.

## How It Decides

Paste one test on each line as a name and a duration, such as Login works and 12.5s. Durations can be 850ms, 12.5s, 1m 30s or plain seconds. Choose 1 to 20 shards. Copy Markdown and Download .md give the report. The first load is an illustrative example.

| Part of the page | What it shows |
|---|---|
| Balanced split | Longest first: each test, longest to shortest, goes to the shard with the least time so far |
| Usual split | The tests in the order given, cut into runs with the same number of tests |
| Each shard | Its total time and its tests, for both splits |
| The gap | How far the slowest shard is from the fastest, for both splits |
| Time saved | The wall-clock time (the slowest shard) of the usual split less the balanced one, and the whole percent |

- **The same answer every time:** ties are broken by name and by shard number, so the same tests give the same shards whatever their order in the list.
- **The floor is named:** a run can never finish before its longest test, so when that test is longer than an even share the page says it sets the floor.
- **Changes are said out loud:** a shard count above the number of tests, below one or over 20 is changed, and so is a line that is not a duration, which is named and skipped.
- **Pasted, not measured:** the durations are the ones you give it.

## How It Was Checked

<ul class="proof"><li class="k-app i-run"><b>56</b> browser runs for this app</li><li class="k-all i-suite"><b>1386</b> browser runs in the full suite</li><li class="i-browser"><b>2</b> browsers used</li></ul>
<div class="proof-share"><div class="fn-bar" aria-hidden="true"><i class="fz-a" style="flex:56"></i><i class="fz-r" style="flex:1330"></i></div><div class="pf-row"><ul class="fn-key"><li><i class="fz-a" aria-hidden="true"></i><b>56</b> this app<small>4% of the suite</small></li><li><i class="fz-r" aria-hidden="true"></i><b>1330</b> rest of the full suite<small>96%</small></li></ul><p class="pf-total"><b>1386</b> runs in total</p></div></div>

- **The rules:** tested apart from the page, for reading durations, longest first, the usual split, the saving and its rounding, the floor, the limits and the Markdown.
- **200 mock lists:** for each, the balanced split is never under the lower bound and never over 4/3 of it, and both splits add up to the total.
- **The screen:** browser tests in Chromium and Firefox paste tests, change the number of shards, read the two splits, copy and download the report, and reload to find the draft kept. The full suite is the count in the latest CI run of the Workbench repository.
- **The page itself:** axe finds no serious problems in either theme, the page has no sideways scroll at 390 px wide, and it sends no request off the device.
- **Deliberate breaks:** a rule was broken on purpose and put back to show its test fails.
- **Based on a sibling page:** it follows the pattern of the Release Gate page: results in, a plain decision out, with the reason.

## Limits

The tests are illustrative, and the split only knows the durations it is given.

<details><summary>All the limits <span class="count">3</span></summary>

- It reads up to 1,000 tests, with names up to 160 characters, and 20 shards.
- It does not know about tests that cannot run together, or about the time each shard takes to start.
- The tests stay in the browser on that device. Copy Markdown needs the browser to allow clipboard access, and says so if it does not.

</details>
