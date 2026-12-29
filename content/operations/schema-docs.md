# Schema Docs

## The Problem

A data dictionary is only useful while it is true, and most go stale the week after someone adds a column. Then support, training, finance operations and new developers ask the same question again: what is in this table, and what does that column mean? The [schema-docs package](https://github.com/rizvihiqrar/qa-automation-platform/tree/main/packages/schema-docs) writes the dictionary from the database itself, so the structure is never typed by hand, and fails a check when the checked-in copy no longer matches. People write only the part a database cannot know: what each table and column is for.

## How It Decides

It opens the database read-only and writes one Markdown file and one self-contained page: every table and column with its type, keys, indexes and relationships, a few sample rows, and a one-line description for each table and column. The sample report linked at the top of this page is that page for a mock bike repair shop, Spokeline Cycle Works: 12 tables and 1 view, 55 columns and 11 foreign keys. The sample database is mock, and its sample rows are mock too. Columns on the mask list show `***` in place of their values, and so does a masked column that is empty, so the dictionary does not hint at who has no email. A lint reads the schema and the descriptions with 7 rules, and the demo has 11 built-in lint problems:

| Rule | Finds | In the demo |
|---|---|---|
| No primary key | A table whose rows cannot be told apart | 1 |
| Foreign key without an index | A foreign key with no index that starts with its columns | 1 |
| Foreign key to a missing table | A foreign key to a table that is not there | 1 |
| Undocumented table | A table or view with no description | 1 |
| Undocumented column | A column with no description, shown as Needs A Description | 4 |
| Unmasked sensitive column | A column named like a phone, email or birth date that is not on the mask list | 2 |
| Stale description | A description of a table or column that no longer exists | 1 |

- **The docs-up-to-date check:** it regenerates the dictionary in memory and compares it with the checked-in copy byte for byte. It forgives only the line ending, and it names each difference: a renamed column, an added table, a removed index, a changed type, a description that is now missing. In the demo, the stale copy has 5 differences.
- **Seven look-alikes stay clean:** a foreign key covered by the first column of a composite primary key, a two-column key covered by a two-column index, a key to its own table, a composite key, a view with no primary key, a masked email column and a table without a row id are not reported.
- **Same layout every time:** no dates and no row counts, so the file only changes when the structure or a description changes.
- **Exit codes:** 0 when clean, 1 when lint finds something or the dictionary is out of date, 2 when the input is bad. The demo exits 1 on purpose, because it finds the built-in problems.

## How It Was Checked

<ul class="proof"><li class="k-app i-flask"><b>716</b> tests, run three times with no failure</li><li class="k-ok i-target"><b>16 of 16</b> built-in problems found, none extra</li><li class="k-ok i-list"><b>7 of 7</b> lint rules fire in the demo</li><li class="k-watch i-bolt"><b>58</b> deliberate breaks, 55 caught at once</li></ul>
<div class="proof-share"><div class="fn-bar" aria-hidden="true"><i class="fz-g" style="flex:55"></i><i class="fz-w" style="flex:3"></i></div><div class="pf-scale" aria-hidden="true"><span>0</span><span>58 deliberate breaks</span></div><ul class="fn-key"><li><i class="fz-g" aria-hidden="true"></i><b>55</b> failed a test at once<small>95% of the breaks</small></li><li><i class="fz-w" aria-hidden="true"></i><b>3</b> first passed, now caught<small>5%</small></li></ul></div>

- **The built-in problems:** 11 lint problems and 5 stale differences are listed in a file with the key the tool prints, and a test fails if the checks find anything else or miss one. There is one more test for each rule and each kind of difference.
- **Read only, shown by tests:** an insert, update, delete, drop, create, alter, pragma and vacuum all fail on the database handle, and the file is byte for byte the same afterwards. It queries only the built-in catalogue and never runs SQL that a user wrote.
- **Masking:** masked values are replaced as each row is read, so the real value is never held in a report and cannot reach a file, the JSON or an error.
- **Deliberate breaks:** 58 fixed bugs were put back one at a time. 55 made tests fail at once, and 3 needed a better test or a different bug, which were added. All 58 are now caught.
- **The page:** it has no script and no web address, a policy that blocks any script or request, light and dark themes, and 44 pixel targets. Every value from the database is escaped, so a table with markup in its name shows as text.

## Limits

It reads SQLite only, the main schema only, and it never changes the database. The check cannot tell a rename from a remove plus an add, except for a column whose other cells are all equal. Masking is the mask list only: the lint's list of sensitive words is short and English, so it is a prompt to look, not a privacy guarantee. It does not guess descriptions, count rows or run in a browser, and the page has no search. The sample report is a saved copy of one run on a mock bike shop, with mock data.

<details><summary>All the limits</summary>

- Attached databases and temporary tables are not read.
- Descriptions are matched the way SQLite matches names, so `Customers` describes `customers`, and a renamed table needs its description renamed.
- A text sample is cut at 40 characters by default and says so. It is cut by characters, not by display width.
- The settings file holds the mask list, the number of sample rows (0 to 50) and the cut length, and it refuses an unknown setting.
- All names and numbers are illustrative.

</details>
