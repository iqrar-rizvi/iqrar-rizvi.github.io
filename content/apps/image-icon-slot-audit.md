# Image and Icon Slot Audit

## The Problem

A page can ship an image with no alt text, an icon the wrong shape, one file used in two places, or a slot nobody uses any more, and nobody notices until a screen reader or a design review finds it. This tool reads a list of slots and your size rules and puts the worst slots first.

## How It Decides

Paste one line for each slot (name, kind, file, size, alt text or label, used) and one line for each kind in your size rules (smallest, largest and shape). Six findings run on every slot, and the worst slot is listed first. Copy Markdown and Download .md give the report. The first load is an illustrative example.

| Finding | What it looks for |
|---|---|
| No label | No alt text on an image or no label on an icon. The alt text decorative is allowed on an image, and is a finding on an icon |
| Size | Smaller than the smallest or bigger than the largest on either side |
| Shape | A width to height ratio more than 2% away from the rule's ratio; the message gives the shape it found |
| Repeated file | The same file in two slots, without regard to capitals; each slot names the others |
| No rule | A kind with no size rule says its size and shape were not checked, instead of passing |
| Unused | A slot marked as not used |

- **Worst first:** a missing label counts most, then a wrong size or shape, then no rule, no file or a repeated file, then not used.
- **Built-in rules:** with none written, an icon is 16x16 to 128x128 and square, and an image is 320x180 to 2400x1600 in any shape.
- **Lines it cannot read are named:** a line with too few cells, or a rule that repeats a kind, is listed and skipped, not guessed.
- **Text only:** nothing is opened, loaded or measured, so the sizes you paste are the sizes it trusts.

## How It Was Checked

<ul class="proof"><li class="k-app i-run"><b>74</b> browser runs for this app</li><li class="k-all i-suite"><b>1386</b> browser runs in the full suite</li><li class="i-browser"><b>2</b> browsers used</li></ul>
<div class="proof-share"><div class="fn-bar" aria-hidden="true"><i class="fz-a" style="flex:74"></i><i class="fz-r" style="flex:1312"></i></div><div class="pf-row"><ul class="fn-key"><li><i class="fz-a" aria-hidden="true"></i><b>74</b> this app<small>5% of the suite</small></li><li><i class="fz-r" aria-hidden="true"></i><b>1312</b> rest of the full suite<small>95%</small></li></ul><p class="pf-total"><b>1386</b> runs in total</p></div></div>

- **The rules:** tested apart from the page, for the slot and rule readers, each of the six findings, the order worst first, the limits and the Markdown.
- **The screen:** browser tests in Chromium and Firefox paste slots and rules, read the findings, copy and download the report, and reload to find the draft kept. The full suite is the count in the latest CI run of the Workbench repository.
- **The page itself:** axe finds no serious problems in either theme, the page has no sideways scroll at 390 px wide, and it sends no request off the device.
- **Deliberate breaks:** a rule was broken on purpose and put back to show its test fails.
- **Based on a sibling page:** it follows the pattern of the Form Template Linter page: paste a list, get plain findings, worst first.

## Limits

The slots are illustrative, and the tool checks the pasted text only.

<details><summary>All the limits <span class="count">3</span></summary>

- It reads up to 300 slots and 20 size rules. A slot with no file name is a finding too.
- Good alt text is something only a person can judge: the tool can tell that a label is missing, not that it is useful.
- The slots stay in the browser on that device. Copy Markdown needs the browser to allow clipboard access, and says so if it does not.

</details>
