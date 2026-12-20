// Course pages: the worked example plays as a lesson, and prompt and command boxes get a Copy button.
// The words come from the course README, so there is one copy of them.
import { esc } from './pages.mjs';
import { tsLine, bashLine } from './highlight.mjs';

export const LESSONS = {
  '/training/qa-automation-onboarding/': { tab: 'login.spec.ts' },
  '/training/git-workflow-guide/': { tab: 'terminal' },
  '/training/jira-workflow-guide/': { tab: 'HBL-11' },
};

const STEP = 0.55;

// The prompt box and the block between the site:run comments, as written in the README.
export function exampleFrom(md, url) {
  const prompt = md.match(/```prompt\n([\s\S]*?)\n```/);
  const run = md.match(/<!-- site:run \w+ -->\s*```(\w*)\n([\s\S]*?)\n```\s*<!-- \/site:run -->/);
  if (!prompt || !run) throw new Error(`${url}: a lesson needs a prompt block and a site:run block`);
  return { prompt: prompt[1], lang: run[1], lines: run[2].split('\n'), block: run[0] };
}

const kind = (line) => (/^(\/\/ )?\$ /.test(line) ? ' cmd' : /^Next:/.test(line) ? ' done' : '');

// The colours follow the language of the example: code lines for ts, command lines for bash.
const colour = (lang, l) => (lang === 'ts' ? tsLine(l) : lang === 'bash' && /^\$ /.test(l) ? bashLine(l) : esc(l));

function figure(url, { prompt, lang, lines }) {
  const { tab } = LESSONS[url];
  const answer = lines.map((l, i) => `<span class="l${kind(l)}" style="--t:${(0.9 + i * STEP).toFixed(2)}s">${colour(lang, l)}</span>`).join('');
  return `<figure class="lesson"><div class="lesson-bar"><span class="lesson-tab">${esc(tab)}</span><span>Example</span></div><div class="lesson-body" tabindex="0" role="region" aria-label="Worked example: the prompt and its answer"><p class="lesson-ask l" style="--t:0s"><b>Prompt</b><button type="button" class="tool copy" hidden>Copy</button><span class="ask-text">${esc(prompt)}</span></p><pre><code>${answer}</code></pre></div><div class="lesson-controls" hidden><button type="button" class="tool lesson-play">Pause</button><button type="button" class="tool lesson-again">Start over</button></div></figure>`;
}

const LABELS = { prompt: 'Prompt', bash: 'Terminal' };

function copyBoxes(html) {
  return html.replace(/<pre tabindex="0"><code class="language-(prompt|bash)">[\s\S]*?<\/code><\/pre>/g, (pre, lang) => `<div class="copybox"><div class="copybar"><span>${LABELS[lang]}</span><button type="button" class="tool copy" hidden>Copy</button></div>${pre}</div>`);
}

const MARK = '<p>LESSON-HERE</p>';

// Before rendering: leave a mark where the code block was.
export function markLesson(md, url) {
  return LESSONS[url] ? md.replace(exampleFrom(md, url).block, () => MARK) : md;
}

// After rendering: the README's own prompt box goes (the example shows the same prompt, with its own Copy button),
// then the other boxes are wrapped, so the lesson's own code is not.
const OWN_PROMPT = /<pre tabindex="0"><code class="language-prompt">[\s\S]*?<\/code><\/pre>\s*/;
export function withLesson(html, md, url) {
  if (!LESSONS[url]) return html;
  if (!html.includes(MARK)) throw new Error(`${url}: the lesson mark was lost`);
  if (!OWN_PROMPT.test(html)) throw new Error(`${url}: the README prompt box was not found`);
  // The README says "above" because on GitHub the prompt box is above; here the prompt is in the example.
  return copyBoxes(html.replace(OWN_PROMPT, "")).replace(MARK, () => figure(url, exampleFrom(md, url))).replace(/the prompt above/g, "the prompt");
}
