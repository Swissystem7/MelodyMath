// The song home in a real browser: a full round, what it writes to the
// teacher report, and the way in and out of the practice page.
const { test, expect } = require('@playwright/test');

const answerNow = (page) => page.evaluate(() => {
  const q = document.querySelector('#songHome').shadowRoot.querySelector('.q').textContent;
  const flat = (s) => s.replace(/\(כתבו בלי פסיק\)/, '').replace(/[\s?=\u2066-\u2069]/g, '');
  return poolForSkill('addition').find((it) => flat(it.prompt) === flat(q)).answer;
});

test('a round of eight builds a song, and lands in the report of the saved child', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/index.html');
  await page.evaluate(() => { document.getElementById('classCode').value = 'e2e'; document.getElementById('studentName').value = 'נ-1'; document.getElementById('whoSave').click(); });
  await page.reload();
  await expect(page.locator('#main')).toBeVisible(); // the practice page goes on under the shelf
  await page.locator('#songHome .niche[data-s="addition"]').click();
  await expect(page.locator('#main')).toBeHidden();
  await expect(page.locator('#shMusic')).toBeVisible(); // the music of the question is open from the start
  for (let i = 0; i < 8; i++) {
    await expect(page.locator('#songHome .staff .now')).toHaveCount(1);
    const right = String(await answerNow(page));
    if (i === 0) { // a wrong first try gets the hint, and is what the report keeps
      await page.keyboard.type(right === '99' ? '98' : '99');
      await page.locator('#songHome #chk').click();
      await expect(page.locator('#songHome #hint')).not.toBeEmpty();
    }
    for (const d of right) await page.locator(`#songHome .key[data-n="${d}"]`).click();
    await page.locator('#songHome #chk').click();
    await expect(page.locator('#songHome #hint')).toContainText('נכון!');
    await page.locator('#songHome #chk').click(); // «הבא»
  }
  await expect(page.locator('#songHome #end h1')).toHaveText('השיר שלך מוכן!');
  const log = await page.evaluate(() => {
    const s = getStudent('e2e', 'נ-1').sessions.filter((x) => x.kind === 'song');
    return { n: s.length, items: s[0].items.map((i) => i.correct), ended: !!s[0].ended };
  });
  expect(log).toEqual({ n: 1, items: [false, true, true, true, true, true, true, true], ended: true });
  await page.goBack();
  await expect(page.locator('#songHome #home')).toBeVisible();
  await expect(page.locator('#songHome .niche[data-s="addition"] .dots .on')).toHaveCount(8);
  expect(errors).toEqual([]);
});

test('deep links skip the song home, and one tap leads back to it', async ({ page }) => {
  await page.goto('/index.html?topic=mm-cur-20');
  await expect(page.locator('#rmPlan')).toBeVisible();
  await page.locator('#shBack').click();
  await expect(page.locator('#songHome #home')).toBeVisible();
  await page.locator('#songHome #more').click();
  await page.locator('#songHome #menu .tile', { hasText: 'שיעורים מודרכים' }).click();
  await expect(page.locator('#lessons')).toBeVisible();
  await page.reload();
  await expect(page.locator('#lessons')).toBeVisible();
  await page.goBack();
  await expect(page.locator('#songHome #home')).toBeVisible();
});

test('settings chosen here are the settings of the practice page', async ({ page }) => {
  await page.goto('/index.html');
  await page.locator('#songHome #more').click();
  for (const name of ['שקט', 'אות גדולה', 'ניגודיות גבוהה', 'הקראה', 'המתנה ארוכה']) await page.locator('#songHome .sets button', { hasText: name }).click();
  expect(await page.evaluate(() => loadAccess())).toEqual({ contrast: true, large: true, speak: true, quiet: true, wait: true });
  await page.goto('/index.html#all');
  await expect(page.locator('#mm-access [aria-pressed="true"]')).toHaveCount(5);
});

test('a question with a picture is answered on the picture, and the tabs of the page open under the shelf', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('mm-grade', 'א'));
  await page.goto('/index.html');
  await page.locator('#songHome .niche[data-s="number_line"]').click();
  await page.locator('#shMusic .nline-tick').nth(3).click();
  await expect(page.locator('#songHome #out')).toHaveText('3');
  await page.locator('#songHome #x').click();
  await page.locator('.tabs #tab-lessons').click();
  await expect(page.locator('#lessons')).toBeInViewport();
  await expect(page.locator('#songHome #home')).toBeAttached();
  await page.locator('#songHome [data-game="fhCard"]').click();
  await expect(page.locator('#fhCard')).toBeInViewport();
});
