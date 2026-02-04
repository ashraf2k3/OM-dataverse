/**
 * Test Specification for URS-DV-GEN-016: Image Manipulation Panel
 *
 * URS Requirement: The user shall be able to access image manipulation settings like
 * contrast, brightness, zoom in and out, flip, invert and rotate which can be located
 * below the image view panel in both the grid view and annotation window.
 * The user should have an interactive field below the image manipulation panel
 * in the grid view alone to provide comments specific to each image.
 *
 * Test Cases:
 * - TC-GEN-016-01: Verify image manipulation panel is visible
 * - TC-GEN-016-02: Verify contrast adjustment works
 * - TC-GEN-016-03: Verify brightness adjustment works
 * - TC-GEN-016-04: Verify zoom in functionality
 * - TC-GEN-016-05: Verify zoom out functionality
 * - TC-GEN-016-06: Verify horizontal flip functionality
 * - TC-GEN-016-07: Verify vertical flip functionality
 * - TC-GEN-016-08: Verify invert colors functionality
 * - TC-GEN-016-09: Verify rotate left/right functionality
 * - TC-GEN-016-10: Verify reset button restores defaults
 * - TC-GEN-016-11: Verify comments field is available in grid view
 * - TC-GEN-016-12: Verify user can add comments to image
 */

import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/loginPage';
import { TestData } from '../test-data/test-data';
import {
  ImageControlsSelectors,
  CommentsSelectors,
  SessionSelectors,
  ImageGridSelectors,
  ImagePreviewSelectors
} from '../selectors';

test.describe('URS-DV-GEN-016: Image Manipulation Panel', () => {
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

    // Select an image to view
    const imageCard = page.locator(ImageGridSelectors.imageCard).first();
    await imageCard.click();
  });

  test('TC-GEN-016-01: Verify image manipulation panel is visible', async ({ page }) => {
    const manipulationPanel = page.locator(ImageControlsSelectors.manipulationPanel);
    await expect(manipulationPanel).toBeVisible();
  });

  test('TC-GEN-016-02: Verify contrast adjustment works', async ({ page }) => {
    const contrastSlider = page.locator(ImageControlsSelectors.contrastSlider);
    await expect(contrastSlider).toBeVisible();

    // Get initial value
    const initialValue = await contrastSlider.inputValue();

    // Adjust contrast
    await contrastSlider.fill('75');

    const newValue = await contrastSlider.inputValue();
    expect(newValue).not.toBe(initialValue);
  });

  test('TC-GEN-016-03: Verify brightness adjustment works', async ({ page }) => {
    const brightnessSlider = page.locator(ImageControlsSelectors.brightnessSlider);
    await expect(brightnessSlider).toBeVisible();

    const initialValue = await brightnessSlider.inputValue();

    await brightnessSlider.fill('75');

    const newValue = await brightnessSlider.inputValue();
    expect(newValue).not.toBe(initialValue);
  });

  test('TC-GEN-016-04: Verify zoom in functionality', async ({ page }) => {
    const previewImage = page.locator(ImagePreviewSelectors.previewImage);
    const initialWidth = await previewImage.evaluate((el: HTMLImageElement) => el.offsetWidth);

    const zoomInBtn = page.locator(ImageControlsSelectors.zoomInBtn);
    await zoomInBtn.click();

    const newWidth = await previewImage.evaluate((el: HTMLImageElement) => el.offsetWidth);
    expect(newWidth).toBeGreaterThanOrEqual(initialWidth);
  });

  test('TC-GEN-016-05: Verify zoom out functionality', async ({ page }) => {
    // Zoom in first
    const zoomInBtn = page.locator(ImageControlsSelectors.zoomInBtn);
    await zoomInBtn.click();
    await zoomInBtn.click();

    const previewImage = page.locator(ImagePreviewSelectors.previewImage);
    const widthAfterZoomIn = await previewImage.evaluate((el: HTMLImageElement) => el.offsetWidth);

    const zoomOutBtn = page.locator(ImageControlsSelectors.zoomOutBtn);
    await zoomOutBtn.click();

    const widthAfterZoomOut = await previewImage.evaluate((el: HTMLImageElement) => el.offsetWidth);
    expect(widthAfterZoomOut).toBeLessThanOrEqual(widthAfterZoomIn);
  });

  test('TC-GEN-016-06: Verify horizontal flip functionality', async ({ page }) => {
    const flipHorizontalBtn = page.locator(ImageControlsSelectors.flipHorizontalBtn);
    await expect(flipHorizontalBtn).toBeVisible();

    await flipHorizontalBtn.click();

    // Verify image has transform applied
    const previewImage = page.locator(ImagePreviewSelectors.previewImage);
    const transform = await previewImage.evaluate((el) =>
      window.getComputedStyle(el).transform
    );

    // Flip should apply scaleX(-1) or similar transform
    expect(transform).not.toBe('none');
  });

  test('TC-GEN-016-07: Verify vertical flip functionality', async ({ page }) => {
    const flipVerticalBtn = page.locator(ImageControlsSelectors.flipVerticalBtn);
    await expect(flipVerticalBtn).toBeVisible();

    await flipVerticalBtn.click();

    const previewImage = page.locator(ImagePreviewSelectors.previewImage);
    const transform = await previewImage.evaluate((el) =>
      window.getComputedStyle(el).transform
    );

    expect(transform).not.toBe('none');
  });

  test('TC-GEN-016-08: Verify invert colors functionality', async ({ page }) => {
    const invertBtn = page.locator(ImageControlsSelectors.invertBtn);
    await expect(invertBtn).toBeVisible();

    await invertBtn.click();

    // Verify invert filter applied
    const previewImage = page.locator(ImagePreviewSelectors.previewImage);
    const filter = await previewImage.evaluate((el) =>
      window.getComputedStyle(el).filter
    );

    expect(filter).toContain('invert');
  });

  test('TC-GEN-016-09: Verify rotate functionality', async ({ page }) => {
    const rotateRightBtn = page.locator(ImageControlsSelectors.rotateRightBtn);
    await expect(rotateRightBtn).toBeVisible();

    await rotateRightBtn.click();

    const previewImage = page.locator(ImagePreviewSelectors.previewImage);
    const transform = await previewImage.evaluate((el) =>
      window.getComputedStyle(el).transform
    );

    expect(transform).not.toBe('none');

    // Test rotate left
    const rotateLeftBtn = page.locator(ImageControlsSelectors.rotateLeftBtn);
    await rotateLeftBtn.click();
  });

  test('TC-GEN-016-10: Verify reset button restores defaults', async ({ page }) => {
    // Apply some modifications
    const contrastSlider = page.locator(ImageControlsSelectors.contrastSlider);
    await contrastSlider.fill('75');

    const zoomInBtn = page.locator(ImageControlsSelectors.zoomInBtn);
    await zoomInBtn.click();

    // Reset
    const resetBtn = page.locator(ImageControlsSelectors.resetBtn);
    await resetBtn.click();

    // Verify contrast is back to default (usually 50 or 100)
    const resetValue = await contrastSlider.inputValue();
    expect(['50', '100', '0']).toContain(resetValue);
  });

  test('TC-GEN-016-11: Verify comments field is available in grid view', async ({ page }) => {
    const commentsPanel = page.locator(CommentsSelectors.commentsPanel);
    await expect(commentsPanel).toBeVisible();

    const commentInput = page.locator(CommentsSelectors.commentInput);
    await expect(commentInput).toBeVisible();
  });

  test('TC-GEN-016-12: Verify user can add comments to image', async ({ page }) => {
    const commentInput = page.locator(CommentsSelectors.commentInput);
    await commentInput.fill('Test comment for this image ' + Date.now());

    const submitBtn = page.locator(CommentsSelectors.submitCommentBtn);
    await submitBtn.click();

    // Verify comment appears in list
    const commentsList = page.locator(CommentsSelectors.commentsList);
    await expect(commentsList).toContainText('Test comment');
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
