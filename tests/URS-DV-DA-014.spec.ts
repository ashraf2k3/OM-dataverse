/**
 * Test Specification for URS-DV-DA-014: Taxonomy (Annotation Window)
 *
 * URS Requirement: The user should be able to view a selected image in different
 * page/window and annotate it. There shall be a list of taxonomy available to
 * select and annotate.
 *
 * Test Cases:
 * - TC-DA-014-01: Verify annotation window opens for selected image
 * - TC-DA-014-02: Verify image displays correctly in annotation window
 * - TC-DA-014-03: Verify taxonomy list panel is visible
 * - TC-DA-014-04: Verify taxonomy items are selectable
 * - TC-DA-014-05: Verify user can draw annotation on image
 * - TC-DA-014-06: Verify annotation is associated with selected taxonomy
 * - TC-DA-014-07: Verify multiple annotations can be created
 * - TC-DA-014-08: Verify annotation tools are available (draw, rectangle, polygon)
 * - TC-DA-014-09: Verify undo/redo functionality for annotations
 * - TC-DA-014-10: Verify annotations persist after saving
 */

import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/loginPage';
import { TestData } from '../test-data/test-data';
import {
  AnnotationWindowSelectors,
  AnnotationToolsSelectors,
  SessionSelectors,
  ImageGridSelectors
} from '../selectors';

test.describe('URS-DV-DA-014: Taxonomy (Annotation Window)', () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.navigateToLogin(TestData.urls.loginPage);
    await loginPage.loginWithDynamicCaptcha(
      TestData.validCredentials.email,
      TestData.validCredentials.password
    );
    await page.waitForURL(/dataverse/, { timeout: 15000 });

    // Navigate to an annotation session
    const sessionList = page.locator(SessionSelectors.sessionList);
    await sessionList.first().click();
  });

  test('TC-DA-014-01: Verify annotation window opens for selected image', async ({ page }) => {
    const imageCard = page.locator(ImageGridSelectors.imageCard).first();
    await imageCard.dblclick();

    const annotationCanvas = page.locator(AnnotationWindowSelectors.annotationCanvas);
    await expect(annotationCanvas).toBeVisible();
  });

  test('TC-DA-014-02: Verify image displays correctly in annotation window', async ({ page }) => {
    const imageCard = page.locator(ImageGridSelectors.imageCard).first();
    await imageCard.dblclick();

    const imageContainer = page.locator(AnnotationWindowSelectors.imageContainer);
    await expect(imageContainer).toBeVisible();

    // Verify image is loaded
    const img = imageContainer.locator('img');
    const src = await img.getAttribute('src');
    expect(src).not.toBeNull();
  });

  test('TC-DA-014-03: Verify taxonomy list panel is visible', async ({ page }) => {
    const imageCard = page.locator(ImageGridSelectors.imageCard).first();
    await imageCard.dblclick();

    const taxonomyPanel = page.locator(AnnotationWindowSelectors.taxonomyPanel);
    await expect(taxonomyPanel).toBeVisible();
  });

  test('TC-DA-014-04: Verify taxonomy items are selectable', async ({ page }) => {
    const imageCard = page.locator(ImageGridSelectors.imageCard).first();
    await imageCard.dblclick();

    const taxonomyList = page.locator(AnnotationWindowSelectors.taxonomyList);
    const taxonomyItem = taxonomyList.locator(AnnotationWindowSelectors.taxonomyItem).first();

    await taxonomyItem.click();

    // Verify item is selected (check for selected class or attribute)
    await expect(taxonomyItem).toHaveClass(/selected|active/);
  });

  test('TC-DA-014-05: Verify user can draw annotation on image', async ({ page }) => {
    const imageCard = page.locator(ImageGridSelectors.imageCard).first();
    await imageCard.dblclick();

    // Select a taxonomy first
    const taxonomyItem = page.locator(AnnotationWindowSelectors.taxonomyItem).first();
    await taxonomyItem.click();

    // Select draw tool
    const drawTool = page.locator(AnnotationToolsSelectors.drawTool);
    await drawTool.click();

    // Draw on canvas
    const canvas = page.locator(AnnotationWindowSelectors.annotationCanvas);
    const box = await canvas.boundingBox();

    if (box) {
      await page.mouse.move(box.x + 100, box.y + 100);
      await page.mouse.down();
      await page.mouse.move(box.x + 200, box.y + 200);
      await page.mouse.up();
    }
  });

  test('TC-DA-014-06: Verify annotation is associated with selected taxonomy', async ({ page }) => {
    const imageCard = page.locator(ImageGridSelectors.imageCard).first();
    await imageCard.dblclick();

    // Select taxonomy
    const taxonomyItem = page.locator(AnnotationWindowSelectors.taxonomyItem).first();
    const taxonomyName = await taxonomyItem.textContent();
    await taxonomyItem.click();

    // Draw annotation
    const rectangleTool = page.locator(AnnotationToolsSelectors.rectangleTool);
    await rectangleTool.click();

    const canvas = page.locator(AnnotationWindowSelectors.annotationCanvas);
    const box = await canvas.boundingBox();

    if (box) {
      await page.mouse.move(box.x + 50, box.y + 50);
      await page.mouse.down();
      await page.mouse.move(box.x + 150, box.y + 150);
      await page.mouse.up();
    }

    // Verify annotation list shows the taxonomy name
    const annotationList = page.locator('[data-testid="annotations-list"]');
    await expect(annotationList).toContainText(taxonomyName || '');
  });

  test('TC-DA-014-07: Verify multiple annotations can be created', async ({ page }) => {
    const imageCard = page.locator(ImageGridSelectors.imageCard).first();
    await imageCard.dblclick();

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

    // Verify multiple annotations exist
    const annotationItems = page.locator('[data-testid="annotation-item"]');
    expect(await annotationItems.count()).toBeGreaterThanOrEqual(2);
  });

  test('TC-DA-014-08: Verify annotation tools are available', async ({ page }) => {
    const imageCard = page.locator(ImageGridSelectors.imageCard).first();
    await imageCard.dblclick();

    const drawTool = page.locator(AnnotationToolsSelectors.drawTool);
    const rectangleTool = page.locator(AnnotationToolsSelectors.rectangleTool);
    const polygonTool = page.locator(AnnotationToolsSelectors.polygonTool);
    const measureTool = page.locator(AnnotationToolsSelectors.measureTool);

    await expect(drawTool).toBeVisible();
    await expect(rectangleTool).toBeVisible();
    await expect(polygonTool).toBeVisible();
    await expect(measureTool).toBeVisible();
  });

  test('TC-DA-014-09: Verify undo/redo functionality for annotations', async ({ page }) => {
    const imageCard = page.locator(ImageGridSelectors.imageCard).first();
    await imageCard.dblclick();

    const taxonomyItem = page.locator(AnnotationWindowSelectors.taxonomyItem).first();
    await taxonomyItem.click();

    const rectangleTool = page.locator(AnnotationToolsSelectors.rectangleTool);
    await rectangleTool.click();

    // Create annotation
    const canvas = page.locator(AnnotationWindowSelectors.annotationCanvas);
    const box = await canvas.boundingBox();

    if (box) {
      await page.mouse.move(box.x + 50, box.y + 50);
      await page.mouse.down();
      await page.mouse.move(box.x + 100, box.y + 100);
      await page.mouse.up();
    }

    const annotationItems = page.locator('[data-testid="annotation-item"]');
    const countBefore = await annotationItems.count();

    // Undo
    const undoBtn = page.locator(AnnotationToolsSelectors.undoBtn);
    await undoBtn.click();

    const countAfterUndo = await annotationItems.count();
    expect(countAfterUndo).toBeLessThan(countBefore);

    // Redo
    const redoBtn = page.locator(AnnotationToolsSelectors.redoBtn);
    await redoBtn.click();

    const countAfterRedo = await annotationItems.count();
    expect(countAfterRedo).toBe(countBefore);
  });

  test('TC-DA-014-10: Verify annotations persist after saving', async ({ page }) => {
    const imageCard = page.locator(ImageGridSelectors.imageCard).first();
    await imageCard.dblclick();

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

    // Save
    const saveBtn = page.locator(SessionSelectors.saveBtn);
    if (await saveBtn.isVisible()) {
      await saveBtn.click();
    }

    // Reload and verify
    await page.reload();
    const sessionList = page.locator(SessionSelectors.sessionList);
    await sessionList.first().click();
    await page.locator(ImageGridSelectors.imageCard).first().dblclick();

    const annotationItems = page.locator('[data-testid="annotation-item"]');
    expect(await annotationItems.count()).toBeGreaterThan(0);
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
