# Tests as Diagrams

## The Problem

A list of test steps or test titles is hard to read as a whole, and a picture of it is hard to keep up to date or to use with a screen reader. This tool draws the steps or titles as a flow diagram and gives the same content as Mermaid text and as a written version.

## How It Decides

Paste the steps of one test, one on each line, or a list of test titles with > between the levels, such as Checkout > Card > accepts a visa. The page reads the list as titles when a line has a > with a space on each side, and as steps otherwise. Copy Mermaid, Copy Markdown, Download .svg and Download .md give the results. The first load is an illustrative example.

| Part of the list | How it is drawn |
|---|---|
| A step | A box, joined to the next one in order |
| A line ending in ? | A decision, drawn as a diamond; the next step follows its yes arrow |
| A line starting No: | The other branch of the decision above it, drawn to the right |
| A title with levels | A tree from left to right, with levels of the same name joined as one suite |
| A repeated title | Drawn once and counted in a note |

- **Three outputs for one list:** the picture as plain SVG with no library, the same diagram as Mermaid text, and a written version for anyone who cannot see the picture.
- **Follows the theme:** the picture uses colour variables with light fallbacks, so it matches the page and still looks right as a downloaded .svg.
- **Oddities are said:** a No: line with no question above it is a normal step, and the page says so.
- **What was written, not what is right:** the picture shows the list as written, and cannot tell whether the steps are correct.

## How It Was Checked

<ul class="proof"><li class="k-app i-run"><b>68</b> browser runs for this app</li><li class="k-all i-suite"><b>1386</b> browser runs in the full suite</li><li class="i-browser"><b>2</b> browsers used</li></ul>
<div class="proof-share"><div class="fn-bar" aria-hidden="true"><i class="fz-a" style="flex:68"></i><i class="fz-r" style="flex:1318"></i></div><div class="pf-row"><ul class="fn-key"><li><i class="fz-a" aria-hidden="true"></i><b>68</b> this app<small>5% of the suite</small></li><li><i class="fz-r" aria-hidden="true"></i><b>1318</b> rest of the full suite<small>95%</small></li></ul><p class="pf-total"><b>1386</b> runs in total</p></div></div>

- **The rules:** tested apart from the page, for steps, decisions and titles, word wrapping, escaping, the Mermaid text, the written version and the limits.
- **The picture itself:** the browser reads the SVG back with its own XML parser, so a broken tag or a loose character fails, and no two boxes may overlap. A label with markup, quotes or an ampersand cannot add an element to the picture or break a Mermaid line.
- **The screen:** browser tests in Chromium and Firefox paste steps and titles, read the diagram and its text versions, copy and download the files, and reload to find the draft kept. The full suite is the count in the latest CI run of the Workbench repository.
- **The page itself:** axe finds no serious problems in either theme, the page has no sideways scroll at 390 px wide, and it sends no request off the device.
- **Deliberate breaks:** a rule was broken on purpose and put back to show its test fails.
- **Based on a sibling page:** it follows the pattern of the Test Evidence Pack page: test content in, a file you can hand over out.

## Limits

The steps and titles are illustrative, and the picture shows only what was written.

<details><summary>All the limits <span class="count">3</span></summary>

- It draws up to 60 steps or 200 titles, with up to 6 levels in a title, and labels are cut at 120 characters.
- Text is wrapped by word, so a very long word is broken to fit its box.
- The list stays in the browser on that device. Copy Mermaid and Copy Markdown need the browser to allow clipboard access, and say so if it does not.

</details>
