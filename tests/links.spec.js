import { test, expect } from '@playwright/test';
import { whyUnreachable } from '../scripts/answers.mjs';

// A pretend site that is down for its first `down` milliseconds.
function site(down, failure) {
  let clock = 0;
  return { wait: async (ms) => { clock += ms; }, get: async () => { if (clock < down) return failure(); return { status: 200 }; } };
}

test('the link check outlasts a site that is down for a few seconds', async () => {
  expect(await whyUnreachable('https://example.com/', site(9000, () => ({ status: 503 })))).toBe('');
});

test('the link check says why an address failed', async () => {
  expect(await whyUnreachable('https://example.com/', site(Infinity, () => ({ status: 404 })))).toBe('status 404');
  const reset = () => { throw Object.assign(new TypeError('fetch failed'), { cause: { code: 'ECONNRESET' } }); };
  expect(await whyUnreachable('https://example.com/', site(Infinity, reset))).toBe('ECONNRESET');
});

test('the link check tries GET when a server refuses HEAD, without waiting', async () => {
  const waits = [];
  const get = async (_, { method }) => ({ status: method === 'HEAD' ? 405 : 200 });
  expect(await whyUnreachable('https://example.com/', { get, wait: async (ms) => waits.push(ms) })).toBe('');
  expect(waits).toEqual([]);
});

test('the link check lets a social site block robots, but not lose the page', async () => {
  const answer = (status) => ({ get: async () => ({ status }), wait: async () => {} });
  expect(await whyUnreachable('https://www.linkedin.com/in/someone', answer(999))).toBe('');
  expect(await whyUnreachable('https://www.linkedin.com/in/someone', answer(404))).toBe('status 404');
  expect(await whyUnreachable('https://example.com/', answer(999))).toBe('status 999');
});

test('the link check treats a site that says too many requests as alive', async () => {
  const answer = (status) => ({ get: async () => ({ status }), wait: async () => {} });
  expect(await whyUnreachable('https://example.com/', answer(429))).toBe('');
  expect(await whyUnreachable('https://example.com/', answer(500))).toBe('status 500');
});
