// The sw.js header states the rule: "CACHE is the version. Activate deletes
// every other cache, so bumping it drops a bad copy at once." While the name
// stays, an existing user keeps the files their cache already holds — so if
// the precache list changes, or any file on it changes, under an unchanged
// CACHE name, the change never reaches them. (That is exactly what happened
// with the grade-4 pilot units: units-grade4.js shipped under v122.)
//
// This test locks the rule. HISTORY pins, for each CACHE name, the hash of
// the precache manifest (the ASSETS list plus the bytes of every file on
// it) as it stood when that name was introduced. When the manifest moves,
// the test fails until CACHE is bumped AND a new history line is added.
// Never edit an existing history line — a name must mean one manifest.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const ROOT = path.join(__dirname, '..');

const HISTORY = Object.freeze({
  'melodymath-offline-v122': 'c20d4a985d400a6f5fa04322937f6e9849d510375d845abd6cedc13205c70ce8',
  'melodymath-offline-v123': '42399ea8c41d84ef6128f70436ff7aeb5d343058aca9b4b8405cf366827d3d17',
  'melodymath-offline-v124': '167299434cb946a4d04dc73404bf605a2d17117e802268171b36ce0db550a574',
  'melodymath-offline-v125': '8eb981445c4303b500e3ae95879540f6e03c8553a43e253312f123391286cb53',
  'melodymath-offline-v126': 'd8a5d10a588d83e0195f929e4f5eca70dd1dd84fa777fb754a25dc16f7f1bed9',
  'melodymath-offline-v127': '93c6475c1904feaf974bafeb869b5054eaf4ec888b8318a9eeba6d50617f1d26',
  'melodymath-offline-v128': '27cdf39b0ed2b8202800b9b6451f17304ff334931b9874a8ab12c04bf00f0abe',
  'melodymath-offline-v129': '55fb031b6484f1060ce77f3d6a58e974da7230614e7c133ead2b13624e431d9e',
  'melodymath-offline-v130': '6493c704d9bdca52f56e05b322130ab42da9d5c311d3bd4caf04e5566127af32',
  'melodymath-offline-v131': 'f69e0268b7b77b84278986ac79ab546649375e5ab5c55466abd5958a157f87cf',
  'melodymath-offline-v132': 'e5a2e64de9345a180a8cb251feadaeb6bc321f1f1ebd1f761c9e4fa65578d29d',
  'melodymath-offline-v133': '1536b71336811b11b160f9899f65ba22f4288f85c12d6288abf7c8c67b2dec2f',
  'melodymath-offline-v134': '0f165aff0e0fe0f79c542d078a4d8ac4a761fa727709f17d2ebd411a6f648ff0'
});

function currentManifest() {
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  const cache = (sw.match(/const CACHE = '([^']+)'/) || [])[1];
  const block = sw.slice(sw.indexOf('const ASSETS = ['), sw.indexOf('];', sw.indexOf('const ASSETS = [')));
  const urls = [...block.matchAll(/'(\.\/[^']*)'/g)].map((m) => m[1]);
  const pairs = urls.map((url) => {
    const p = url.split('?')[0];
    if (p === './' || p.endsWith('/')) return [url, null];
    const file = path.join(ROOT, p.slice(2));
    assert.ok(fs.existsSync(file), 'sw.js precaches a file that does not exist: ' + url);
    return [url, crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')];
  });
  return { cache, count: urls.length, hash: crypto.createHash('sha256').update(JSON.stringify(pairs)).digest('hex') };
}

test('a changed precache manifest requires a new CACHE version', () => {
  const m = currentManifest();
  assert.match(m.cache, /^melodymath-offline-v\d+$/, 'CACHE name keeps the versioned shape');
  assert.ok(m.count > 100, 'the precache list was parsed (' + m.count + ' entries)');
  assert.equal(HISTORY[m.cache], m.hash,
    'the precache manifest changed under ' + m.cache + ' (now ' + m.hash + '). ' +
    'Existing users would keep the old files. Bump CACHE in sw.js and add a history line for the new name — do not edit an existing line.');
});
