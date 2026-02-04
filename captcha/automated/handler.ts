import { Page } from '@playwright/test';

const IN_URL = 'http://2captcha.com/in.php';
const RES_URL = 'http://2captcha.com/res.php';

export type AutomatedOptions = {
  apiKey?: string;
  pollingInterval?: number; // ms between polls
  timeout?: number; // overall timeout ms
};

/**
 * Minimal example integration with 2Captcha for reCAPTCHA v2 (userrecaptcha).
 * - Detects a `data-sitekey` or iframe with `k=` query parameter and submits to 2captcha.
 * - Polls for solution and injects the `g-recaptcha-response` token into the page.
 *
 * Notes:
 * - This is a sample implementation for convenience. Real projects should add error handling,
 *   retry/backoff logic, and support for additional CAPTCHA types.
 * - Requires an API key; pass via `options.apiKey` or set `CAPTCHA_API_KEY` in environment.
 */
export async function solveCaptchaAutomated(page: Page, options: AutomatedOptions = {}) {
  const apiKey = options.apiKey || process.env.CAPTCHA_API_KEY;
  if (!apiKey) throw new Error('No CAPTCHA API key provided. Set CAPTCHA_API_KEY or pass apiKey option.');

  // Try to find a sitekey on the page
  let sitekey = '';
  const el = await page.$('[data-sitekey], [data-siteKey], div.g-recaptcha');
  if (el) {
    sitekey = (await el.getAttribute('data-sitekey')) || (await el.getAttribute('data-siteKey')) || '';
  }

  if (!sitekey) {
    const iframe = await page.$('iframe[src*="api2/anchor"]');
    if (iframe) {
      const src = (await iframe.getAttribute('src')) || '';
      const m = src.match(/k=([^&]+)/);
      if (m) sitekey = m[1];
    }
  }

  if (!sitekey) throw new Error('Could not detect reCAPTCHA sitekey on the page. Automated solving not available.');

  const pageUrl = await page.url();
  const inParams = new URLSearchParams({
    key: apiKey,
    method: 'userrecaptcha',
    googlekey: sitekey,
    pageurl: pageUrl,
    json: '1',
  });

  const inRes = await fetch(`${IN_URL}?${inParams.toString()}`);
  const inJson = await inRes.json();
  if (inJson.status !== 1) throw new Error('2captcha in.php error: ' + JSON.stringify(inJson));
  const captchaId = inJson.request;

  const start = Date.now();
  const timeout = options.timeout ?? 120000;
  const polling = options.pollingInterval ?? 5000;

  while (Date.now() - start < timeout) {
    await new Promise((r) => setTimeout(r, polling));
    const resParams = new URLSearchParams({ key: apiKey, action: 'get', id: captchaId, json: '1' });
    const res = await fetch(`${RES_URL}?${resParams.toString()}`);
    const resJson = await res.json();

    if (resJson.status === 1) {
      const token = resJson.request as string;
      // Inject token into the page
      await page.evaluate((t) => {
        let el = document.querySelector('textarea[name="g-recaptcha-response"]') as HTMLTextAreaElement | null;
        if (!el) {
          el = document.createElement('textarea');
          el.name = 'g-recaptcha-response';
          el.style.display = 'none';
          document.body.appendChild(el);
        }
        el.value = t;
      }, token);

      // Optionally trigger callbacks if grecaptcha exists on the page
      await page.evaluate(() => {
        // @ts-ignore
        if (window.grecaptcha && typeof window.grecaptcha.render === 'function') {
          // Attempt to find any callbacks registered on widgets could be invoked here if required.
        }
      });

      return token;
    }

    if (resJson.request && typeof resJson.request === 'string' && resJson.request.includes('CAPCHA_NOT_READY')) {
      continue; // keep polling
    }

    throw new Error('2captcha res.php error: ' + JSON.stringify(resJson));
  }

  throw new Error('Timed out waiting for 2captcha result');
}
