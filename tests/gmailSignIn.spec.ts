import { test } from '@playwright/test';

test('Gmail sign-in (manual setup)', async ({ page }) => {
  // Direct Gmail sign-in
  await page.goto('https://accounts.google.com/signin/v2/identifier?service=mail');

  // Optional: keep browser open for manual login during interview
  await page.pause();
});