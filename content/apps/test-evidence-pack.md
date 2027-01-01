# Test Evidence Pack

## The Problem

After a test run, someone is asked for the proof: which tests ran, which failed, and a picture of each. Gathering that by hand takes an afternoon. This tool turns the results and the screenshots into one PDF, with a summary page and a page for each test.

## How It Decides

Paste or load the results and add the screenshots. The format is chosen by the first character: Playwright JSON, JUnit XML, or plain lines written as Status, Test name and proof. The PDF is built in the browser, and nothing is uploaded. The first load is an illustrative example.

| Part of the results | What the pack does with it |
|---|---|
| A test's status | Shows it as a word as well as a colour: Passed, Failed, Flaky or Skipped |
| A failure | Uses the last error as the proof; a flaky test shows its retries and first error |
| A screenshot | Goes to the test whose name its file name contains. An exact match wins, and each file is used once |
| A screenshot that matches nothing | Is named in a note and left out |
| An unknown status in a Playwright report | Refuses the file instead of guessing |

- **One summary page for every 36 tests,** then a page for each test with its name, status tag, proof and picture.
- **The same results give the same file,** because the PDF holds no date or random number.
- **Copy Markdown:** gives the same summary as text for a ticket or a chat.

## How It Was Checked

<ul class="proof"><li class="k-app i-run"><b>60</b> browser runs for this app</li><li class="k-all i-suite"><b>1386</b> browser runs in the full suite</li><li class="i-browser"><b>2</b> browsers used</li></ul>
<div class="proof-share"><div class="fn-bar" aria-hidden="true"><i class="fz-a" style="flex:60"></i><i class="fz-r" style="flex:1326"></i></div><div class="pf-row"><ul class="fn-key"><li><i class="fz-a" aria-hidden="true"></i><b>60</b> this app<small>4% of the suite</small></li><li><i class="fz-r" aria-hidden="true"></i><b>1326</b> rest of the full suite<small>96%</small></li></ul><p class="pf-total"><b>1386</b> runs in total</p></div></div>

- **The rules:** tested apart from the page, for each of the three formats, nested suites, colour codes removed from errors, screenshot matching, and the limits.
- **The PDF itself:** it is written by a small writer with no library, so the tests read the file back and check the cross-reference table byte by byte, the page count against the page tree, and the text on each page. The full suite is the count in the latest CI run of the Workbench repository.
- **The screen:** browser tests in Chromium and Firefox load results, add screenshots, download the PDF and reload to find the draft kept.
- **Deliberate breaks:** a wrong cross-reference offset, unescaped brackets, a different screenshot match order, and a wrong status mapping each made tests fail, and putting them back made them pass again.

## Limits

The results are illustrative, and the pack shows only what it is given.

<details><summary>All the limits <span class="count">3</span></summary>

- It takes up to 200 tests, 5 MB of results and 60 screenshots, and it says so on the page when a limit is reached.
- Text outside the Latin-1 letters becomes a question mark, because the PDF uses the four built-in fonts.
- The results stay in the browser on that device. A very large set may be too big to remember after a reload, and the page says so.

</details>
