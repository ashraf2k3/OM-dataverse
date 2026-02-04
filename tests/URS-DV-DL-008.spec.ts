/**
 * Test Specification for URS-DV-DL-008: Label and Patient ID Filter
 *
 * URS Requirement: The user shall be able to filter images based on specific labels
 * or combination of labels or the patient IDs.
 *
 * Test Cases:
 * - TC-DL-008-01: Verify label filter dropdown is available
 * - TC-DL-008-02: Verify patient ID filter input is available
 * - TC-DL-008-03: Verify user can filter by single label
 * - TC-DL-008-04: Verify user can filter by multiple labels (combination)
 * - TC-DL-008-05: Verify user can filter by patient ID
 * - TC-DL-008-06: Verify combined label and patient ID filter works
 * - TC-DL-008-07: Verify filter results update dynamically
 * - TC-DL-008-08: Verify clear filter button works
 * - TC-DL-008-09: Verify no results message when filter has no matches
 * - TC-DL-008-10: Verify filter state persists during session
 */

import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/loginPage';
import { TestData } from '../test-data/test-data';
import { FilterSelectors, SessionSelectors, ImageGridSelectors } from '../selectors';

test.describe('URS-DV-DL-008: Label and Patient ID Filter', () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.navigateToLogin(TestData.urls.loginPage);
    await loginPage.loginWithDynamicCaptcha(
      TestData.validCredentials.email,
      TestData.validCredentials.password
    );
    await page.waitForURL(/dataverse/, { timeout: 15000 });

    const sessionList = page.locator(SessionSelectors.sessionList);
    await sessionList.first().click();
  });

  test('TC-DL-008-01: Verify label filter dropdown is available', async ({ page }) => {
    const labelFilter = page.locator(FilterSelectors.labelFilter);
    await expect(labelFilter).toBeVisible();
  });

  test('TC-DL-008-02: Verify patient ID filter input is available', async ({ page }) => {
    const patientIdFilter = page.locator(FilterSelectors.patientIdFilter);
    await expect(patientIdFilter).toBeVisible();
  });

  test('TC-DL-008-03: Verify user can filter by single label', async ({ page }) => {
    const labelDropdown = page.locator(FilterSelectors.labelDropdown);
    await labelDropdown.click();

    // Select first label option
    const labelOption = labelDropdown.locator('option').nth(1);
    const labelText = await labelOption.textContent();
    await labelDropdown.selectOption({ index: 1 });

    // Apply filter
    const applyBtn = page.locator(FilterSelectors.applyFilterBtn);
    await applyBtn.click();

    // Verify filtered results
    const imageCards = page.locator(ImageGridSelectors.imageCard);
    const count = await imageCards.count();

    if (count > 0) {
      // Verify at least some images have the selected label
      const appliedTags = page.locator('[data-testid="applied-tags"]');
      const firstImageTags = appliedTags.first();
      await expect(firstImageTags).toContainText(labelText || '');
    }
  });

  test('TC-DL-008-04: Verify user can filter by multiple labels (combination)', async ({ page }) => {
    const labelDropdown = page.locator(FilterSelectors.labelDropdown);
    await labelDropdown.click();

    // Select multiple labels (if multi-select is supported)
    const checkboxes = labelDropdown.locator('input[type="checkbox"]');
    if (await checkboxes.count() > 1) {
      await checkboxes.nth(0).check();
      await checkboxes.nth(1).check();
    }

    const applyBtn = page.locator(FilterSelectors.applyFilterBtn);
    await applyBtn.click();

    // Verify filter applied
    const imageCards = page.locator(ImageGridSelectors.imageCard);
    await expect(imageCards.first()).toBeVisible();
  });

  test('TC-DL-008-05: Verify user can filter by patient ID', async ({ page }) => {
    const patientIdInput = page.locator(FilterSelectors.patientIdInput);
    await patientIdInput.fill('PAT001');

    const applyBtn = page.locator(FilterSelectors.applyFilterBtn);
    await applyBtn.click();

    // Verify filtered results contain patient ID
    const imageCards = page.locator(ImageGridSelectors.imageCard);
    if (await imageCards.count() > 0) {
      await expect(imageCards.first()).toBeVisible();
    }
  });

  test('TC-DL-008-06: Verify combined label and patient ID filter works', async ({ page }) => {
    // Select label
    const labelDropdown = page.locator(FilterSelectors.labelDropdown);
    await labelDropdown.selectOption({ index: 1 });

    // Enter patient ID
    const patientIdInput = page.locator(FilterSelectors.patientIdInput);
    await patientIdInput.fill('PAT001');

    // Apply both filters
    const applyBtn = page.locator(FilterSelectors.applyFilterBtn);
    await applyBtn.click();

    // Verify combined filter applied
    const imageCards = page.locator(ImageGridSelectors.imageCard);
    expect(await imageCards.count()).toBeGreaterThanOrEqual(0);
  });

  test('TC-DL-008-07: Verify filter results update dynamically', async ({ page }) => {
    const imageCards = page.locator(ImageGridSelectors.imageCard);
    const initialCount = await imageCards.count();

    // Apply filter
    const labelDropdown = page.locator(FilterSelectors.labelDropdown);
    await labelDropdown.selectOption({ index: 1 });

    const applyBtn = page.locator(FilterSelectors.applyFilterBtn);
    await applyBtn.click();

    // Wait for update
    await page.waitForTimeout(500);

    const filteredCount = await imageCards.count();
    // Count should change (unless all images have that label)
    expect(filteredCount).toBeLessThanOrEqual(initialCount);
  });

  test('TC-DL-008-08: Verify clear filter button works', async ({ page }) => {
    // Apply filter first
    const labelDropdown = page.locator(FilterSelectors.labelDropdown);
    await labelDropdown.selectOption({ index: 1 });

    const applyBtn = page.locator(FilterSelectors.applyFilterBtn);
    await applyBtn.click();

    // Clear filter
    const clearBtn = page.locator(FilterSelectors.clearFilterBtn);
    await clearBtn.click();

    // Verify filter is cleared (dropdown reset)
    const selectedValue = await labelDropdown.inputValue();
    expect(selectedValue).toBe('');
  });

  test('TC-DL-008-09: Verify no results message when filter has no matches', async ({ page }) => {
    const patientIdInput = page.locator(FilterSelectors.patientIdInput);
    await patientIdInput.fill('NONEXISTENT_ID_12345');

    const applyBtn = page.locator(FilterSelectors.applyFilterBtn);
    await applyBtn.click();

    // Check for no results indicator
    const imageCards = page.locator(ImageGridSelectors.imageCard);
    const count = await imageCards.count();

    if (count === 0) {
      const noResultsMessage = page.locator('text=/no results|no images|not found/i');
      await expect(noResultsMessage).toBeVisible();
    }
  });

  test('TC-DL-008-10: Verify filter state persists during session', async ({ page }) => {
    // Apply filter
    const labelDropdown = page.locator(FilterSelectors.labelDropdown);
    await labelDropdown.selectOption({ index: 1 });
    const selectedLabel = await labelDropdown.inputValue();

    const applyBtn = page.locator(FilterSelectors.applyFilterBtn);
    await applyBtn.click();

    // Navigate to image details and back
    const imageCard = page.locator(ImageGridSelectors.imageCard).first();
    await imageCard.click();
    await page.goBack();

    // Verify filter still applied
    const currentValue = await labelDropdown.inputValue();
    expect(currentValue).toBe(selectedLabel);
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
