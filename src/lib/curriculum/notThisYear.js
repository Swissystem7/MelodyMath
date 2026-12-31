// MelodyMath — exercises a class does not learn this school year (תשפ״ז).
//
// The hiding is OFF: every exercise comes up in daily practice, class mode
// and worksheets. The owner has not decided to hide any (28.12.2026: do not
// take exercises down). The list below stays as a record.
//
// Every entry carries the Ministry document that places its topic in a
// different grade (or outside elementary school). Rebuilt 30.12.2026: of a
// first list of 61, 35 stay. Full audit, with a quote per cluster: report.md.
//
// To hide them: set HIDE to true. Nothing is deleted either way: allItems()
// and itemsForGrade() always hold the whole bank, and opening a topic from the
// programme page (?topic=…) shows all of it. When a grade moves to the new
// programme, re-check its lines against the new programme's documents.
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.MM_NOT_THIS_YEAR = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const HIDE = false;
  const LIST = [
    // The right angle is introduced in grade ב׳ of the new programme
    // ("זווית ישרה (היכרות, זיהוי במצולעים ובעצמים מחיי היום־יום)"); grade א׳
    // geometry is polygons, length and time only (תשפ״ז concentration).
    { grade: 'א', why: 'other', ids: [
      'geometry-305', 'geometry-306', 'geometry-307', 'geometry-308',
    ] },
    // Grade ב׳ meets the right angle by recognition only; measuring angles in
    // degrees starts in grade ג׳ (angle types, protractor as enrichment).
    { grade: 'ב', why: 'other', ids: [
      'geometry-315',
    ] },
    // Quadrilaterals by their properties (rhombus, parallelogram) are grade
    // ה׳ in the 2006 programme: "מרובעים: ניתוח תכונות, מיון מרובעים, קשרי
    // הכלה" (p. 112). Grade ד׳ has polygons, square and rectangle, triangles.
    { grade: 'ד', why: 'later', ids: [
      'geometry-390', 'geometry-391',
    ] },
    // Pie charts are not elementary material in either programme; they are
    // grade ז׳ (middle-school curriculum, statistics unit: "רשימה, טבלה,
    // דיאגרמת עמודות, דיאגרמת עוגה, פיקטוגרמה…").
    { grade: 'ד', why: 'middle', ids: [
      'data-942', 'data-943', 'data-944', 'data-945',
    ] },
    // The 2006 programme teaches both in grade ו׳: multiplying and dividing
    // decimals by 10, 100… (p. 119), and prisms and pyramids under "הכרת
    // גופים; גופים משוכללים" (p. 136). Grade ה׳ decimals are meaning, +/-
    // and comparison; its solids stop at boxes (grade ד׳).
    { grade: 'ה', why: 'later', ids: [
      'decimals-1005', 'decimals-1006', 'decimals-1007', 'decimals-1011', 'geometry-1033',
      'geometry-1034', 'geometry-1035', 'geometry-1036', 'geometry-1037', 'geometry-1038',
      'geometry-1039', 'geometry-1040',
    ] },
    // The mode ("שכיח הוא ערך הנתון, שעבורו מתקבלת השכיחות המרבית") is
    // defined in the grade ז׳ curriculum; grade ה׳ data work is frequency
    // tables and the average. Pie charts: grade ז׳, as above.
    { grade: 'ה', why: 'middle', ids: [
      'data-1042', 'data-1331', 'data-1049', 'data-1050',
    ] },
    // Arc and sector are pie-chart vocabulary (grade ז׳); they appear in no
    // elementary programme. Pie charts: grade ז׳, as above.
    { grade: 'ו', why: 'middle', ids: [
      'geometry-1145', 'geometry-1146', 'geometry-1147', 'data-1190', 'data-1191',
      'data-1192', 'data-1194', 'data-1196',
    ] },
  ];
  const why = new Map();
  LIST.forEach((row) => row.ids.forEach((id) => why.set(row.grade + '-' + id, row.why)));
  const api = {
    HIDE: HIDE,
    LIST: LIST,
    ids: () => Array.from(why.keys()),
    whyOf: (id) => why.get(id) || null,
    isHidden: (item) => api.HIDE && !!item && why.has(item.id),
  };
  return api;
});
