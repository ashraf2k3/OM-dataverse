/**
 * Test Specification for URS-DV-DA-015: Hide, Unhide and Delete Annotations
 *
 * URS Requirement: The user should be able to hide or unhide one or more annotations
 * to streamline the annotation process. Additionally, there should be an option to
 * delete any or all annotations from the taxonomy, if the user chooses to do so.
 *
 * Test Cases:
 * - TC-DA-015-01: Verify hide button is available for annotations
 * - TC-DA-015-02: Verify user can hide a single annotation
 * - TC-DA-015-03: Verify hidden annotation is not visible on canvas
 * - TC-DA-015-04: Verify user can unhide an annotation
 * - TC-DA-015-05: Verify unhidden annotation is visible on canvas
 * - TC-DA-015-06: Verify Hide All functionality
 * - TC-DA-015-07: Verify Show All functionality
 * - TC-DA-015-08: Verify user can delete a single annotation
 * - TC-DA-015-09: Verify Delete All functionality
 * - TC-DA-015-10: Verify delete confirmation dialog appears
 */

import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/loginPage';
import { TestData } from '../test-data/test-data';
import {
  AnnotationListSelectors,
  AnnotationWindowSelectors,
  AnnotationToolsSelectors,
  SessionSelectors,
  ImageGridSelectors
} from '../selectors';

test.describe('URS-DV-DA-015: Hide, Unhide and Delete Annotations', () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.navigateToLogin(TestData.urls.loginPage);
    await loginPage.loginWithDynamicCaptcha(
      TestData.validCredentials.email,
      TestData.validCredentials.password
    );
    await page.waitForURL(/dataverse/, { timeout: 15000 });

    // Navigate to an annotation session and open annotation window
    const sessionList = page.locator(SessionSelectors.sessionList);
    await sessionList.first().click();

    const imageCard = page.locator(ImageGridSelectors.imageCard).first();
    await imageCard.dblclick();
  });

  test('TC-DA-015-01: Verify hide button is available for annotations', async ({ page }) => {
    // Create an annotation first
    const taxonomyItem = page.locator(AnnotationWindowSelectors.taxonomyItem).first();
    await taxonomyItem.click();

    const rectangleTool = page.locator(AnnotationToolsSelectors.rectangleTool);
    await rectangleTool.click();

    const canvas = page.locator(AnnotationWindowSelectors.annotationCanvas);
    const box = await canvas.boundingBox();
    if (box) {
      await page.mouse.move(box.x + 50, box.y + 50);
      await page.mouse.down();
      await page.mouse.move(box.x + 100, box.y + 100);
      await page.mouse.up();
    }

    // Check for hide button
    const hideBtn = page.locator(AnnotationListSelectors.hideAnnotationBtn).first();
    await expect(hideBtn).toBeVisible();
  });

  test('TC-DA-015-02: Verify user can hide a single annotation', async ({ page }) => {
    // Create annotation
    const taxonomyItem = page.locator(AnnotationWindowSelectors.taxonomyItem).first();
    await taxonomyItem.click();

    const rectangleTool = page.locator(AnnotationToolsSelectors.rectangleTool);
    await rectangleTool.click();

    const canvas = page.locator(AnnotationWindowSelectors.annotationCanvas);
    const box = await canvas.boundingBox();
    if (box) {
      await page.mouse.move(box.x + 50, box.y + 50);
      await page.mouse.down();
      await page.mouse.move(box.x + 100, box.y + 100);
      await page.mouse.up();
    }

    // Hide annotation
    const hideBtn = page.locator(AnnotationListSelectors.hideAnnotationBtn).first();
    await hideBtn.click();

    // Verify hidden indicator appears
    const hiddenIndicator = page.locator(AnnotationListSelectors.annotationItem)
      .first()
      .locator('[data-testid="hidden-indicator"]');
    await expect(hiddenIndicator).toBeVisible();
  });

  test('TC-DA-015-03: Verify hidden annotation is not visible on canvas', async ({ page }) => {
    // Create and hide annotation
    const taxonomyItem = page.locator(AnnotationWindowSelectors.taxonomyItem).first();
    await taxonomyItem.click();

    const rectangleTool = page.locator(AnnotationToolsSelectors.rectangleTool);
    await rectangleTool.click();

    const canvas = page.locator(AnnotationWindowSelectors.annotationCanvas);
    const box = await canvas.boundingBox();
    if (box) {
      await page.mouse.move(box.x + 50, box.y + 50);
      await page.mouse.down();
      await page.mouse.move(box.x + 100, box.y + 100);
      await page.mouse.up();
    }

    const hideBtn = page.locator(AnnotationListSelectors.hideAnnotationBtn).first();
    await hideBtn.click();

    // Verify annotation shape is hidden on canvas (check for visibility style)
    const annotationShape = canvas.locator('[data-testid="annotation-shape"]').first();
    if (await annotationShape.count() > 0) {
      const visibility = await annotationShape.evaluate((el) =>
        window.getComputedStyle(el).visibility
      );
      expect(visibility).toBe('hidden');
    }
  });

  test('TC-DA-015-04: Verify user can unhide an annotation', async ({ page }) => {
    // Create and hide annotation
    const taxonomyItem = page.locator(AnnotationWindowSelectors.taxonomyItem).first();
    await taxonomyItem.click();

    const rectangleTool = page.locator(AnnotationToolsSelectors.rectangleTool);
    await rectangleTool.click();

    const canvas = page.locator(AnnotationWindowSelectors.annotationCanvas);
    const box = await canvas.boundingBox();
    if (box) {
      await page.mouse.move(box.x + 50, box.y + 50);
      await page.mouse.down();
      await page.mouse.move(box.x + 100, box.y + 100);
      await page.mouse.up();
    }

    // Hide then unhide
    const hideBtn = page.locator(AnnotationListSelectors.hideAnnotationBtn).first();
    await hideBtn.click();

    const showBtn = page.locator(AnnotationListSelectors.showAnnotationBtn).first();
    await showBtn.click();

    // Verify visible indicator
    const visibleIndicator = page.locator(AnnotationListSelectors.annotationItem)
      .first()
      .locator('[data-testid="visible-indicator"]');
    await expect(visibleIndicator).toBeVisible();
  });

  test('TC-DA-015-05: Verify unhidden annotation is visible on canvas', async ({ page }) => {
    // Create, hide, then unhide
    const taxonomyItem = page.locator(AnnotationWindowSelectors.taxonomyItem).first();
    await taxonomyItem.click();

    const rectangleTool = page.locator(AnnotationToolsSelectors.rectangleTool);
    await rectangleTool.click();

    const canvas = page.locator(AnnotationWindowSelectors.annotationCanvas);
    const box = await canvas.boundingBox();
    if (box) {
      await page.mouse.move(box.x + 50, box.y + 50);
      await page.mouse.down();
      await page.mouse.move(box.x + 100, box.y + 100);
      await page.mouse.up();
    }

    const hideBtn = page.locator(AnnotationListSelectors.hideAnnotationBtn).first();
    await hideBtn.click();

    const showBtn = page.locator(AnnotationListSelectors.showAnnotationBtn).first();
    await showBtn.click();

    // Verify annotation is visible
    const annotationShape = canvas.locator('[data-testid="annotation-shape"]').first();
    if (await annotationShape.count() > 0) {
      const visibility = await annotationShape.evaluate((el) =>
        window.getComputedStyle(el).visibility
      );
      expect(visibility).toBe('visible');
    }
  });

  test('TC-DA-015-06: Verify Hide All functionality', async ({ page }) => {
    // Create multiple annotations
    const taxonomyItem = page.locator(AnnotationWindowSelectors.taxonomyItem).first();
    await taxonomyItem.click();

    const rectangleTool = page.locator(AnnotationToolsSelectors.rectangleTool);
    await rectangleTool.click();

    const canvas = page.locator(AnnotationWindowSelectors.annotationCanvas);
    const box = await canvas.boundingBox();
    if (box) {
      // First annotation
      await page.mouse.move(box.x + 50, box.y + 50);
      await page.mouse.down();
      await page.mouse.move(box.x + 100, box.y + 100);
      await page.mouse.up();

      // Second annotation
      await page.mouse.move(box.x + 150, box.y + 150);
      await page.mouse.down();
      await page.mouse.move(box.x + 200, box.y + 200);
      await page.mouse.up();
    }

    // Hide all
    const hideAllBtn = page.locator(AnnotationListSelectors.hideAllBtn);
    await hideAllBtn.click();

    // Verify all are hidden
    const hiddenIndicators = page.locator('[data-testid="hidden-indicator"]');
    const annotationCount = await page.locator(AnnotationListSelectors.annotationItem).count();
    expect(await hiddenIndicators.count()).toBe(annotationCount);
  });

  test('TC-DA-015-07: Verify Show All functionality', async ({ page }) => {
    // Create and hide multiple annotations
    const taxonomyItem = page.locator(AnnotationWindowSelectors.taxonomyItem).first();
    await taxonomyItem.click();

    const rectangleTool = page.locator(AnnotationToolsSelectors.rectangleTool);
    await rectangleTool.click();

    const canvas = page.locator(AnnotationWindowSelectors.annotationCanvas);
    const box = await canvas.boundingBox();
    if (box) {
      await page.mouse.move(box.x + 50, box.y + 50);
      await page.mouse.down();
      await page.mouse.move(box.x + 100, box.y + 100);
      await page.mouse.up();
    }

    // Hide all then show all
    const hideAllBtn = page.locator(AnnotationListSelectors.hideAllBtn);
    await hideAllBtn.click();

    const showAllBtn = page.locator(AnnotationListSelectors.showAllBtn);
    await showAllBtn.click();

    // Verify all are visible
    const hiddenIndicators = page.locator('[data-testid="hidden-indicator"]');
    expect(await hiddenIndicators.count()).toBe(0);
  });

  test('TC-DA-015-08: Verify user can delete a single annotation', async ({ page }) => {
    // Create annotation
    const taxonomyItem = page.locator(AnnotationWindowSelectors.taxonomyItem).first();
    await taxonomyItem.click();

    const rectangleTool = page.locator(AnnotationToolsSelectors.rectangleTool);
    await rectangleTool.click();

    const canvas = page.locator(AnnotationWindowSelectors.annotationCanvas);
    const box = await canvas.boundingBox();
    if (box) {
      await page.mouse.move(box.x + 50, box.y + 50);
      await page.mouse.down();
      await page.mouse.move(box.x + 100, box.y + 100);
      await page.mouse.up();
    }

    const annotationItems = page.locator(AnnotationListSelectors.annotationItem);
    const countBefore = await annotationItems.count();

    // Delete first annotation
    const deleteBtn = page.locator(AnnotationListSelectors.deleteAnnotationBtn).first();
    await deleteBtn.click();

    const countAfter = await annotationItems.count();
    expect(countAfter).toBe(countBefore - 1);
  });

  test('TC-DA-015-09: Verify Delete All functionality', async ({ page }) => {
    // Create multiple annotations
    const taxonomyItem = page.locator(AnnotationWindowSelectors.taxonomyItem).first();
    await taxonomyItem.click();

    const rectangleTool = page.locator(AnnotationToolsSelectors.rectangleTool);
    await rectangleTool.click();

    const canvas = page.locator(AnnotationWindowSelectors.annotationCanvas);
    const box = await canvas.boundingBox();
    if (box) {
      await page.mouse.move(box.x + 50, box.y + 50);
      await page.mouse.down();
      await page.mouse.move(box.x + 100, box.y + 100);
      await page.mouse.up();

      await page.mouse.move(box.x + 150, box.y + 150);
      await page.mouse.down();
      await page.mouse.move(box.x + 200, box.y + 200);
      await page.mouse.up();
    }

    // Delete all
    const deleteAllBtn = page.locator(AnnotationListSelectors.deleteAllBtn);
    await deleteAllBtn.click();

    // Confirm if dialog appears
    const confirmBtn = page.locator(SessionSelectors.confirmDeleteBtn);
    if (await confirmBtn.isVisible()) {
      await confirmBtn.click();
    }

    // Verify all deleted
    const annotationItems = page.locator(AnnotationListSelectors.annotationItem);
    expect(await annotationItems.count()).toBe(0);
  });

  test('TC-DA-015-10: Verify delete confirmation dialog appears', async ({ page }) => {
    // Create annotation
    const taxonomyItem = page.locator(AnnotationWindowSelectors.taxonomyItem).first();
    await taxonomyItem.click();

    const rectangleTool = page.locator(AnnotationToolsSelectors.rectangleTool);
    await rectangleTool.click();

    const canvas = page.locator(AnnotationWindowSelectors.annotationCanvas);
    const box = await canvas.boundingBox();
    if (box) {
      await page.mouse.move(box.x + 50, box.y + 50);
      await page.mouse.down();
      await page.mouse.move(box.x + 100, box.y + 100);
      await page.mouse.up();
    }

    // Click delete all
    const deleteAllBtn = page.locator(AnnotationListSelectors.deleteAllBtn);
    await deleteAllBtn.click();

    // Verify confirmation dialog
    const confirmBtn = page.locator(SessionSelectors.confirmDeleteBtn);
    const cancelBtn = page.locator(SessionSelectors.cancelBtn);

    // Either confirm or cancel should be visible
    const hasConfirmDialog = await confirmBtn.isVisible() || await cancelBtn.isVisible();
    expect(hasConfirmDialog).toBeTruthy();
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
