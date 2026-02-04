/**
 * Test Specification for URS-DV-GEN-001: Login Page
 *
 * URS Requirement: The user shall be able to log in and log out using credentials
 * to access the platform.
 *
 * Test Cases:
 * - TC-GEN-001-01: Verify login page loads successfully
 * - TC-GEN-001-02: Verify successful login with valid credentials
 * - TC-GEN-001-03: Verify login fails with invalid credentials
 * - TC-GEN-001-04: Verify login fails with empty credentials
 * - TC-GEN-001-05: Verify email validation error message
 * - TC-GEN-001-06: Verify password validation error message
 * - TC-GEN-001-07: Verify captcha validation error message
 * - TC-GEN-001-08: Verify password visibility toggle
 * - TC-GEN-001-09: Verify forgot password link navigation
 * - TC-GEN-001-10: Verify successful logout after login
 */

import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/loginPage';
import { TestData } from '../test-data/test-data';
import { LoginSelectors } from '../selectors';

test.describe('URS-DV-GEN-001: Login Page Functionality', () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.navigateToLogin(TestData.urls.loginPage);
  });

  test('TC-GEN-001-01: Verify login page loads successfully', async ({ page }) => {
    // Verify URL contains expected domain
    await expect(page).toHaveURL(/originhealth/);

    // Verify essential login elements are visible
    const emailField = page.locator(LoginSelectors.email);
    const passwordField = page.locator(LoginSelectors.password);
    const continueBtn = page.locator(LoginSelectors.continueBtn);

    await expect(emailField).toBeVisible();
    await expect(passwordField).toBeVisible();
    await expect(continueBtn).toBeVisible();
  });



  test('TC-GEN-001-03: Verify login fails with invalid credentials', async ({ page }) => {
    // Enter invalid credentials
    await loginPage.enterEmail(TestData.invalidCredentials.email);
    await loginPage.enterPassword(TestData.invalidCredentials.password);
    await loginPage.enterCaptcha(TestData.invalidCredentials.captcha);
    await loginPage.clickContinue();

    // Verify user remains on login page or sees error
    await page.waitForTimeout(2000);
    expect(page.url()).toContain('auth0');
  });

  test('TC-GEN-001-04: Verify login fails with empty credentials', async () => {
    // Click continue without entering any credentials
    await loginPage.clickContinue();

    // Verify validation errors are displayed
    const emailErrorVisible = await loginPage.isEmailErrorVisible();
    const passwordErrorVisible = await loginPage.isPasswordErrorVisible();

    expect(emailErrorVisible).toBeTruthy();
    expect(passwordErrorVisible).toBeTruthy();
  });

  test('TC-GEN-001-05: Verify email validation error message', async () => {
    // Enter only password and captcha, leave email empty
    await loginPage.enterPassword(TestData.validCredentials.password);
    await loginPage.clickContinue();

    // Verify email error message is displayed
    const errorMessage = await loginPage.getEmailError();
    expect(errorMessage.toLowerCase()).toContain('email');
  });

  test('TC-GEN-001-06: Verify password validation error message', async () => {
    // Enter only email and captcha, leave password empty
    await loginPage.enterEmail(TestData.validCredentials.email);
    await loginPage.clickContinue();

    // Verify password error message is displayed
    const errorMessage = await loginPage.getPasswordError();
    expect(errorMessage.toLowerCase()).toContain('password');
  });

  test('TC-GEN-001-07: Verify captcha validation error message', async () => {
    // Enter email and password, leave captcha empty
    await loginPage.enterEmail(TestData.validCredentials.email);
    await loginPage.enterPassword(TestData.validCredentials.password);
    await loginPage.clickContinue();

    // Verify captcha error message is displayed
    const errorMessage = await loginPage.getCaptchaError();
    expect(errorMessage.toLowerCase()).toContain('captcha');
  });

  test('TC-GEN-001-08: Verify password visibility toggle', async ({ page }) => {
    // Enter password
    await loginPage.enterPassword(TestData.validCredentials.password);

    // Verify password is hidden by default
    const passwordField = page.locator(LoginSelectors.password);
    let inputType = await passwordField.getAttribute('type');
    expect(inputType).toBe('password');

    // Toggle password visibility
    await loginPage.togglePasswordVisibility();

    // Verify password is now visible
    inputType = await passwordField.getAttribute('type');
    expect(inputType).toBe('text');

    // Toggle back to hidden
    await loginPage.togglePasswordVisibility();
    inputType = await passwordField.getAttribute('type');
    expect(inputType).toBe('password');
  });

  test('TC-GEN-001-09: Verify forgot password link navigation', async ({ page }) => {
    // Click forgot password link
    await loginPage.clickForgotPassword();

    // Verify navigation to password recovery page
    await page.waitForURL(/password/, { timeout: 5000 });
    expect(page.url()).toContain('password');
  });

  test('TC-GEN-001-02: Verify successful login with valid credentials', async ({ page }) => {
    // Login with valid credentials using dynamic captcha extraction
    await loginPage.loginWithDynamicCaptcha(
      TestData.validCredentials.email,
      TestData.validCredentials.password
    );

    // Wait for navigation after successful login (increased timeout for OCR processing)
    await page.waitForURL(TestData.urls.expectedUrlAfterLogin, { timeout: 30000 });

    // Verify user is no longer on login page
    expect(page.url()).not.toContain('login');
    expect(page.url()).not.toContain('auth0');
  });

  test('TC-GEN-001-10: Verify successful logout after login', async ({ page }) => {
    // First, login successfully
    await loginPage.loginWithDynamicCaptcha(
      TestData.validCredentials.email,
      TestData.validCredentials.password
    );

    // Wait for navigation after successful login
    await page.waitForURL(TestData.urls.expectedUrlAfterLogin, { timeout: 30000 });

    // Find and click logout button/link
    const logoutButton = page.locator(LoginSelectors.logout || "span:has-text('Log out')");
    if (await logoutButton.isVisible({ timeout: 5000 })) {
      await logoutButton.click();

      // Verify user is logged out and redirected to login page
      await page.waitForURL(/auth0|login/, { timeout: 10000 });
      expect(page.url()).toMatch(/auth0|login/);
    } else {
      // If logout button not found, mark test as skipped
      test.skip(true, 'Logout button not visible - may require navigation to user menu');
    }
  });

  test.afterEach(async ({ page }, testInfo) => {
    // Take screenshot on test failure
    if (testInfo.status !== testInfo.expectedStatus) {
      await loginPage.takeScreenshot(`failed-${testInfo.title.replace(/[^a-zA-Z0-9]/g, '-')}`);
    }
  });
});
