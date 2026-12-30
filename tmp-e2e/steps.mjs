export default async ({ base, phone, check }) => {
  const page = await phone({ viewport: { width: 360, height: 780 } });
  await page.goto(`${base}/index.html#all`); await page.waitForTimeout(1500);
  await page.evaluate(() => document.querySelector('#tab-musicGames')?.click()); await page.waitForTimeout(500);
  const card = page.locator('#ttgCard');
  await card.scrollIntoViewIfNeeded();
  await page.shot('groove-start');
  const ask = async () => (await card.locator('.jam-prompt').textContent()).trim();
  const right = async () => {
    const t = await ask(); const n = t.match(/\d+/g).map(Number);
    return /קבוצות/.test(t) ? n[1] / n[0] : n[0] * n[1];
  };
  await card.locator('[data-factor="8"]').click();
  let up = '';
  for (let i = 0; i < 30 && !up; i++) {
    await card.locator(`[data-act="answer"][data-value="${await right()}"]`).click(); await page.waitForTimeout(80);
    const m = await card.locator('.jam-msg').textContent();
    check(/נכון/.test(m), 'right: ' + m);
    if (/מאמצע הדרך/.test(m)) up = m;
    await card.locator('[data-act="next"]').click();
  }
  check(!!up, 'a fact moves up: ' + up);
  let two = false;
  for (let i = 0; i < 30 && !two; i++) {
    two = /מתחילים מ-/.test(await card.textContent());
    if (!two) { await card.locator(`[data-act="answer"][data-value="${await right()}"]`).click(); await card.locator('[data-act="next"]').click(); }
  }
  check(two, 'the short groove from an anchor shows');
  await card.locator('.jam-prompt').scrollIntoViewIfNeeded(); await page.shot('groove-anchor');
  await card.locator('[data-act="play"]').click(); await page.waitForTimeout(700); await page.shot('groove-anchor-playing');
  const ok = await right();
  const wrong = await card.locator('[data-act="answer"]').evaluateAll((l, r) => l.map((x) => x.dataset.value).find((v) => Number(v) !== r), ok);
  await card.locator(`[data-act="answer"][data-value="${wrong}"]`).click(); await page.waitForTimeout(100);
  check(/עוד לא/.test(await card.locator('.jam-msg').textContent()) && (await card.locator('.ttg-beat').count()) > 8, 'after a mistake the whole groove is back');
  await page.shot('groove-back');
  for (let i = 0; i < 90 && !/הפעם בלי מוזיקה/.test(await card.textContent()); i++) { await card.locator(`[data-act="answer"][data-value="${await right()}"]`).click(); await card.locator('[data-act="next"]').click(); }
  check(/הפעם בלי מוזיקה/.test(await card.textContent()), 'in the end there is nothing to lean on');
  await page.shot('groove-memory');
  const lm = page.locator('#lmCard');
  await lm.locator('summary').click(); await lm.scrollIntoViewIfNeeded(); await page.waitForTimeout(200);
  for (const t of [2, 5, 10]) await lm.locator(`[data-table="${t}"]`).click();
  await lm.locator('[data-act="division"]').click();
  await page.shot('listen-settings');
  check((await card.locator('[data-act="factor"]').count()) === 6, 'the groove card follows the chosen tables');
  await page.reload(); await page.waitForTimeout(1200);
  check((await page.locator('#ttgCard [data-act="factor"]').count()) === 6, 'kept after a reload');
  await page.goto(`${base}/index.html`); await page.waitForTimeout(1500); await page.shot('home');
};
