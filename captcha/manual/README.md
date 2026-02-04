Manual CAPTCHA handling

Usage:
- Import `solveCaptchaManually(page)` from this folder and call it when the login flow reaches the CAPTCHA step.
- The helper waits for a CAPTCHA selector to appear (default: `iframe[title*="captcha"], .g-recaptcha`) and then waits until the selector is removed.
- In Playwright Test runs, `page.pause()` will be attempted to allow interactive solving.

Example:

```ts
import { test } from '@playwright/test';
import { solveCaptchaManually } from '../../captcha/manual/handler';

test('login with manual captcha', async ({ page }) => {
  await page.goto('https://example.com/login');
  // perform steps until CAPTCHA is shown
  await solveCaptchaManually(page, { captchaSelector: '.g-recaptcha', waitTimeout: 0 });
  // continue with assertions
});
```

Notes:
- This approach requires a human to solve the CAPTCHA in the opened browser window.
- `waitTimeout: 0` will wait indefinitely until the CAPTCHA disappears.
