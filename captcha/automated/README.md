Automated CAPTCHA handling (2Captcha example)

This folder contains a minimal example showing how to integrate with a third-party CAPTCHA-solving provider (2Captcha).

Important:
- Using third-party CAPTCHA solving services may violate terms of service of the target site. Use responsibly and ensure you have permission.
- This is example code: for production you should add robust error handling, retries, provider abstraction, and secure secret handling.

Environment:
- Set `CAPTCHA_API_KEY` in your environment, or pass `apiKey` into the helper.

Usage example:

```ts
import { test } from '@playwright/test';
import { solveCaptchaAutomated } from '../../captcha/automated/handler';

test('login with automated captcha', async ({ page }) => {
  await page.goto('https://example.com/login');
  // perform steps until CAPTCHA is shown
  const token = await solveCaptchaAutomated(page, { apiKey: process.env.CAPTCHA_API_KEY });
  // continue with login submission after token is injected
});
```

Configuration:
- `CAPTCHA_API_KEY` environment variable (or pass `apiKey` option)
- `pollingInterval` and `timeout` can be passed to control polling behavior

Triggering automatically vs manually:
- Keep your test code decide which helper to call.
- You can wire up a CLI flag or test-run parameter that selects the automated path when an API key is present.
