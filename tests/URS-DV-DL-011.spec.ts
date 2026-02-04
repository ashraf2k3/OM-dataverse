/**
 * Test Specification for URS-DV-DL-011: Image Selection and Count
 *
 * URS Requirement: The user shall be able to select one or more images from the grid view
 * to label/tag. The number of images selected should also be displayed.
 *
 * Test Cases:
 * - TC-DL-011-01: Verify single image can be selected
 * - TC-DL-011-02: Verify multiple images can be selected
 * - TC-DL-011-03: Verify selected count is displayed
 * - TC-DL-011-04: Verify count updates when selecting images
 * - TC-DL-011-05: Verify count updates when deselecting images
 * - TC-DL-011-06: Verify Select All functionality
 * - TC-DL-011-07: Verify Deselect All functionality
 * - TC-DL-011-08: Verify checkbox state reflects selection
 * - TC-DL-011-09: Verify selection persists during pagination
 * - TC-DL-011-10: Verify selected images can be tagged/labeled
 */

import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/loginPage';
import { TestData } from '../test-data/test-data';
import { ImageGridSelectors, SessionSelectors, TaggingSelectors } from '../selectors';

test.describe('URS-DV-DL-011: Image Selection and Count', () => {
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

  test('TC-DL-011-01: Verify single image can be selected', async ({ page }) => {
    const imageCard = page.locator(ImageGridSelectors.imageCard).first();
    const checkbox = imageCard.locator(ImageGridSelectors.imageCheckbox);

    await checkbox.check();
    expect(await checkbox.isChecked()).toBeTruthy();
  });

  test('TC-DL-011-02: Verify multiple images can be selected', async ({ page }) => {
    const imageCards = page.locator(ImageGridSelectors.imageCard);
    const count = await imageCards.count();

    if (count >= 2) {
      // Select first two images
      await imageCards.nth(0).locator(ImageGridSelectors.imageCheckbox).check();
      await imageCards.nth(1).locator(ImageGridSelectors.imageCheckbox).check();

      expect(await imageCards.nth(0).locator(ImageGridSelectors.imageCheckbox).isChecked()).toBeTruthy();
      expect(await imageCards.nth(1).locator(ImageGridSelectors.imageCheckbox).isChecked()).toBeTruthy();
    }
  });

  test('TC-DL-011-03: Verify selected count is displayed', async ({ page }) => {
    const selectedCount = page.locator(ImageGridSelectors.selectedCount);
    await expect(selectedCount).toBeVisible();
  });

  test('TC-DL-011-04: Verify count updates when selecting images', async ({ page }) => {
    const selectedCount = page.locator(ImageGridSelectors.selectedCount);
    const initialCount = await selectedCount.textContent();

    // Select first image
    const checkbox = page.locator(ImageGridSelectors.imageCheckbox).first();
    await checkbox.check();

    // Verify count updated
    const newCount = await selectedCount.textContent();
    expect(parseInt(newCount || '0')).toBeGreaterThan(parseInt(initialCount || '0'));
  });

  test('TC-DL-011-05: Verify count updates when deselecting images', async ({ page }) => {
    // Select an image first
    const checkbox = page.locator(ImageGridSelectors.imageCheckbox).first();
    await checkbox.check();

    const selectedCount = page.locator(ImageGridSelectors.selectedCount);
    const countAfterSelect = await selectedCount.textContent();

    // Deselect
    await checkbox.uncheck();

    const countAfterDeselect = await selectedCount.textContent();
    expect(parseInt(countAfterDeselect || '0')).toBeLessThan(parseInt(countAfterSelect || '0'));
  });

  test('TC-DL-011-06: Verify Select All functionality', async ({ page }) => {
    const selectAllBtn = page.locator(ImageGridSelectors.selectAllBtn);
    await selectAllBtn.click();

    // Verify all visible checkboxes are checked
    const checkboxes = page.locator(ImageGridSelectors.imageCheckbox);
    const count = await checkboxes.count();

    for (let i = 0; i < count; i++) {
      expect(await checkboxes.nth(i).isChecked()).toBeTruthy();
    }
  });

  test('TC-DL-011-07: Verify Deselect All functionality', async ({ page }) => {
    // First select all
    const selectAllBtn = page.locator(ImageGridSelectors.selectAllBtn);
    await selectAllBtn.click();

    // Then deselect all
    const deselectAllBtn = page.locator(ImageGridSelectors.deselectAllBtn);
    await deselectAllBtn.click();

    // Verify all checkboxes are unchecked
    const checkboxes = page.locator(ImageGridSelectors.imageCheckbox);
    const count = await checkboxes.count();

    for (let i = 0; i < count; i++) {
      expect(await checkboxes.nth(i).isChecked()).toBeFalsy();
    }
  });

  test('TC-DL-011-08: Verify checkbox state reflects selection', async ({ page }) => {
    const imageCard = page.locator(ImageGridSelectors.imageCard).first();
    const checkbox = imageCard.locator(ImageGridSelectors.imageCheckbox);

    // Initially unchecked
    expect(await checkbox.isChecked()).toBeFalsy();

    // Check
    await checkbox.check();
    expect(await checkbox.isChecked()).toBeTruthy();

    // Uncheck
    await checkbox.uncheck();
    expect(await checkbox.isChecked()).toBeFalsy();
  });

  test('TC-DL-011-09: Verify selection persists during pagination', async ({ page }) => {
    // Select first image
    const checkbox = page.locator(ImageGridSelectors.imageCheckbox).first();
    await checkbox.check();

    const selectedCount = page.locator(ImageGridSelectors.selectedCount);
    const countBefore = await selectedCount.textContent();

    // Navigate to next page and back
    const nextBtn = page.locator('[data-testid="next-page"]');
    if (await nextBtn.isEnabled()) {
      await nextBtn.click();
      await page.goBack();

      // Verify selection persists
      expect(await checkbox.isChecked()).toBeTruthy();
      const countAfter = await selectedCount.textContent();
      expect(countAfter).toBe(countBefore);
    }
  });

  test('TC-DL-011-10: Verify selected images can be tagged/labeled', async ({ page }) => {
    // Select images
    const checkbox = page.locator(ImageGridSelectors.imageCheckbox).first();
    await checkbox.check();

    // Open tagging panel
    const tagPanel = page.locator(TaggingSelectors.tagPanel);
    const availableLabels = page.locator(TaggingSelectors.availableLabels);

    // Select a label
    const labelCheckbox = availableLabels.locator(TaggingSelectors.labelCheckbox).first();
    if (await labelCheckbox.isVisible()) {
      await labelCheckbox.check();

      // Apply tags
      const applyBtn = page.locator(TaggingSelectors.applyTagsBtn);
      await applyBtn.click();

      // Verify tag applied
      const appliedTags = page.locator(TaggingSelectors.appliedTags);
      await expect(appliedTags.first()).toBeVisible();
    }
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
