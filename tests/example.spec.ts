import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/loginPage';
import { TestData } from '../test-data/test-data';
import { LoginSelectors } from '../selectors';

test.describe('Origin Health - Login Functionality', () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.navigateToLogin(TestData.urls.loginPage);
  });

  test('TC001 - Verify login page loads successfully', async () => {
    await expect(loginPage['page']).toHaveURL(/originhealth/);
    await expect(loginPage['page'].locator(LoginSelectors.welcomeHeading))
      .toBeVisible();
  });

  test('TC002 - Verify validation errors for empty fields', async () => {
    await loginPage.clickContinue();

    const emailErrorVisible = await loginPage.isEmailErrorVisible();
    const passwordErrorVisible = await loginPage.isPasswordErrorVisible();
    const captchaErrorVisible = await loginPage.isCaptchaErrorVisible();

    expect(emailErrorVisible).toBeTruthy();
    expect(passwordErrorVisible).toBeTruthy();
    expect(captchaErrorVisible).toBeTruthy();
  });

  test('TC003 - Verify email validation error message', async () => {
    await loginPage.enterPassword(TestData.validCredentials.password);
    await loginPage.clickContinue();

    const errorMessage = await loginPage.getEmailError();
    expect(errorMessage).toContain('email');
  });

  test('TC004 - Verify password validation error message', async () => {
    await loginPage.enterEmail(TestData.validCredentials.email);
    await loginPage.clickContinue();

    const errorMessage = await loginPage.getPasswordError();
    expect(errorMessage).toContain('Password');
  });

  test('TC005 - Verify captcha validation error message', async () => {
    await loginPage.enterEmail(TestData.validCredentials.email);
    await loginPage.enterPassword(TestData.validCredentials.password);
    await loginPage.clickContinue();

    const errorMessage = await loginPage.getCaptchaError();
    expect(errorMessage).toContain('captcha');
  });

  test('TC006 - Verify login with valid credentials', async ({ page }) => {
    // Use dynamic captcha extraction with Gemini Vision
    await loginPage.loginWithDynamicCaptcha(
      TestData.validCredentials.email,
      TestData.validCredentials.password
    );

    // Wait for navigation or success indicator
    await page.waitForURL(/dataverse/, { timeout: 15000 });
    expect(page.url()).toContain('dataverse');
  });

  test('TC007 - Verify password toggle functionality', async ({ page }) => {
    await loginPage.enterPassword(TestData.validCredentials.password);

    const passwordField = page.locator(LoginSelectors.password);
    let inputType = await passwordField.getAttribute('type');
    expect(inputType).toBe('password');

    await loginPage.togglePasswordVisibility();
    inputType = await passwordField.getAttribute('type');
    expect(inputType).toBe('text');
  });

  test('TC008 - Verify forgot password link navigation', async ({ page }) => {
    await loginPage.clickForgotPassword();
    await page.waitForURL(/password/, { timeout: 5000 });
    expect(page.url()).toContain('password');
  });

  test('TC009 - Extract and log all data attributes', async () => {
    const dataAttributes = await loginPage.extractDataAttributes();

    console.log('=== Data Attributes Found ===');
    console.log(JSON.stringify(dataAttributes, null, 2));

    expect(dataAttributes.length).toBeGreaterThan(0);
  });

  test.afterEach(async ({ page }, testInfo) => {
    if (testInfo.status !== testInfo.expectedStatus) {
      await loginPage.takeScreenshot(`failed-${testInfo.title}`);
    }
  });
});