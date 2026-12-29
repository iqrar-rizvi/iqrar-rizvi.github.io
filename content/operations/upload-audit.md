# Upload Audit

## The Problem

A service company sends its work lines to the books every evening, and a missing or doubled upload goes unseen until the invoices are wrong. The [upload-audit package](https://github.com/rizvihiqrar/qa-automation-platform/tree/main/packages/upload-audit) reads the database afterwards and says "Thursday 22 January has no upload" or "these two lines are the same line".

## How It Decides

The pack is 8 read-only SQL queries: 6 problem checks and 2 usage summaries. A runner writes a table and a CSV file for each, and a dashboard is made from those files as one HTML page with no network. The data is a mock company, Tasklane Field Services: 305 work orders and 584 uploaded lines over 68 working days. The sample dashboard linked above is one real run on it, not a mock-up.

| Check | Finds | Built into the demo |
|---|---|---|
| Upload Gaps | A working day with no upload | 3 days |
| Late Entries | A line entered more than 5 days after the work date | 5 lines |
| Duplicate Lines | The same line twice (same order, part, quantity, amounts, and time) | 4 pairs |
| Cost Drift | A part whose monthly average cost is over 10 percent above its baseline | 2 parts in March |
| Closed Order Charges | A line entered after its order was closed | 4 lines |
| Row Count Mismatch | An upload whose recorded row count is not what arrived | 2 uploads |
| Usage By Day and Usage By Uploader | Not problem checks: they count files, lines, and amounts for the dashboard | Not applicable |

- **It only reads:** the database is opened read-only, and the runner refuses any query file that holds a write word, a second statement, or a missing header. One bad file stops the whole folder, so a half-run pack never looks like a clean one.
- **The reason sits beside the query:** each file starts with a header that says what it finds, why it matters, and what it cannot see. The thresholds (5 days, 10 percent, 5 lines) are written in the SQL, so they can be changed there.
- **Exit codes:** 0 when nothing is found, 1 when problems are found, 2 when the input is bad. The demo exits 1 on purpose, because it finds the built-in problems.
- **The dashboard:** counts for each problem type, a bar for each working day (a hatched stub when nothing arrived), the days with no upload in words, and a table of every flagged row with buttons to show one type at a time. It is one file of about 28 KB, with light and dark themes.

## How It Was Checked

<ul class="proof"><li class="k-app i-flask"><b>507</b> tests, run three times with no failure</li><li class="k-ok i-target"><b>20 of 20</b> built-in problems found, 0 extra</li><li class="k-ok i-shield"><b>0</b> findings on the clean database</li><li class="k-watch i-bolt"><b>43 of 45</b> deliberate breaks failed a test at once</li></ul>
<div class="proof-share"><div class="fn-bar" aria-hidden="true"><i class="fz-g" style="flex:43"></i><i class="fz-w" style="flex:2"></i></div><div class="pf-scale" aria-hidden="true"><span>0</span><span>45 deliberate breaks</span></div><ul class="fn-key"><li><i class="fz-g" aria-hidden="true"></i><b>43</b> failed a test at once<small>96% of the breaks</small></li><li><i class="fz-w" aria-hidden="true"></i><b>2</b> first passed, now caught<small>4%</small></li></ul></div>

- **The built-in problems:** the 20 problems are written down in a list, and a test fails if the generator and the list disagree. One test for each query checks that it finds exactly the built-in problems and nothing on a clean database built from the same seed.
- **The safety rules:** tests try 8 writes on the read-only connection (insert, update, delete, drop table, create table, alter table, create index, and pragma) and each one fails. The database file is byte for byte the same afterwards.
- **The dashboard:** tests check the page text, run its filter script against a small fake page, and check text and background contrast of at least 4.5 in both themes.
- **Deliberate breaks:** 45 bugs were put in one at a time, such as holidays not skipped, a limit moved by one day, a write word removed from the refused list, and the database opened with `readOnly: false`. 43 made tests fail at once. The other 2 first passed: one was covered by a second rule, so a test now fixes the whole list of write words, and one condition in a query was redundant, so it was removed.

## Limits

It does not fix anything, send alerts, or connect to a server: it audits one database file and reports. The checks assume one upload for each working day, so a system with several uploads a day or multi-day jobs would need them adjusted. The dashboard was checked in its HTML text and with a fake page, not in a real browser, and it is a mock company with mock data.

<details><summary>All the limits <span class="count">6</span></summary>

- **Upload Gaps** cannot see a gap before the first upload or after the last one.
- **Late Entries** counts calendar days, not working days.
- **Duplicate Lines** flags two real lines that match to the second, and misses a copy that changed any field.
- **Cost Drift** compares with the catalogue baseline, not with last month, and ignores a part with fewer than 5 lines in a month.
- **Closed Order Charges** does not know about an order that was closed and then reopened.
- **Memory:** a query that returns many thousands of rows is held in memory and written as one CSV.

</details>
