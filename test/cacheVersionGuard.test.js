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
  'melodymath-offline-v132': '393635762a1b975351fafba93743cb395a85ec083c033abde795aa4d483b27ad',
  'melodymath-offline-v133': '8dffe6174b5b4992c9dd5dad4483768e2281a83eb6293f4a4e3ceefc3760a066',
  'melodymath-offline-v134': '5c87dca6b7261294ef597964c48b3cd6a43544583633a88d63672f2b96b71b3d',
  'melodymath-offline-v136': '5c87dca6b7261294ef597964c48b3cd6a43544583633a88d63672f2b96b71b3d',
  'melodymath-offline-v138': '9046489df681be5e17fb3985090f192b6fa094b03cdd5544bedff9f36ed67a07',
  'melodymath-offline-v139': '0f73cbab34c51baae4a4c2ae59b5ceba354b036b2b73c7071409f7a4518a48d8',
  'melodymath-offline-v140': 'c3238d390ee5c2a7436217502e0bb19715ec70ae3339b7e8bc4977c6c543e2ee',
  'melodymath-offline-v141': '47106378b99f97e2bd82570020482c1cecb52ebfd502222c0ab5273fba3db7cd',
  'melodymath-offline-v142': 'abc4f05735bef521040d19528c6058fa4c3defb4ac8dbb475a3cd558556f19b7',
  'melodymath-offline-v143': 'a3a00208c6e3e9f2b9656513c6172ab3303c9a3f0b701b8aa2fd81206d4af82d',
  'melodymath-offline-v144': 'dd371a48803b3f0bda74327027b5a00d4e551f8821fa886b204e37560e593a2d',
  'melodymath-offline-v145': '4038ff0ce1b2d011c55fd30c7be2fac0b6162dc3eb90edaac3fc21892e78a7e6',
  'melodymath-offline-v146': 'b10f359288474d9c9c2772eebb4ade21f6ecb21d87236e35602ebe4c7c8a7803'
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
