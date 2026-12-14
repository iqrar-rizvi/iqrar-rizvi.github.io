# Release-to-KB Issue Previewer

## The Problem

The [Release-to-Knowledge-Base Workflow](/enablement/release-to-kb/) opens a review issue from three answers in a pull request. It is hard to see what an author's answers will turn into until a pull request is actually merged, and hard to show what happens when an answer is left out.

## Who It Is For

An author deciding what to write in a pull request, and an enablement owner who wants to see what the workflow will hand them.

## How It Decides

Type the pull request title and number and the three answers. The preview updates as you type, in the same layout as the example issue on the workflow page. A Markdown tab shows the same issue as text, and Load a Sample, in the bar at the top, loads the saved-filters example from the workflow page. Copy Markdown, in the header of the output, copies the issue. If a pull request needs no customer message, ticking "No customer change needed" fills that section with the sentence "No customer change needed.", so it is not flagged as missing, and the checklist drops the line about telling the customer team.

- **Title:** "Enablement review: " plus the pull request title and its number.
- **Three sections:** What Changed, Why It Matters and What To Tell Customers, each trimmed of extra spaces.
- **A skipped section:** it is not guessed. The issue shows "Missing in the pull request. Ask the author." and the status line names the section.
- **The checklist:** always the same five items: release note, changelog entry, affected guides, review date and version, and telling the customer team.
- **The number:** only digits are kept, so "#14x" becomes 14.

The Copy button copies the whole issue as text.

## How It Was Checked

- The rules sit in one small module with no page code. A test fills in the example from the workflow page and checks the title, each section and the checklist.
- Tests leave each section empty in turn and check that the missing line appears and the status names the right section, and that a blank form lists all three.
- Browser tests fill in the example, empty a field, switch to Markdown, copy, reload and find the draft still there, and clear the form (focus returns to the first field), in Chromium and Firefox.
- Accessibility checks (axe) find no serious problems in Light or Dark. The page has no sideways scroll at 390px wide and sends no request off the page.
- **A deliberate break:** removing the trimming made the test with spaces-only answers fail, and putting it back made it pass again.

## Limits

- It mirrors the example issue on the workflow page. It does not run the real workflow, and the real script may differ in small ways.
- The pull request, the company and the product in the example are invented.
- The draft is kept in the browser on that device only, and nothing is sent anywhere. The copy button needs the browser to allow clipboard access, and says so if it does not.
