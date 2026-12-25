// Vercel Web Analytics loader (src/lib/analytics.js): loads only over http(s), once, and sends the page path only.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const FILE = path.join(__dirname, '..', 'src', 'lib', 'analytics.js');
const SRC = fs.readFileSync(FILE, 'utf8');

function run(protocol, alreadyLoaded) {
  const added = [];
  const window = {};
  const document = {
    querySelector: () => (alreadyLoaded ? {} : null),
    createElement: () => ({}),
    head: { appendChild: (el) => added.push(el) },
  };
  vm.runInNewContext(SRC, { window, document, location: { protocol }, URL }, { filename: FILE });
  return { window, added };
}

test('analytics loader adds the Vercel script once over https', () => {
  const { window, added } = run('https:', false);
  assert.equal(added.length, 1);
  assert.equal(added[0].src, '/_vercel/insights/script.js');
  assert.equal(added[0].defer, true);
  assert.equal(typeof window.va, 'function');
  assert.equal(window.vaq.length, 1);
});

test('analytics loader does nothing on file: pages or when the script is already there', () => {
  assert.equal(run('file:', false).added.length, 0);
  assert.equal(run('file:', false).window.va, undefined);
  assert.equal(run('https:', true).added.length, 0);
});

test('analytics beforeSend keeps only the page path', () => {
  const { window } = run('https:', false);
  const beforeSend = window.vaq[0][1];
  assert.equal(window.vaq[0][0], 'beforeSend');
  const out = beforeSend({ url: 'https://example.test/exercise.html?grade=3#workout=abc' });
  assert.equal(out.url, 'https://example.test/exercise.html');
  assert.deepEqual(beforeSend({ url: 'not a url' }), { url: 'not a url' });
});
