import { Page } from '@playwright/test';

export type ManualOptions = {
  /** How long to wait (ms) for the CAPTCHA to be solved (0 = wait indefinitely) */
  waitTimeout?: number;
};

/**
 * Pauses the test and waits for a human to solve the CAPTCHA in the opened browser.
 * Uses page.pause() which works with simple image + text input captchas.
 * Run tests in headed mode: `npx playwright test --headed`
 */
export async function solveCaptchaManually(page: Page, options: ManualOptions = {}) {
  const { waitTimeout = 0 } = options;

  console.log('Manual CAPTCHA: please switch to the browser and solve the CAPTCHA now.');
  console.log('After entering the captcha, click "Resume" in Playwright Inspector or press Enter in terminal.');

  // Pause test execution - user enters captcha manually in the browser
  // Works in headed mode with Playwright Test runner
  await page.pause();

  console.log('Manual CAPTCHA: continuing after user resumed.');
}
