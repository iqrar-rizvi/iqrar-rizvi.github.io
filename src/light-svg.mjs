// The hero pictures are drawn dark. This writes a light copy of each one at build time from the same source, so the
// two can never drift apart: surfaces and lines get light equivalents, text gets darker shades with enough contrast
// on white, and the accent fills (green, amber, slate, coral) stay as they are.
const SURFACE = {
  '#0e1013': '#ffffff', '#15181d': '#f6f7f9', '#1b1f26': '#eceff3', '#1f242b': '#e3e7ec',
  '#2a2f37': '#d5dae1', '#3a414c': '#bcc3cd', '#4b5563': '#9aa3af', '#8a93a0': '#6b7480', '#9aa3af': '#6b7480',
  '#10261d': '#dcf3e8', '#13231a': '#e0f4e8', '#10291c': '#dcf3e8', '#241d3a': '#ece8fb', '#2a2110': '#fbefd2', '#27171a': '#fbe4e6',
  '#f4f6f8': '#ffffff',
};
const TEXT = {
  '#e6e9ee': '#111418', '#d1d6dd': '#2b323b', '#c5ccd6': '#3a424d', '#c4cad3': '#3a424d', '#aab2bd': '#535a66', '#9aa3af': '#5b6470', '#8a93a0': '#5b6470',
  '#10b981': '#047857', '#34d399': '#047857', '#5fd1a8': '#047857', '#2fbf8a': '#047857', '#86efac': '#166534', '#22c55e': '#15803d', '#16a34a': '#15803d',
  '#f59e0b': '#b45309', '#fbbf24': '#b45309', '#d97706': '#b45309', '#d9a441': '#92600a', '#f87171': '#b91c1c',
  '#d97757': '#b4532f', '#94a3b8': '#475569', '#cbd5e1': '#334155', '#c4b5fd': '#6d28d9', '#8b5cf6': '#6d28d9', '#3b82f6': '#1d4ed8',
};
const COLOUR_ATTRS = /\b(fill|stroke|stop-color|flood-color)="(#[0-9a-fA-F]{6})"/g;
export function lightSvg(svg) {
  const out = svg.replace(/<(\/?)([a-zA-Z]+)([^>]*)>/g, (tag, close, name, attrs) => {
    if (close || !attrs) return tag;
    const table = name === 'text' || name === 'tspan' ? TEXT : SURFACE;
    // On text, only `fill` is a text colour; everywhere else a colour not in the table is an accent and stays.
    const mapped = attrs.replace(COLOUR_ATTRS, (m, attr, hex) => `${attr}="${table[hex.toLowerCase()] ?? hex}"`);
    return `<${name}${mapped}>`;
  });
  return out.replace('flood-opacity="0.45"', 'flood-opacity="0.12"');
}
