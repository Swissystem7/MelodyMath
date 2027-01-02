/* MelodyMath — offline copy for a school tablet.
   CACHE is the version. Activate deletes every other cache, so bumping it
   drops a bad copy at once (see pwa.test.js). While the name stays, every
   visit with a network gets the current files and saves them for later.
   Install caches the shell with addAll. Every other file is best-effort:
   one missing URL must not stop the service worker from installing.
   Without a network a page comes from the saved copy, or else ./index.html.
   Scope is this file's directory (/MelodyMath/ on GitHub Pages). */
const CACHE = 'melodymath-offline-v146';
const ASSETS = [
  './',
  './index.html',
  './demo.html',
  './functions.html',
  './807.html',
  './landing.html',
  './offer.html',
  './curriculum.html',
  './program.html',
  './music-map.html',
  './frequency.html',
  './rhythm-fill.html',
  './clap-party.html',
  './check.html',
  './exercise.html',
  './privacy.html',
  './terms.html',
  './manifest.webmanifest',
  './src/lib/encouragingFeedback.js',
  './src/lib/core.js',
  './src/lib/sentryLoader.js',
  './src/lib/sonify.js',
  './src/lib/openCue.js',
  './src/lib/ownWay.js',
  './src/lib/grade3Music.js',
  './src/lib/adaptive.js',
  './src/lib/teacherStore.js',
  './src/lib/qrSync.js',
  './src/lib/curriculum/grade6.js',
  './src/lib/curriculum/grade6.js?v=20261231',
  './src/lib/curriculum/programYear.js',
  './src/lib/curriculum/musicMap.js',
  './src/lib/curriculum/grade1.js',
  './src/lib/curriculum/grade4.js',
  './src/lib/curriculum/grade5.js',
  './src/lib/curriculum/grade3.js',
  './src/lib/curriculum/grade2.js',
  './src/lib/curriculum/evidenceMeta.js',
  './src/lib/gradeView.js',
  './src/lib/curriculum/notThisYear.js',
  './src/lib/banks.js',
  './src/lib/exercises/patternAndWorkedExample.js',
  './src/lib/mastery.js',
  './src/lib/numberLine.js',
  './src/lib/grade1Music.js',
  './src/lib/bar44.js',
  './src/lib/numbers.js',
  './src/lib/rhythmFill.js',
  './src/lib/clapParty.js',
  './src/lib/vertical.js',
  './src/lib/grade2Music.js',
  './src/lib/measure.js',
  './src/lib/dataViz.js',
  './src/lib/geometryShapes.js',
  './src/lib/pedagogy.js',
  './src/lib/learnerPlan.js',
  './src/lib/pace.js',
  './src/lib/streak.js',
  './src/lib/predict.js',
  './src/lib/setlistGoal.js',
  './src/lib/motivation/personalBest.js',
  './src/lib/curriculum.js',
  './src/lib/remediation.js',
  './src/lib/rhythmGame.js',
  './src/lib/interactiveLessons.js',
  './src/lib/polyrhythm.js',
  './src/lib/polyChallenge.js',
  './src/lib/circleOfFifths.js',
  './src/lib/unitCheck.js',
  './src/lib/prepost.js',
  './src/lib/mathBidi.js',
  './src/lib/worksheets.js',
  './src/lib/flashcards.js',
  './src/lib/metro.js',
  './src/lib/musicEngine.js',
  './src/lib/access.js',
  './src/lib/practiceLimits.js',
  './src/lib/voicePrompt.js',
  './src/lib/graphListen.js',
  './src/lib/listenLessons.js',
  './src/lib/onboard.js',
  './src/lib/contact.js',
  './src/lib/offer.js',
  './src/lib/tabs.js',
  './src/lib/adultGate.js',
  './src/lib/print.css',
  './src/lib/learnerPlanView.js',
  './src/lib/playLoop.js',
  './src/components/PlayLoopScreen.js',
  './src/lib/music/groove.js',
  './src/lib/music/streak.js',
  './src/lib/music/fadeLadder.js',
  './src/components/TimesTableGroove.js',
  './src/lib/listenMode.js',
  './src/components/ListenMode.js',
  './src/components/FamilyJam.js',
  './src/lib/music/rhythmTrack.js',
  './src/lib/music/rhythmMaster.js',
  './src/lib/music/rhythmMeasure.js',
  './src/components/RhythmMaster.js',
  './src/components/PolyChallengePad.js',
  './src/lib/instrumentVoices.js',
  './src/lib/instruments.js',
  './src/lib/childScreenText.js',
  './src/lib/myInstrument.js',
  './src/lib/masteryCheck.js',
  './src/lib/mixtape.js',
  './src/lib/noMusicCheck.js',
  './src/components/jamKit.js',
  './src/components/NumberPlay.js',
  './src/components/jam.css',
  './src/lib/music/fractionBar.js',
  './src/components/FractionBarPad.js',
  './src/lib/music/tempoRuler.js',
  './src/components/TempoRuler.js',
  './src/lib/music/bandShare.js',
  './src/lib/music/fenceFloor.js',
  './src/lib/music/noteBar.js',
  './src/lib/music/meterSplit.js',
  './src/lib/music/divisionBeats.js',
  './src/lib/music/timeCycles.js',
  './src/lib/music/earlyBeats.js',
  './src/lib/music/moneyMarket.js',
  './src/lib/music/multiplyWorlds.js',
  './src/lib/music/jumpLine.js',
  './src/lib/music/shapeWalk.js',
  './src/lib/music/measureWorlds.js',
  './src/lib/music/dataWorlds.js',
  './src/lib/music/areaWorlds.js',
  './src/lib/music/partsNumerals.js',
  './src/lib/music/cutCompose.js',
  './src/lib/music/senseSix.js',
  './src/lib/music/decimalWorlds.js',
  './src/lib/music/lawsSix.js',
  './src/lib/music/timesTable.js',
  './src/lib/music/bigNumbers.js',
  './src/lib/music/divisorWorlds.js',
  './src/lib/music/patternsUnits.js',
  './src/lib/music/tensPercent.js',
  './src/lib/music/fractionTime.js',
  './src/lib/music/shofarCalls.js',
  './src/lib/music/lastSounds.js',
  './src/lib/music/pictureBeats.js',
  './src/lib/music/takeAwayTen.js',
  './src/lib/music/dragPlace.js',
  './src/lib/music/beatCounter.js',
  './src/components/BeatCounter.js',
  './src/components/SoundAdd.js',
  './src/lib/music/rhythmPolygon.js',
  './src/lib/music/polygonCheck.js',
  './src/components/RhythmPolygon.js',
  './src/components/soundAdd.css',
  './src/lib/music/dataBeats.js',
  './src/lib/music/percentMix.js',
  './src/lib/music/dataPercentCheck.js',
  './src/components/DataBeats.js',
  './src/lib/music/musicianship.js',
  './src/components/MusicianshipPath.js',
  './src/lib/music/focusHunt.js',
  './src/components/FocusHuntScreen.js',
  './src/components/PercentMixPad.js',
  './src/lib/music/moreFamilies.js',
  './src/components/EnsembleStudio.js',
  './src/lib/music/grooveGrid.js',
  './src/components/GrooveGridScreen.js',
  './src/lib/music/loopStack.js',
  './src/lib/music/cubeLayers.js',
  './src/components/LoopStackScreen.js',
  './src/lib/music/balanceBars.js',
  './src/components/BalanceBarsScreen.js',
  './src/lib/noteLengthLine.js',
  './src/components/NoteLengthLineScreen.js',
  './src/data/struggleTopics.js',
  './src/lib/struggleTopics.js',
  './src/lib/exercises/tapTempoMean.js',
  './src/lib/exercises/variety.js',
  './src/lib/exercises/interactiveExplorers.js',
  './src/lib/exercises/explorerBank.js',
  './src/lib/exercises/loopsGrade2.js',
  './src/lib/exercises/loopsGrade1.js',
  './src/lib/exercises/loopsGrade3.js',
  './src/lib/exercises/loopsGrade4.js',
  './src/components/songHomeBoot.js',
  './src/components/songHomeArt.js',
  './src/components/SongHome.js',
  './src/components/SecondTry.js',
  './src/lib/music/pictureSteps.js',
  './src/lib/music/beatSteps.js',
  './src/components/BeatStepsPad.js',
  './src/components/beatSteps.css',
  './src/components/songHome.css',
  './src/components/songHomePage.css',
  './src/components/sequencer.css',
  './src/fonts/heebo-hebrew.woff2',
  './src/fonts/heebo-latin.woff2',
  './src/fonts/rubik-hebrew.woff2',
  './src/fonts/rubik-latin.woff2',
  './src/fonts/playpen-hebrew.woff2',
  './src/fonts/playpen-latin.woff2',
  './src/sefirot.css',
  './src/theme.css',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-192.png',
  './icons/icon-maskable-512.png',
  './icons/qr-code.svg',
  // MM-600 pilot demo (pilot/index.html, linked from the teacher kit on the home page).
  // MM-602: pilot/index.html loads every file with one shared ?v= so a browser
  // never mixes an old cached file with a new one. These entries are those exact
  // versioned URLs (the cache is matched with the query string, on purpose: an
  // ignoreSearch match could answer a new ?v= request with an old copy, the bug
  // this fixes). Keep the ?v= here equal to pilot/index.html; test/pilotCacheBust.test.js
  // fails when they differ.
  './pilot/',
  './pilot/index.html',
  './pilot/pilot.css?v=20261231',
  './src/lib/musicEngine.js?v=20261231',
  './src/lib/instrumentVoices.js?v=20261231',
  './src/lib/curriculum.js?v=20261231',
  './src/components/beatSteps.css?v=20261231',
  './src/lib/access.js?v=20261231',
  './src/lib/music/pictureSteps.js?v=20261231',
  './src/lib/music/beatSteps.js?v=20261231',
  './src/components/BeatStepsPad.js?v=20261231',
  './pilot/seed/demo-accounts.js?v=20261231',
  './pilot/js/unit.js?v=20261231',
  './pilot/js/units.js?v=20261231',
  './pilot/js/units-extra.js?v=20261231',
  './pilot/js/units-grade4.js?v=20261231',
  './pilot/js/units-grade5.js?v=20261231',
  './pilot/js/units-grade6.js?v=20261231',
  './pilot/js/checks.js?v=20261231',
  './pilot/js/coverage.js?v=20261231',
  './pilot/js/score.js?v=20261231',
  './pilot/js/music.js?v=20261231',
  './pilot/js/research.js?v=20261231',
  './pilot/js/store.js?v=20261231',
  './pilot/js/exportValidator.js?v=20261231',
  './pilot/js/sessionEnd.js?v=20261231',
  './pilot/js/short.js?v=20261231',
  './pilot/js/app.js?v=20261231',
];

// The shell is what installability and the offline launch need. ASSETS is the
// full precache; a 404 in that long list must not reject installation.
const SHELL = [
  './index.html',
  './manifest.webmanifest',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-192.png',
  './icons/icon-maskable-512.png',
  './src/lib/core.js',
];

function addBestEffort(cache, urls) {
  return Promise.all(urls.map(function (url) {
    return cache.add(url).catch(function () { return null; });
  }));
}

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
      return cache.addAll(SHELL).then(function () {
        return addBestEffort(cache, ASSETS);
      });
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) {
        return k !== CACHE;
      }).map(function (k) {
        return caches.delete(k);
      }));
    }).then(function () {
      return self.clients.claim();
    })
  );
});

const SLOW_MS = 4000;
const STEADY = /\.(?:png|jpe?g|webp|svg|ico|woff2?|mp3|ogg|wav)$/i;
// Pages that were opened from the saved copy. Their files come from there too.
const savedPages = new Set();

function save(request, res) {
  const copy = res.clone();
  return caches.open(CACHE).then((cache) => cache.put(request, copy));
}

// Pages, code and data: the network first, so the first visit after a release shows the release
// (the saved copy used to win, and a returning visitor met the old site once more).
// No network, a server error or a page that takes over SLOW_MS: the saved copy, and that page
// stays with saved files, so one visit never mixes two versions.
// Pictures, fonts and sounds: the saved copy first, refreshed behind it.
self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  // Vercel Web Analytics (/_vercel/insights/) always goes to the network, never the offline cache.
  if (url.pathname.indexOf('/_vercel/') === 0) return;
  if (url.origin !== self.location.origin) return;
  const page = request.mode === 'navigate';
  const saved = () => caches.match(request, page ? { ignoreSearch: true } : undefined);
  const network = fetch(request);
  // Runs to the end after a saved answer too, so the next visit has the new file.
  event.waitUntil(network.then((res) => (res.status === 200 && res.type === 'basic' ? save(request, res) : null)).catch(() => null));
  if (STEADY.test(url.pathname) || savedPages.has(event.clientId)) {
    event.respondWith(saved().then((hit) => hit || network));
    return;
  }
  let answered = false;
  const fallBack = () => saved().then((hit) => {
    if (hit && page && !answered) savedPages.add(event.resultingClientId);
    return hit;
  });
  const fresh = network.then(
    (res) => (res.status >= 500 ? fallBack().then((hit) => hit || res) : res),
    // A page that was never saved opens the home page instead.
    (error) => fallBack().then((hit) => hit || (page ? caches.match('./index.html') : null)).then((hit) => { if (hit) return hit; throw error; }),
  );
  if (!page) { event.respondWith(fresh); return; }
  const slow = new Promise((resolve) => { setTimeout(resolve, SLOW_MS); }).then(fallBack).then((hit) => hit || fresh);
  event.respondWith(Promise.race([fresh, slow]).then((res) => { answered = true; return res; }));
});
