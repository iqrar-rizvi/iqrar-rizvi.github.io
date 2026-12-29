# AP Controls

## The Problem

Before an invoice is paid, someone should be able to say that three things agree: what was ordered, what arrived and what the vendor billed. And the vendor should have valid insurance or a waiver. Done by eye, a double invoice or a vendor with lapsed insurance is paid before anyone notices. The [ap-controls package](https://github.com/rizvihiqrar/qa-automation-platform/tree/main/packages/ap-controls) is two read-only checks on plain CSV files: a three-way match of purchase orders, receipts and invoices, and a vendor compliance gate that says who must be held from payment. It is for finance operations, accounts payable and anyone who has to answer "is it safe to pay this?".

## How It Decides

The match lines up purchase order lines, receipts and invoice lines by PO number and line, and sorts every invoice line into matched, partial or exception, with the reason in words and the amounts in cents. The gate reads the vendor list and an as-of date. Run together, they also list the invoice lines that would pay a held vendor. The page opens on a mock company, Harbourline Supply Co., with 16 built-in problems and 4 boundary cases. The sample report linked at the top of this page is one real run on that data: 20 matched, 2 partial and 7 exceptions in 29 lines, 6 of 12 vendors held, and 1 invoice line that would pay a held vendor.

Each invoice line is judged in file order, and every reason that applies is listed. The first two rules stop the check for that line.

| Rule, in order | Result |
|---|---|
| The same vendor, invoice number, PO and line was already listed | Exception: duplicate invoice |
| The PO number or line is blank, or not in the purchase orders | Exception: no PO line |
| The PO line is closed | Exception |
| The invoice vendor is not the PO vendor | Exception |
| The invoice unit is not the PO unit | Exception: unit mismatch |
| The price differs from the PO price by more than the price tolerance | Exception |
| Total invoiced is over ordered plus the quantity tolerance | Exception: quantity over ordered |
| Total received is over ordered plus the quantity tolerance | Exception: received more than ordered |
| Total invoiced is over received plus the quantity tolerance | Exception: invoiced but not received, or invoiced more than received |
| No exception, but received or invoiced is less than ordered, or invoiced is less than received | Partial: nothing is wrong yet |
| None of the above | Matched |

The vendor gate holds a vendor when any one of these applies:

| Vendor rule | Result |
|---|---|
| Already flagged on hold in the vendor list | Held |
| Insurance expired before the as-of date | Held |
| Insurance expires on the as-of date, or within the warning window (30 days by default) | Held |
| Insurance expiry date is blank | Held |
| Insurance expiry is not a real date | Held |
| Waiver status is something other than none, pending, approved, expired or blank | Held |

- **Tolerances:** both default to 0 and are set in a small JSON file. Exactly at the tolerance is a match, and one cent or one unit over is an exception.
- **Waivers:** an approved waiver covers insurance that is expired or expiring. A pending, expired or missing waiver does not, and nothing covers a blank or unreadable date, because missing data cannot be waived.
- **Combined check:** every invoice line whose vendor is held is flagged, matched or not, and so is a vendor that is not on the list at all.
- **Whole cents:** money is whole cents and quantities are whole units, so there is no rounding error. A price with a third decimal, a sign or a currency symbol is refused.
- **It only reads:** it never changes an input file and writes nothing unless you give it an output folder. Spreadsheet formulas in names are defused in the CSV files it writes.
- **Exit codes:** 0 when clean, 1 when exceptions or holds are found, 2 when the input is bad. An empty file, a missing column or a bad number stops the run, so a half-read file never looks like a clean one. The demo exits 1 on purpose, because it finds the built-in problems.
- **The as-of date is required:** today's date would make the same files give different answers on different days.

## How It Was Checked

<ul class="proof"><li class="k-app i-flask"><b>577</b> tests, run three times with no failure</li><li class="k-ok i-target"><b>16 of 16</b> built-in problems found, 0 extra</li><li class="k-ok i-shield"><b>4 of 4</b> boundary cases kept clean</li><li class="k-ok i-bolt"><b>50 of 50</b> deliberate breaks failed a test at once</li></ul>

- **The built-in problems:** the 16 problems are written down in a list, and a test fails if the generator and the list disagree. Another test checks that the checks find exactly the built-in problems and nothing else, for the default seed and 4 others.
- **The boundary cases:** 4 cases must stay clean: a price exactly 2 cents over with a 2 cent tolerance, one more unit invoiced with a tolerance of 1, insurance expiring in 31 days (one day outside the window), and expired insurance covered by an approved waiver.
- **Deliberate breaks:** 50 bugs were put in one at a time, such as a limit counted as over when it was exactly at the limit, a blank date not held, formulas not defused and the as-of date not checked. All 50 made tests fail at once. The first pass found 3 that did not at first, and a test was added or enlarged for each.
- **Reading files:** tests cover a byte order mark, CRLF line ends, quoted commas, blank lines, columns in any order, and a refused file names its row and column.

## Limits

It does not pay, hold or release anything, and it sends no alerts: it reads files and reports. It takes whole-unit quantities and one currency, with no tax, freight, discount or credit-note lines. Invoices are judged in file order, so the same lines in another order can change which of several invoices is the partial one. The sample report is a saved copy of one run, on a mock company with mock data.

<details><summary>All the limits</summary>

- Only whole-unit quantities. A part sold by the metre in tenths would need a different quantity type.
- The price tolerance is an amount in cents, not a percent.
- A negative price is refused, so there are no credit notes.
- A duplicate is the same vendor, invoice number, PO and line. The same invoice number sent again with a new PO line is not caught.
- The gate reads the insurance date as given and cannot tell whether a certificate is genuine.
- The vendor on an invoice is compared with the PO vendor and the vendor list by id only, not by name.
- It reads whole files into memory, which is fine for a nightly extract and not for millions of lines.
- It does not copy any real system's tables, field names, reports or messages: the file layouts are illustrative, made for this package.
- All names, parts and amounts are illustrative.

</details>
