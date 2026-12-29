# Support Knowledge Base Starter

## The Problem

A support person with a customer waiting has the words on the customer's screen, not the name of an article. A help centre that cannot be searched by those words, or whose articles quietly go stale, sends people back to asking a colleague. The [support knowledge base starter](https://github.com/rizvihiqrar/success-enablement-playbook/tree/main/playbook/knowledge-base) in the playbook repository is a small help centre for the mock product Tasklane: an article template, 8 example articles, an error-to-fix lookup of 15 rows, a search page that works offline, and a check that fails when an article is incomplete or out of date. It is for support leads and enablement owners who need a first help centre they can trust.

## How It Decides

Each article has a title, product area, last reviewed date and owner, then five sections: Symptom, Cause, Fix, If That Does Not Work and Related Articles. The lookup file maps the text or code on a customer's screen, such as E-1002, to one article. The sample report linked at the top of this page is the checked-in search page itself: type a word or an error code and it lists the matching articles. Its article links open the Markdown source on GitHub in a new tab, because the articles are not copied to this site. The knowledge base check (`npm run kb`) reads the folder and finds 9 kinds of mistake:

| Check | Finds | Built-in mistake |
|---|---|---|
| Missing section | An article without a required section, or with an empty one | An article with no Cause |
| Missing field | An article without a title, product area, last reviewed date or owner | An article with no owner |
| Stale review | A last reviewed date more than 90 days before the check date | An article reviewed long ago |
| Future date | A last reviewed date after the check date | An article reviewed in the future |
| Broken link | A link or an image to a file that is not there | A link that goes nowhere |
| Missing article | A link to a Markdown article that does not exist | A related article that is not written |
| Image with no alt text | An image with no description | A screenshot with no alt text |
| Lookup names no article | A lookup row that points to an article that is not there | A row for an article that was removed |
| Not in the lookup | An article that no lookup row points to | An article nobody can find by its error |

- **The date is given, never guessed:** the check needs an as-of date, such as `2026-12-28`, or the word `today`. The clock is read only when you write `today`, which is what the playbook's own check does, so a review that is more than 90 days old fails the build. The tests use fixed dates.
- **The search page cannot drift:** the playbook's check rebuilds the page from the articles and fails if the checked-in page is not what the articles would build.
- **Exit codes:** 0 when clean, 1 when it finds problems, 2 when its input is bad.
- **Read only:** it reads the folder and writes nothing.

Read the starter on GitHub: [article template](https://github.com/rizvihiqrar/success-enablement-playbook/blob/main/playbook/knowledge-base/article-template.md) · [error lookup](https://github.com/rizvihiqrar/success-enablement-playbook/blob/main/playbook/knowledge-base/error-lookup.csv) · [first article](https://github.com/rizvihiqrar/success-enablement-playbook/blob/main/playbook/knowledge-base/kb-101-cannot-sign-in.md) · [the check](https://github.com/rizvihiqrar/success-enablement-playbook/blob/main/scripts/kb-check.js) · [built-in mistakes](https://github.com/rizvihiqrar/success-enablement-playbook/tree/main/tests/fixtures/kb-bad)

## How It Was Checked

<ul class="proof"><li class="k-app i-flask"><b>60</b> new tests for the knowledge base</li><li class="k-all i-suite"><b>159</b> tests in the playbook, all passing</li><li class="k-ok i-target"><b>9 of 9</b> built-in mistakes found, none extra</li><li class="k-ok i-list"><b>8</b> articles and <b>15</b> lookup rows, 0 problems</li></ul>

- **The built-in mistakes:** a folder of mock articles holds 9 built-in mistakes, one of each kind above, with an answer list. A test checks that the check finds exactly those and nothing else, and that the one good article beside them is left alone.
- **The real articles:** the 8 example articles and the lookup pass the check with 0 problems, and every article is in at least one lookup row.
- **The search page:** tests check that it is built from the articles and the lookup, that a lookup row for a missing article is left out with a warning, and that nothing from an article can run as script.
- **The link reader:** it finds links written as `[text](file.md)` and images written as `![alt](file.svg)` on one line, and it ignores links inside code.

## Limits

It is a starter, not a help centre platform. The check finds missing parts, broken links and old dates, not a wrong or unclear answer: a person still reads each article. The search is a plain word match in one page, with no ranking by how often an article is opened. The articles, product and error codes are mock, and the search page here is a saved copy with only its article links changed.

<details><summary>All the limits</summary>

- The link reader does not follow a link with a space or a bracket in its target, an image inside a link, or a link split over two lines.
- Web and mail links are not followed.
- Only files named `kb-*.md` are articles, so the template and any README in the folder are left alone.
- The 90 days can be changed with an option, and the check can be pointed at another folder.
- The search page needs JavaScript. Without it, the page says so and points to the Markdown files.

</details>
