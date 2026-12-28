// MelodyMath — exercises a class does not learn this school year (תשפ״ז).
//
// Since 28.12.2026 these 61 do not come up in daily practice, class mode or
// worksheets. They are NOT deleted: allItems() and itemsForGrade() still hold
// them, and opening their topic from the programme page (?topic=…) shows them.
//
// To undo everything: set HIDE to false. When a grade moves to the new
// programme, take out its `newOnly` and `later` lines and check the rest.
// Judged against the Ministry's documents on 28.12.2026.
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.MM_NOT_THIS_YEAR = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const HIDE = true;
  const LIST = [
    // not in this grade's document (א׳–ב׳, new programme)
    { grade: 'א', why: 'other', ids: [
      'word_problems-249', 'word_problems-250', 'word_problems-253', 'word_problems-256',
      'geometry-305', 'geometry-306', 'geometry-307', 'geometry-308', 'word_problems-766',
      'word_problems-1355',
    ] },
    // not in this grade's document (א׳–ב׳, new programme)
    { grade: 'ב', why: 'other', ids: [
      'geometry-315', 'measurement-737', 'measurement-738', 'measurement-739', 'measurement-740',
    ] },
    // the 2006 programme teaches it in a higher grade
    { grade: 'ד', why: 'later', ids: [
      'geometry-390', 'geometry-391',
    ] },
    // the 2006 programme teaches it in a higher grade
    { grade: 'ה', why: 'later', ids: [
      'decimals-1005', 'decimals-1006', 'decimals-1007', 'decimals-1011', 'geometry-1033',
      'geometry-1034', 'geometry-1035', 'geometry-1036', 'geometry-1037', 'geometry-1038',
      'geometry-1039', 'geometry-1040', 'data-1042', 'data-1043', 'data-1331',
    ] },
    // only in the new programme, which this grade does not learn by yet
    { grade: 'ו', why: 'newOnly', ids: [
      'geometry-599', 'geometry-601', 'geometry-603', 'geometry-604', 'geometry-607',
      'geometry-610', 'place_value-1073', 'place_value-1076', 'geometry-1145', 'geometry-1146',
      'geometry-1147', 'geometry-1152', 'data-1187', 'data-1190', 'data-1191', 'data-1192',
      'data-1193', 'data-1194', 'data-1196', 'place_value-1374', 'place_value-1375',
    ] },
    // only in the new programme, which this grade does not learn by yet
    { grade: 'ד', why: 'newOnly', ids: [
      'data-942', 'data-943', 'data-944', 'data-945',
    ] },
    // only in the new programme, which this grade does not learn by yet
    { grade: 'ה', why: 'newOnly', ids: [
      'data-1047', 'data-1048', 'data-1049', 'data-1050',
    ] },
  ];
  const why = new Map();
  LIST.forEach((row) => row.ids.forEach((id) => why.set(row.grade + '-' + id, row.why)));
  return {
    HIDE: HIDE,
    LIST: LIST,
    ids: () => Array.from(why.keys()),
    whyOf: (id) => why.get(id) || null,
    isHidden: (item) => HIDE && !!item && why.has(item.id),
  };
});
