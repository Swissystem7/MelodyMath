// The short version of the demo unit, as a child gets it: no stored choice, one
// sentence, the beats of the exercise, the answer. Every other spec asks for the full version.
'use strict';
const { test, expect } = require('@playwright/test');
const h = require('./helpers');
const U = require('../js/unit.js');

async function open(page, baseURL) {
  const blocked = await h.openDemo(page, baseURL, { short: true });
  await h.signIn(page, 'student');
  await page.getByTestId('open-unit').click();
  return blocked;
}

test.describe('the short version of the demo unit', () => {
  test('it is what opens first, and a child plays it through to the end', async ({ page, baseURL }) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e.message || e)));
    const blocked = await open(page, baseURL);
    await h.passCheck(page, 'pre');
    await expect(page.getByTestId('view-lesson')).toHaveAttribute('data-short', '1');
    await h.expectMobileFriendly(page);
    await page.getByTestId('lesson-continue').click();

    for (const [i, q] of U.QUESTIONS.entries()) {
      const answer = q.kind === 'rhythm' ? q.answer : U.answerOf(q);
      await h.expectQuestion(page, q.id);
      await expect(page.getByTestId('view-exercise')).toHaveAttribute('data-short', '1');
      await h.expectMobileFriendly(page);
      if (q.kind === 'rhythm') {
        await expect(page.getByTestId('short-say')).toBeVisible();
        await expect(await h.answerRhythm(page, answer)).toHaveAttribute('data-result', 'right');
      } else {
        await expect(page.locator('.mm-kid__pad .bs')).toBeVisible();
        if (i === 0) {
          // A first mistake: the strip answers, and the number is not told.
          const wrong = await h.answer(page, answer + 1);
          await expect(wrong).toHaveAttribute('data-result', 'wrong');
          await expect(page.locator('.mm-kid__pad .bs-say')).not.toContainText(String(answer));
        }
        await expect(await h.answer(page, answer)).toHaveAttribute('data-result', 'right');
      }
      await page.getByTestId('next').click();
    }
    await h.passCheck(page, 'post');
    await expect(page.getByTestId('view-summary')).toBeVisible();
    expect(errors).toEqual([]);
    expect(blocked).toEqual([]);
  });

  test('the full version is one tap away, and the choice is kept', async ({ page, baseURL }) => {
    await open(page, baseURL);
    await h.passCheck(page, 'pre');
    await page.getByTestId('full-text').click();
    await expect(page.getByTestId('lesson-music')).toBeVisible();
    await page.getByTestId('lesson-continue').click();
    await expect(page.getByTestId('think')).toBeVisible();
    await page.getByTestId('short-text').first().click();
    await expect(page.getByTestId('view-exercise')).toHaveAttribute('data-short', '1');
  });
});
