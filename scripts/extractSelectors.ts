import { chromium, Browser } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';
import dotenv from 'dotenv';

dotenv.config({ path: path.resolve(__dirname, '../.env') });

interface ExtractedElement {
  element: string;
  dataTestId: string;
  selector: string;
  id?: string;
  name?: string;
  type?: string;
}

interface LoginFlowSelectors {
  [key: string]: string;
}

/**
 * Convert string to camelCase
 */
function toCamelCase(str: string): string {
  return str
    .replace(/[-_\s]+(.)?/g, (_, c) => (c ? c.toUpperCase() : ''))
    .replace(/^(.)/, (c) => c.toLowerCase());
}

/**
 * Extract data-testid attributes from the login page
 */
async function extractDataTestIds(): Promise<void> {
  const loginUrl = 'https://originhealth.us.auth0.com/u/login';
  let browser: Browser | null = null;

  try {
    console.log('Launching browser...');
    browser = await chromium.launch({ headless: true });
    const context = await browser.newContext();
    const page = await context.newPage();

    console.log(`Navigating to: ${loginUrl}`);
    await page.goto(loginUrl, { waitUntil: 'networkidle' });
    await page.waitForLoadState('domcontentloaded');

    // Extract all elements with data-testid attributes
    console.log('Extracting data-testid attributes...');
    const dataTestIdElements = await page.evaluate(() => {
      const elements = document.querySelectorAll('[data-testid]');
      const results: ExtractedElement[] = [];

      elements.forEach((el) => {
        const dataTestId = el.getAttribute('data-testid') || '';
        results.push({
          element: el.tagName.toLowerCase(),
          dataTestId: dataTestId,
          selector: `[data-testid="${dataTestId}"]`,
          id: el.getAttribute('id') || undefined,
          name: el.getAttribute('name') || undefined,
          type: el.getAttribute('type') || undefined,
        });
      });

      return results;
    });

    // Extract common form elements that may not have data-testid
    console.log('Extracting common form elements...');
    const commonElements = await page.evaluate(() => {
      const selectors: Record<string, string> = {};

      // Check for email/username input
      const usernameInput = document.querySelector('input[name="username"]')
        || document.getElementById('username');
      if (usernameInput) {
        selectors['email'] = usernameInput.id ? `#${usernameInput.id}` : "input[name='username']";
      }

      // Check for password input
      const passwordInput = document.querySelector('input[name="password"]')
        || document.getElementById('password');
      if (passwordInput) {
        selectors['password'] = passwordInput.id ? `#${passwordInput.id}` : "input[name='password']";
      }

      // Check for captcha input
      const captchaInput = document.querySelector('input[placeholder*="captcha"]')
        || document.querySelector('input[placeholder*="code"]');
      if (captchaInput) {
        const placeholder = captchaInput.getAttribute('placeholder') || '';
        selectors['captchaInput'] = `input[placeholder*='${placeholder.split(' ')[0]}']`;
      }

      // Check for captcha image
      const captchaImage = document.querySelector('img[alt*="captcha"]');
      if (captchaImage) {
        selectors['captchaImage'] = "img[alt='captcha']";
      }

      // Check for submit/continue button
      const submitBtn = document.querySelector('button[type="submit"]');
      if (submitBtn) {
        const dataTestId = submitBtn.getAttribute('data-testid');
        selectors['continueBtn'] = dataTestId
          ? `[data-testid="${dataTestId}"]`
          : "button[type='submit']";
      }

      // Check for forgot password link
      const forgotLink = document.querySelector('a[href*="password"]');
      if (forgotLink) {
        selectors['forgotPassword'] = "a:has-text('Forgot password?')";
      }

      // Check for password toggle
      const passwordToggle = document.querySelector('button[aria-label*="password"]');
      if (passwordToggle) {
        selectors['passwordToggle'] = "button[aria-label*='password']";
      }

      // Check for welcome heading
      const welcomeHeading = document.querySelector('h1');
      if (welcomeHeading) {
        selectors['welcomeHeading'] = "h1:has-text('Welcome')";
      }

      // Check for error messages
      const emailError = document.getElementById('error-cs-username-required');
      if (emailError) {
        selectors['emailError'] = '#error-cs-username-required';
      }

      const passwordError = document.getElementById('error-cs-password-required');
      if (passwordError) {
        selectors['passwordError'] = '#error-cs-password-required';
      }

      const captchaError = document.querySelector('.ulp-error-info');
      if (captchaError) {
        selectors['captchaError'] = ".ulp-error-info:has-text('Please enter captcha code')";
      }

      return selectors;
    });

    // Build the loginFlow object
    const loginFlow: LoginFlowSelectors = { ...commonElements };

    // Add data-testid selectors with camelCase names
    dataTestIdElements.forEach((el) => {
      const key = toCamelCase(el.dataTestId);
      if (key && !loginFlow[key]) {
        loginFlow[key] = el.selector;
      }
    });

    // Create the output JSON structure
    const outputJson = {
      loginFlow: loginFlow,
    };

    // Write to selectors/login.json
    const selectorsDir = path.join(__dirname, '../selectors');
    if (!fs.existsSync(selectorsDir)) {
      fs.mkdirSync(selectorsDir, { recursive: true });
    }

    const outputPath = path.join(selectorsDir, 'login.json');
    fs.writeFileSync(outputPath, JSON.stringify(outputJson, null, 2));

    console.log('\n=== Extraction Complete ===');
    console.log(`Selectors saved to: ${outputPath}`);
    console.log('\nExtracted selectors:');
    console.log(JSON.stringify(outputJson, null, 2));

    // Also log data-testid elements found
    if (dataTestIdElements.length > 0) {
      console.log('\n=== Data-testid Elements Found ===');
      dataTestIdElements.forEach((el) => {
        console.log(`  ${el.element}: ${el.dataTestId}`);
      });
    } else {
      console.log('\nNo data-testid attributes found on the page.');
      console.log('Using standard Auth0 selectors instead.');
    }

  } catch (error) {
    console.error('Extraction failed:', error);
    throw error;
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}

// Run extraction
extractDataTestIds().catch(console.error);
