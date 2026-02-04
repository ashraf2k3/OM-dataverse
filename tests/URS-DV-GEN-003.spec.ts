/**
 * Test Specification for URS-DV-GEN-003: Session Types
 *
 * URS Requirement: The user shall be able to label, annotate, measure images
 * and evaluate images using checklist.
 *
 * Test Cases:
 * - TC-GEN-003-01: Verify labelling session type is available
 * - TC-GEN-003-02: Verify annotation session type is available
 * - TC-GEN-003-03: Verify measurement session type is available
 * - TC-GEN-003-04: Verify checklist evaluation session type is available
 * - TC-GEN-003-05: Verify user can create a labelling session
 * - TC-GEN-003-06: Verify user can create an annotation session
 * - TC-GEN-003-07: Verify user can create a measurement session
 * - TC-GEN-003-08: Verify user can create a checklist session
 */

import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/loginPage';
import { TestData } from '../test-data/test-data';
import { SessionSelectors } from '../selectors';

test.describe('URS-DV-GEN-003: Session Types', () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.navigateToLogin(TestData.urls.loginPage);
    await loginPage.loginWithDynamicCaptcha(
      TestData.validCredentials.email,
      TestData.validCredentials.password
    );
    await page.waitForURL(/dataverse/, { timeout: 15000 });
  });

  test('TC-GEN-003-01: Verify labelling session type is available', async ({ page }) => {
    // Navigate to create session
    const createSessionBtn = page.locator(SessionSelectors.createSessionBtn);
    await createSessionBtn.click();

    // Check session type dropdown
    const sessionTypeDropdown = page.locator(SessionSelectors.sessionTypeDropdown);
    await sessionTypeDropdown.click();

    // Verify labelling option exists
    const labellingOption = page.locator(SessionSelectors.labellingType);
    await expect(labellingOption).toBeVisible();
  });

  test('TC-GEN-003-02: Verify annotation session type is available', async ({ page }) => {
    const createSessionBtn = page.locator(SessionSelectors.createSessionBtn);
    await createSessionBtn.click();

    const sessionTypeDropdown = page.locator(SessionSelectors.sessionTypeDropdown);
    await sessionTypeDropdown.click();

    const annotationOption = page.locator(SessionSelectors.annotationType);
    await expect(annotationOption).toBeVisible();
  });

  test('TC-GEN-003-03: Verify measurement session type is available', async ({ page }) => {
    const createSessionBtn = page.locator(SessionSelectors.createSessionBtn);
    await createSessionBtn.click();

    const sessionTypeDropdown = page.locator(SessionSelectors.sessionTypeDropdown);
    await sessionTypeDropdown.click();

    const measurementOption = page.locator(SessionSelectors.measurementType);
    await expect(measurementOption).toBeVisible();
  });

  test('TC-GEN-003-04: Verify checklist evaluation session type is available', async ({ page }) => {
    const createSessionBtn = page.locator(SessionSelectors.createSessionBtn);
    await createSessionBtn.click();

    const sessionTypeDropdown = page.locator(SessionSelectors.sessionTypeDropdown);
    await sessionTypeDropdown.click();

    const checklistOption = page.locator(SessionSelectors.checklistType);
    await expect(checklistOption).toBeVisible();
  });

  test('TC-GEN-003-05: Verify user can create a labelling session', async ({ page }) => {
    const createSessionBtn = page.locator(SessionSelectors.createSessionBtn);
    await createSessionBtn.click();

    // Select labelling type
    const sessionTypeDropdown = page.locator(SessionSelectors.sessionTypeDropdown);
    await sessionTypeDropdown.selectOption({ label: 'Labelling' });

    // Enter session name
    const sessionNameInput = page.locator(SessionSelectors.sessionNameInput);
    await sessionNameInput.fill('Labelling Session ' + Date.now());

    // Save
    const saveBtn = page.locator(SessionSelectors.saveBtn);
    await saveBtn.click();

    // Verify session created
    const sessionList = page.locator(SessionSelectors.sessionList);
    await expect(sessionList).toContainText('Labelling Session');
  });

  test('TC-GEN-003-06: Verify user can create an annotation session', async ({ page }) => {
    const createSessionBtn = page.locator(SessionSelectors.createSessionBtn);
    await createSessionBtn.click();

    const sessionTypeDropdown = page.locator(SessionSelectors.sessionTypeDropdown);
    await sessionTypeDropdown.selectOption({ label: 'Annotation' });

    const sessionNameInput = page.locator(SessionSelectors.sessionNameInput);
    await sessionNameInput.fill('Annotation Session ' + Date.now());

    const saveBtn = page.locator(SessionSelectors.saveBtn);
    await saveBtn.click();

    const sessionList = page.locator(SessionSelectors.sessionList);
    await expect(sessionList).toContainText('Annotation Session');
  });

  test('TC-GEN-003-07: Verify user can create a measurement session', async ({ page }) => {
    const createSessionBtn = page.locator(SessionSelectors.createSessionBtn);
    await createSessionBtn.click();

    const sessionTypeDropdown = page.locator(SessionSelectors.sessionTypeDropdown);
    await sessionTypeDropdown.selectOption({ label: 'Measurement' });

    const sessionNameInput = page.locator(SessionSelectors.sessionNameInput);
    await sessionNameInput.fill('Measurement Session ' + Date.now());

    const saveBtn = page.locator(SessionSelectors.saveBtn);
    await saveBtn.click();

    const sessionList = page.locator(SessionSelectors.sessionList);
    await expect(sessionList).toContainText('Measurement Session');
  });

  test('TC-GEN-003-08: Verify user can create a checklist session', async ({ page }) => {
    const createSessionBtn = page.locator(SessionSelectors.createSessionBtn);
    await createSessionBtn.click();

    const sessionTypeDropdown = page.locator(SessionSelectors.sessionTypeDropdown);
    await sessionTypeDropdown.selectOption({ label: 'Checklist' });

    const sessionNameInput = page.locator(SessionSelectors.sessionNameInput);
    await sessionNameInput.fill('Checklist Session ' + Date.now());

    const saveBtn = page.locator(SessionSelectors.saveBtn);
    await saveBtn.click();

    const sessionList = page.locator(SessionSelectors.sessionList);
    await expect(sessionList).toContainText('Checklist Session');
  });

  test.afterEach(async ({ page }, testInfo) => {
    if (testInfo.status !== testInfo.expectedStatus) {
      await page.screenshot({
        path: `screenshots/failed-${testInfo.title.replace(/[^a-zA-Z0-9]/g, '-')}-${Date.now()}.png`,
        fullPage: true
      });
    }
  });
});
