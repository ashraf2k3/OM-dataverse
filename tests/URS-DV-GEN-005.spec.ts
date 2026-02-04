/**
 * Test Specification for URS-DV-GEN-005: Label and Taxonomy Management
 *
 * URS Requirement: The user shall be able to add, update, and manage tags/labels
 * and taxonomies within a data labeling session. There shall be a dedicated space
 * where the user can update and store predefined tags and taxonomies, which can
 * then be applied to sessions.
 *
 * Test Cases:
 * - TC-GEN-005-01: Verify user can create a new label
 * - TC-GEN-005-02: Verify user can update an existing label
 * - TC-GEN-005-03: Verify user can delete a label
 * - TC-GEN-005-04: Verify user can create a new taxonomy
 * - TC-GEN-005-05: Verify user can update an existing taxonomy
 * - TC-GEN-005-06: Verify user can delete a taxonomy
 * - TC-GEN-005-07: Verify predefined labels storage area exists
 * - TC-GEN-005-08: Verify predefined taxonomies storage area exists
 * - TC-GEN-005-09: Verify predefined labels can be applied to session
 * - TC-GEN-005-10: Verify predefined taxonomies can be applied to session
 */

import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/loginPage';
import { TestData } from '../test-data/test-data';
import { LabelTaxonomySelectors, SessionSelectors } from '../selectors';

test.describe('URS-DV-GEN-005: Label and Taxonomy Management', () => {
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

  test('TC-GEN-005-01: Verify user can create a new label', async ({ page }) => {
    // Navigate to labels management
    const predefinedLabels = page.locator(LabelTaxonomySelectors.predefinedLabels);
    await predefinedLabels.click();

    // Create new label
    const labelNameInput = page.locator(LabelTaxonomySelectors.labelNameInput);
    await labelNameInput.fill('Test Label ' + Date.now());

    // Select color
    const colorPicker = page.locator(LabelTaxonomySelectors.labelColorPicker);
    await colorPicker.click();

    // Save
    const saveBtn = page.locator(SessionSelectors.saveBtn);
    await saveBtn.click();

    // Verify label is created
    await expect(predefinedLabels).toContainText('Test Label');
  });

  test('TC-GEN-005-02: Verify user can update an existing label', async ({ page }) => {
    const predefinedLabels = page.locator(LabelTaxonomySelectors.predefinedLabels);
    await predefinedLabels.click();

    // Click on first label to edit
    const labelItem = predefinedLabels.locator('[data-testid="label-item"]').first();
    await labelItem.click();

    // Update label name
    const labelNameInput = page.locator(LabelTaxonomySelectors.labelNameInput);
    await labelNameInput.clear();
    await labelNameInput.fill('Updated Label ' + Date.now());

    // Save
    const saveBtn = page.locator(SessionSelectors.saveBtn);
    await saveBtn.click();

    // Verify label is updated
    await expect(predefinedLabels).toContainText('Updated Label');
  });

  test('TC-GEN-005-03: Verify user can delete a label', async ({ page }) => {
    const predefinedLabels = page.locator(LabelTaxonomySelectors.predefinedLabels);
    await predefinedLabels.click();

    const labelItems = predefinedLabels.locator('[data-testid="label-item"]');
    const initialCount = await labelItems.count();

    // Delete first label
    const deleteBtn = predefinedLabels.locator(SessionSelectors.deleteBtn).first();
    await deleteBtn.click();

    const confirmBtn = page.locator(SessionSelectors.confirmDeleteBtn);
    await confirmBtn.click();

    // Verify label is deleted
    await expect(labelItems).toHaveCount(initialCount - 1);
  });

  test('TC-GEN-005-04: Verify user can create a new taxonomy', async ({ page }) => {
    const predefinedTaxonomies = page.locator(LabelTaxonomySelectors.predefinedTaxonomies);
    await predefinedTaxonomies.click();

    const taxonomyNameInput = page.locator(LabelTaxonomySelectors.taxonomyNameInput);
    await taxonomyNameInput.fill('Test Taxonomy ' + Date.now());

    const saveBtn = page.locator(SessionSelectors.saveBtn);
    await saveBtn.click();

    await expect(predefinedTaxonomies).toContainText('Test Taxonomy');
  });

  test('TC-GEN-005-05: Verify user can update an existing taxonomy', async ({ page }) => {
    const predefinedTaxonomies = page.locator(LabelTaxonomySelectors.predefinedTaxonomies);
    await predefinedTaxonomies.click();

    const taxonomyItem = predefinedTaxonomies.locator('[data-testid="taxonomy-item"]').first();
    await taxonomyItem.click();

    const taxonomyNameInput = page.locator(LabelTaxonomySelectors.taxonomyNameInput);
    await taxonomyNameInput.clear();
    await taxonomyNameInput.fill('Updated Taxonomy ' + Date.now());

    const saveBtn = page.locator(SessionSelectors.saveBtn);
    await saveBtn.click();

    await expect(predefinedTaxonomies).toContainText('Updated Taxonomy');
  });

  test('TC-GEN-005-06: Verify user can delete a taxonomy', async ({ page }) => {
    const predefinedTaxonomies = page.locator(LabelTaxonomySelectors.predefinedTaxonomies);
    await predefinedTaxonomies.click();

    const taxonomyItems = predefinedTaxonomies.locator('[data-testid="taxonomy-item"]');
    const initialCount = await taxonomyItems.count();

    const deleteBtn = predefinedTaxonomies.locator(SessionSelectors.deleteBtn).first();
    await deleteBtn.click();

    const confirmBtn = page.locator(SessionSelectors.confirmDeleteBtn);
    await confirmBtn.click();

    await expect(taxonomyItems).toHaveCount(initialCount - 1);
  });

  test('TC-GEN-005-07: Verify predefined labels storage area exists', async ({ page }) => {
    const predefinedLabels = page.locator(LabelTaxonomySelectors.predefinedLabels);
    await expect(predefinedLabels).toBeVisible();
  });

  test('TC-GEN-005-08: Verify predefined taxonomies storage area exists', async ({ page }) => {
    const predefinedTaxonomies = page.locator(LabelTaxonomySelectors.predefinedTaxonomies);
    await expect(predefinedTaxonomies).toBeVisible();
  });

  test('TC-GEN-005-09: Verify predefined labels can be applied to session', async ({ page }) => {
    // Navigate to a session
    const sessionList = page.locator(SessionSelectors.sessionList);
    await sessionList.first().click();

    // Apply predefined labels
    const applyBtn = page.locator(LabelTaxonomySelectors.applyToSessionBtn);
    await applyBtn.click();

    // Select labels to apply
    const predefinedLabels = page.locator(LabelTaxonomySelectors.predefinedLabels);
    const labelCheckbox = predefinedLabels.locator('input[type="checkbox"]').first();
    await labelCheckbox.check();

    // Confirm
    const confirmBtn = page.locator('button:has-text("Apply")');
    await confirmBtn.click();

    // Verify labels are applied
    const sessionLabels = page.locator('[data-testid="session-labels"]');
    await expect(sessionLabels).not.toBeEmpty();
  });

  test('TC-GEN-005-10: Verify predefined taxonomies can be applied to session', async ({ page }) => {
    const sessionList = page.locator(SessionSelectors.sessionList);
    await sessionList.first().click();

    const applyBtn = page.locator(LabelTaxonomySelectors.applyToSessionBtn);
    await applyBtn.click();

    const predefinedTaxonomies = page.locator(LabelTaxonomySelectors.predefinedTaxonomies);
    const taxonomyCheckbox = predefinedTaxonomies.locator('input[type="checkbox"]').first();
    await taxonomyCheckbox.check();

    const confirmBtn = page.locator('button:has-text("Apply")');
    await confirmBtn.click();

    const sessionTaxonomies = page.locator('[data-testid="session-taxonomies"]');
    await expect(sessionTaxonomies).not.toBeEmpty();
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
