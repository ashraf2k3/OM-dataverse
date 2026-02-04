/**
 * Test Specification for URS-DV-GEN-006: Structures (Checklists)
 *
 * URS Requirement: The user shall be able to create/update checklist that allows
 * user to visually inspect the image and mark or unmark checklist items based on
 * their observations.
 *
 * Test Cases:
 * - TC-GEN-006-01: Verify user can create a new checklist
 * - TC-GEN-006-02: Verify user can add items to a checklist
 * - TC-GEN-006-03: Verify user can update checklist items
 * - TC-GEN-006-04: Verify user can delete checklist items
 * - TC-GEN-006-05: Verify user can mark checklist items during image inspection
 * - TC-GEN-006-06: Verify user can unmark checklist items
 * - TC-GEN-006-07: Verify checklist state persists after navigation
 * - TC-GEN-006-08: Verify checklist can be associated with a session
 */

import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/loginPage';
import { TestData } from '../test-data/test-data';
import { StructuresSelectors, SessionSelectors } from '../selectors';

test.describe('URS-DV-GEN-006: Structures (Checklists)', () => {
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

  test('TC-GEN-006-01: Verify user can create a new checklist', async ({ page }) => {
    // Navigate to checklist management
    const checklistContainer = page.locator(StructuresSelectors.checklistContainer);
    await checklistContainer.click();

    // Create new checklist
    const addItemBtn = page.locator(StructuresSelectors.addChecklistItemBtn);
    await addItemBtn.click();

    const itemInput = page.locator(StructuresSelectors.checklistItemInput);
    await itemInput.fill('Initial checklist item');

    const updateBtn = page.locator(StructuresSelectors.updateChecklistBtn);
    await updateBtn.click();

    await expect(checklistContainer).toContainText('Initial checklist item');
  });

  test('TC-GEN-006-02: Verify user can add items to a checklist', async ({ page }) => {
    const checklistContainer = page.locator(StructuresSelectors.checklistContainer);
    await checklistContainer.click();

    const checkboxes = checklistContainer.locator(StructuresSelectors.checklistItemCheckbox);
    const initialCount = await checkboxes.count();

    // Add new item
    const addItemBtn = page.locator(StructuresSelectors.addChecklistItemBtn);
    await addItemBtn.click();

    const itemInput = page.locator(StructuresSelectors.checklistItemInput);
    await itemInput.fill('New checklist item ' + Date.now());

    const updateBtn = page.locator(StructuresSelectors.updateChecklistBtn);
    await updateBtn.click();

    await expect(checkboxes).toHaveCount(initialCount + 1);
  });

  test('TC-GEN-006-03: Verify user can update checklist items', async ({ page }) => {
    const checklistContainer = page.locator(StructuresSelectors.checklistContainer);
    await checklistContainer.click();

    // Click on first item to edit
    const firstItem = checklistContainer.locator('[data-testid="checklist-item"]').first();
    await firstItem.dblclick();

    const itemInput = page.locator(StructuresSelectors.checklistItemInput);
    await itemInput.clear();
    await itemInput.fill('Updated checklist item ' + Date.now());

    const updateBtn = page.locator(StructuresSelectors.updateChecklistBtn);
    await updateBtn.click();

    await expect(checklistContainer).toContainText('Updated checklist item');
  });

  test('TC-GEN-006-04: Verify user can delete checklist items', async ({ page }) => {
    const checklistContainer = page.locator(StructuresSelectors.checklistContainer);
    await checklistContainer.click();

    const items = checklistContainer.locator('[data-testid="checklist-item"]');
    const initialCount = await items.count();

    // Delete first item
    const deleteBtn = checklistContainer.locator(SessionSelectors.deleteBtn).first();
    await deleteBtn.click();

    const confirmBtn = page.locator(SessionSelectors.confirmDeleteBtn);
    await confirmBtn.click();

    await expect(items).toHaveCount(initialCount - 1);
  });

  test('TC-GEN-006-05: Verify user can mark checklist items during image inspection', async ({ page }) => {
    // Navigate to an image in checklist mode
    const sessionList = page.locator(SessionSelectors.sessionList);
    await sessionList.first().click();

    // Open checklist panel
    const checklistContainer = page.locator(StructuresSelectors.checklistContainer);
    await expect(checklistContainer).toBeVisible();

    // Mark first checkbox
    const checkbox = page.locator(StructuresSelectors.checklistItemCheckbox).first();
    await checkbox.check();

    expect(await checkbox.isChecked()).toBeTruthy();
  });

  test('TC-GEN-006-06: Verify user can unmark checklist items', async ({ page }) => {
    const sessionList = page.locator(SessionSelectors.sessionList);
    await sessionList.first().click();

    const checklistContainer = page.locator(StructuresSelectors.checklistContainer);
    await expect(checklistContainer).toBeVisible();

    // First mark the checkbox
    const checkbox = page.locator(StructuresSelectors.checklistItemCheckbox).first();
    await checkbox.check();
    expect(await checkbox.isChecked()).toBeTruthy();

    // Then unmark it
    await checkbox.uncheck();
    expect(await checkbox.isChecked()).toBeFalsy();
  });

  test('TC-GEN-006-07: Verify checklist state persists after navigation', async ({ page }) => {
    const sessionList = page.locator(SessionSelectors.sessionList);
    await sessionList.first().click();

    // Mark checkbox
    const checkbox = page.locator(StructuresSelectors.checklistItemCheckbox).first();
    await checkbox.check();

    // Navigate away and back
    await page.goBack();
    await sessionList.first().click();

    // Verify checkbox is still checked
    const checkboxAfterNav = page.locator(StructuresSelectors.checklistItemCheckbox).first();
    expect(await checkboxAfterNav.isChecked()).toBeTruthy();
  });

  test('TC-GEN-006-08: Verify checklist can be associated with a session', async ({ page }) => {
    const sessionList = page.locator(SessionSelectors.sessionList);
    await sessionList.first().click();

    const checklistContainer = page.locator(StructuresSelectors.checklistContainer);
    await expect(checklistContainer).toBeVisible();

    // Verify checklist has items
    const checkboxes = checklistContainer.locator(StructuresSelectors.checklistItemCheckbox);
    const count = await checkboxes.count();
    expect(count).toBeGreaterThan(0);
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
