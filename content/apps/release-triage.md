# Release Triage

## The Problem

After a release, the people who write the notes, update the guides and brief support often start from a blank page. It is easy to forget one piece, such as the support macro, or to write one nobody needed. The [Release-to-Knowledge-Base Workflow](/enablement/release-to-kb/) opens a review issue for the guides, but it does not say which other writing a release needs.

## Who It Is For

An enablement owner or support lead who has just heard about a release and needs to decide what to write, and for whom, before anyone starts.

## How It Decides

Paste a short release summary and tick who is affected: Customers, Support, Internal operations. The checklist on the right updates as you type, and the page opens on a worked example, with Try Another Example and Clear in the bar at the top. One Copy Markdown button copies the whole checklist. A second button, Copy Gemini Prompt, copies a ready-made request that you can paste into Gemini to draft the pieces yourself; the app never calls Gemini or any other service.

- **Release note:** needed when customers are affected.
- **KB article update:** needed when customers or support are affected.
- **Support macro:** needed when support is affected.
- **Training note:** needed when support or operations are affected.
- **The kind of change:** read from the summary's words, first match wins: removal, then fix, then new feature, then a plain change. Each piece gets a "Do:" line that fits.
- **A piece that is not needed:** it is listed with the reason, so a skipped piece is a decision and not an oversight.

An empty summary, or no one picked, gives no checklist and says so.

## How It Was Checked

- The rules sit in one small module with no page code. Tests check each combination of who is affected against the pieces it needs, that a removal is never read as a fix, and that an empty summary or no one picked gives no checklist.
- Browser tests open the page on its example, untick boxes and watch the checklist change, clear it, cycle through the examples, copy the Markdown and reload to find the draft still there, in Chromium and Firefox.
- Accessibility checks (axe) find no serious problems in Light or Dark. The page has no sideways scroll at 390px wide and sends no request off the page.
- **A deliberate break:** making the support macro depend on customers instead of support made two tests fail, and putting it back made them pass again.

## Limits

- It follows simple rules and plain words. It does not read a release the way a person would, and it never writes the notes for you.
- The examples are invented, and so is the product in them.
- The draft is kept in the browser on that device only, and nothing is sent anywhere. The copy button needs the browser to allow clipboard access, and says so if it does not.
