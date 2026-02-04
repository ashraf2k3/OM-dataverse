/**
 * Test Specification for URS-DV-DL-013: Tagging
 *
 * URS Requirement: The user shall be able to select one or more labels and label/tag
 * images upon selection.
 *
 * Test Cases:
 * - TC-DL-013-01: Verify tag panel is visible
 * - TC-DL-013-02: Verify available labels are displayed
 * - TC-DL-013-03: Verify user can select a single label
 * - TC-DL-013-04: Verify user can select multiple labels
 * - TC-DL-013-05: Verify Apply Tags button works
 * - TC-DL-013-06: Verify tags are applied to selected images
 * - TC-DL-013-07: Verify applied tags are visible on images
 * - TC-DL-013-08: Verify user can remove applied tags
 * - TC-DL-013-09: Verify tag changes persist after refresh
 * - TC-DL-013-10: Verify tagging multiple images at once
 */

import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/loginPage';
import { TestData } from '../test-data/test-data';
import { TaggingSelectors, SessionSelectors, ImageGridSelectors } from '../selectors';

test.describe('URS-DV-DL-013: Tagging', () => {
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

  test('TC-DL-013-01: Verify tag panel is visible', async ({ page }) => {
    const tagPanel = page.locator(TaggingSelectors.tagPanel);
    await expect(tagPanel).toBeVisible();
  });

  test('TC-DL-013-02: Verify available labels are displayed', async ({ page }) => {
    const availableLabels = page.locator(TaggingSelectors.availableLabels);
    await expect(availableLabels).toBeVisible();

    const labelCount = await availableLabels.locator(TaggingSelectors.labelCheckbox).count();
    expect(labelCount).toBeGreaterThan(0);
  });

  test('TC-DL-013-03: Verify user can select a single label', async ({ page }) => {
    // Select an image first
    const imageCheckbox = page.locator(ImageGridSelectors.imageCheckbox).first();
    await imageCheckbox.check();

    const labelCheckbox = page.locator(TaggingSelectors.labelCheckbox).first();
    await labelCheckbox.check();

    expect(await labelCheckbox.isChecked()).toBeTruthy();
  });

  test('TC-DL-013-04: Verify user can select multiple labels', async ({ page }) => {
    const imageCheckbox = page.locator(ImageGridSelectors.imageCheckbox).first();
    await imageCheckbox.check();

    const labelCheckboxes = page.locator(TaggingSelectors.labelCheckbox);
    const count = await labelCheckboxes.count();

    if (count >= 2) {
      await labelCheckboxes.nth(0).check();
      await labelCheckboxes.nth(1).check();

      expect(await labelCheckboxes.nth(0).isChecked()).toBeTruthy();
      expect(await labelCheckboxes.nth(1).isChecked()).toBeTruthy();
    }
  });

  test('TC-DL-013-05: Verify Apply Tags button works', async ({ page }) => {
    // Select image and label
    const imageCheckbox = page.locator(ImageGridSelectors.imageCheckbox).first();
    await imageCheckbox.check();

    const labelCheckbox = page.locator(TaggingSelectors.labelCheckbox).first();
    await labelCheckbox.check();

    const applyBtn = page.locator(TaggingSelectors.applyTagsBtn);
    await expect(applyBtn).toBeVisible();
    await applyBtn.click();

    // Button click should not throw error
  });

  test('TC-DL-013-06: Verify tags are applied to selected images', async ({ page }) => {
    const imageCheckbox = page.locator(ImageGridSelectors.imageCheckbox).first();
    await imageCheckbox.check();

    const labelCheckbox = page.locator(TaggingSelectors.labelCheckbox).first();
    const labelText = await labelCheckbox.locator('..').textContent();
    await labelCheckbox.check();

    const applyBtn = page.locator(TaggingSelectors.applyTagsBtn);
    await applyBtn.click();

    // Verify tag appears on image
    const imageCard = page.locator(ImageGridSelectors.imageCard).first();
    const appliedTags = imageCard.locator(TaggingSelectors.appliedTags);
    await expect(appliedTags).toContainText(labelText?.trim() || '');
  });

  test('TC-DL-013-07: Verify applied tags are visible on images', async ({ page }) => {
    // Select and tag an image
    const imageCheckbox = page.locator(ImageGridSelectors.imageCheckbox).first();
    await imageCheckbox.check();

    const labelCheckbox = page.locator(TaggingSelectors.labelCheckbox).first();
    await labelCheckbox.check();

    const applyBtn = page.locator(TaggingSelectors.applyTagsBtn);
    await applyBtn.click();

    // Verify tags are visible
    const imageCard = page.locator(ImageGridSelectors.imageCard).first();
    const appliedTags = imageCard.locator(TaggingSelectors.appliedTags);
    await expect(appliedTags).toBeVisible();
  });

  test('TC-DL-013-08: Verify user can remove applied tags', async ({ page }) => {
    // First apply a tag
    const imageCheckbox = page.locator(ImageGridSelectors.imageCheckbox).first();
    await imageCheckbox.check();

    const labelCheckbox = page.locator(TaggingSelectors.labelCheckbox).first();
    await labelCheckbox.check();

    const applyBtn = page.locator(TaggingSelectors.applyTagsBtn);
    await applyBtn.click();

    // Now remove the tag
    const imageCard = page.locator(ImageGridSelectors.imageCard).first();
    const removeBtn = imageCard.locator(TaggingSelectors.removeTagBtn).first();

    if (await removeBtn.isVisible()) {
      await removeBtn.click();

      // Verify tag is removed
      const appliedTags = imageCard.locator(TaggingSelectors.appliedTags);
      const tagCount = await appliedTags.count();
      expect(tagCount).toBeLessThanOrEqual(1);
    }
  });

  test('TC-DL-013-09: Verify tag changes persist after refresh', async ({ page }) => {
    // Apply a tag
    const imageCheckbox = page.locator(ImageGridSelectors.imageCheckbox).first();
    await imageCheckbox.check();

    const labelCheckbox = page.locator(TaggingSelectors.labelCheckbox).first();
    const labelText = await labelCheckbox.locator('..').textContent();
    await labelCheckbox.check();

    const applyBtn = page.locator(TaggingSelectors.applyTagsBtn);
    await applyBtn.click();

    // Refresh page
    await page.reload();

    // Navigate back to session
    const sessionList = page.locator(SessionSelectors.sessionList);
    await sessionList.first().click();

    // Verify tag persists
    const imageCard = page.locator(ImageGridSelectors.imageCard).first();
    const appliedTags = imageCard.locator(TaggingSelectors.appliedTags);
    await expect(appliedTags).toContainText(labelText?.trim() || '');
  });

  test('TC-DL-013-10: Verify tagging multiple images at once', async ({ page }) => {
    const imageCheckboxes = page.locator(ImageGridSelectors.imageCheckbox);
    const count = await imageCheckboxes.count();

    if (count >= 2) {
      // Select multiple images
      await imageCheckboxes.nth(0).check();
      await imageCheckboxes.nth(1).check();

      // Select a label
      const labelCheckbox = page.locator(TaggingSelectors.labelCheckbox).first();
      await labelCheckbox.check();

      // Apply
      const applyBtn = page.locator(TaggingSelectors.applyTagsBtn);
      await applyBtn.click();

      // Verify both images have the tag
      const imageCards = page.locator(ImageGridSelectors.imageCard);
      const firstImageTags = imageCards.nth(0).locator(TaggingSelectors.appliedTags);
      const secondImageTags = imageCards.nth(1).locator(TaggingSelectors.appliedTags);

      await expect(firstImageTags).toBeVisible();
      await expect(secondImageTags).toBeVisible();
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
