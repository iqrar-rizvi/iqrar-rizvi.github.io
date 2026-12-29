# Your First Safe Import

A practice lesson for the first time you load a file of many rows into a system: seven small steps, three practice files with built-in mistakes, an answer key and a quiz.

| At a Glance | |
|---|---|
| Audience | Someone who has never loaded a file of many rows into a system, such as a list of stock, tasks or customers |
| What it teaches | Seven steps, always in the same order: back up, check the file, dry run, count before, real run, count after, and what to do when it goes wrong |
| Practice | Three files from a mock shop, Harbourlight Supplies, with 7 built-in mistakes (built-in means put in on purpose, so you can find them) |
| Checks yourself | An answer key with the row and the fix for each mistake, and a quiz of 10 questions |
| Optional tool | The import-checks package from the platform repository, which reads the file and writes nothing. Without it, check the file by eye against the column list |
| Where it sits | A practice lesson, linked from the [customer migration playbook](/enablement/playbook/onboarding/customer-migration-playbook/). It is not one of the 8 guides |

## The Problem

A bulk import is fast, and one bad row can load half a batch or charge the wrong order. A new hire is usually told to be careful and then left alone with the file. This lesson turns "be careful" into seven steps, and lets the learner find real mistakes in a safe place first.

## How It Works

The lesson is a guide with practice files, kept in the playbook repository as Markdown.

| Step | What you do |
|---|---|
| 1. Back Up | Export what is there now and keep the file you are about to load untouched. No backup, no import |
| 2. Check The File Against The Column List | Compare the file with the rule book, one column at a time: names, order, empty values, dates, numbers and repeated ids |
| 3. Dry Run On A Few Rows | Load 3 good rows first and check them by eye |
| 4. Count Before | Write down the rows in the system, the rows in the file and the number you expect after |
| 5. Real Run | Load the whole file and read every message |
| 6. Count After | Compare with the number you wrote down, and open the first, the last and one from the middle |
| 7. When It Goes Wrong | Stop, write down what you saw, do not run the file again, and call the person you wrote down in step 1 |

The practice has you run three files through steps 2 and 4, write down each mistake, and compare with the answer key. Then you fix one file in a copy, check that it says 0 problems, and compare it with the clean copy.

**[Read the lesson on GitHub](https://github.com/rizvihiqrar/success-enablement-playbook/blob/main/playbook/onboarding/safe-import/first-safe-import.md)** · [Column list](https://github.com/rizvihiqrar/success-enablement-playbook/blob/main/playbook/onboarding/safe-import/column-list.md) · [Practice files](https://github.com/rizvihiqrar/success-enablement-playbook/tree/main/playbook/onboarding/safe-import/practice-files) · [Answer key](https://github.com/rizvihiqrar/success-enablement-playbook/blob/main/playbook/onboarding/safe-import/answer-key.md) · [Quiz](https://github.com/rizvihiqrar/success-enablement-playbook/blob/main/playbook/onboarding/safe-import/quiz.md)

## How It Was Checked

<ul class="proof"><li class="k-app i-flask"><b>12</b> new tests for the lesson</li><li class="k-all i-suite"><b>99</b> tests in the playbook, all passing</li><li class="i-target"><b>7</b> built-in mistakes, each with its row and fix</li></ul>

- **The practice files:** a test reads each file the way the import-checks tool does and checks that the rules find exactly the built-in mistakes and nothing else. Another checks that every mistake in the answer key is really in the file at the row it names.
- **The clean copies:** each clean copy passes the rules, has the same number of lines as its practice file, and uses the same receipt ids.
- **The lesson itself:** tests check that the steps come in order, that the check command is given and says the tool writes nothing, that the quiz has an answer for each question, and that the lesson says built-in, never another word.
- **A real run:** the import-checks tool flags 2 problems in each of the first two files (rows 4 and 6 in the first, rows 3 and 5 in the second) and refuses the third file until its header is fixed. With the header fixed, it lists every column of the two empty lines at rows 5 and 6 (10 problems). That matches the 7 built-in mistakes in the answer key, and each clean copy gives 0 problems.
- **The omitted-step check:** the playbook script that looks for steps a guide leaves out finds every step of a first import covered.

## Limits

The practice company, files and numbers are illustrative. It teaches a one-file import into one system. It does not cover a system that has its own import screen, with its own warnings.

<details><summary>All the limits</summary>

- The optional file checker needs Node 24 or newer and the platform repository's import-checks package.
- The lesson is one practice lesson, so it has no owner table row of its own on the playbook page. Its front matter names the owner, the review date and the product version, as the guides do.
- The column list covers one file layout, a stock receipts upload with five columns.

</details>
