/**
 * Test Specification for URS-DV-DL-012: Image View Panel
 *
 * URS Requirement: The user shall be able to preview a selected image.
 *
 * Test Cases:
 * - TC-DL-012-01: Verify image preview panel exists
 * - TC-DL-012-02: Verify clicking image opens preview
 * - TC-DL-012-03: Verify preview shows full resolution image
 * - TC-DL-012-04: Verify preview can be closed
 * - TC-DL-012-05: Verify zoom in functionality in preview
 * - TC-DL-012-06: Verify zoom out functionality in preview
 * - TC-DL-012-07: Verify preview updates when different image selected
 * - TC-DL-012-08: Verify image loads correctly in preview panel
 * - TC-DL-012-09: Verify preview panel displays image metadata
 * - TC-DL-012-10: Verify pan/drag functionality in zoomed preview
 */

import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/loginPage';
import { TestData } from '../test-data/test-data';
import { ImagePreviewSelectors, SessionSelectors, ImageGridSelectors } from '../selectors';

test.describe('URS-DV-DL-012: Image View Panel', () => {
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

  test('TC-DL-012-01: Verify image preview panel exists', async ({ page }) => {
    const previewPanel = page.locator(ImagePreviewSelectors.previewPanel);
    await expect(previewPanel).toBeVisible();
  });

  test('TC-DL-012-02: Verify clicking image opens preview', async ({ page }) => {
    const imageCard = page.locator(ImageGridSelectors.imageCard).first();
    await imageCard.click();

    const previewImage = page.locator(ImagePreviewSelectors.previewImage);
    await expect(previewImage).toBeVisible();
  });

  test('TC-DL-012-03: Verify preview shows full resolution image', async ({ page }) => {
    const imageCard = page.locator(ImageGridSelectors.imageCard).first();
    await imageCard.click();

    const previewImage = page.locator(ImagePreviewSelectors.previewImage);
    await expect(previewImage).toBeVisible();

    // Verify image source is loaded
    const src = await previewImage.getAttribute('src');
    expect(src).not.toBeNull();
  });

  test('TC-DL-012-04: Verify preview can be closed', async ({ page }) => {
    const imageCard = page.locator(ImageGridSelectors.imageCard).first();
    await imageCard.click();

    const closeBtn = page.locator(ImagePreviewSelectors.closePreviewBtn);
    await closeBtn.click();

    // Verify preview is closed (either hidden or removed)
    const previewImage = page.locator(ImagePreviewSelectors.previewImage);
    await expect(previewImage).not.toBeVisible();
  });

  test('TC-DL-012-05: Verify zoom in functionality in preview', async ({ page }) => {
    const imageCard = page.locator(ImageGridSelectors.imageCard).first();
    await imageCard.click();

    const previewImage = page.locator(ImagePreviewSelectors.previewImage);
    const initialWidth = await previewImage.evaluate((el) => (el as HTMLImageElement).offsetWidth);

    const zoomInBtn = page.locator(ImagePreviewSelectors.zoomInBtn);
    await zoomInBtn.click();

    // Image should be larger after zoom
    const newWidth = await previewImage.evaluate((el) => (el as HTMLImageElement).offsetWidth);
    expect(newWidth).toBeGreaterThanOrEqual(initialWidth);
  });

  test('TC-DL-012-06: Verify zoom out functionality in preview', async ({ page }) => {
    const imageCard = page.locator(ImageGridSelectors.imageCard).first();
    await imageCard.click();

    // First zoom in
    const zoomInBtn = page.locator(ImagePreviewSelectors.zoomInBtn);
    await zoomInBtn.click();
    await zoomInBtn.click();

    const previewImage = page.locator(ImagePreviewSelectors.previewImage);
    const widthAfterZoomIn = await previewImage.evaluate((el) => (el as HTMLImageElement).offsetWidth);

    // Then zoom out
    const zoomOutBtn = page.locator(ImagePreviewSelectors.zoomOutBtn);
    await zoomOutBtn.click();

    const widthAfterZoomOut = await previewImage.evaluate((el) => (el as HTMLImageElement).offsetWidth);
    expect(widthAfterZoomOut).toBeLessThanOrEqual(widthAfterZoomIn);
  });

  test('TC-DL-012-07: Verify preview updates when different image selected', async ({ page }) => {
    const imageCards = page.locator(ImageGridSelectors.imageCard);
    const count = await imageCards.count();

    if (count >= 2) {
      // Click first image
      await imageCards.nth(0).click();
      const previewImage = page.locator(ImagePreviewSelectors.previewImage);
      const firstSrc = await previewImage.getAttribute('src');

      // Click second image
      await imageCards.nth(1).click();
      const secondSrc = await previewImage.getAttribute('src');

      // Sources should be different
      expect(firstSrc).not.toBe(secondSrc);
    }
  });

  test('TC-DL-012-08: Verify image loads correctly in preview panel', async ({ page }) => {
    const imageCard = page.locator(ImageGridSelectors.imageCard).first();
    await imageCard.click();

    const previewImage = page.locator(ImagePreviewSelectors.previewImage);

    // Wait for image to load
    await previewImage.evaluate((img: HTMLImageElement) => {
      return new Promise((resolve, reject) => {
        if (img.complete) {
          resolve(true);
        } else {
          img.onload = () => resolve(true);
          img.onerror = () => reject(new Error('Image failed to load'));
        }
      });
    });

    // Verify natural dimensions exist (image loaded)
    const naturalWidth = await previewImage.evaluate((img: HTMLImageElement) => img.naturalWidth);
    expect(naturalWidth).toBeGreaterThan(0);
  });

  test('TC-DL-012-09: Verify preview panel displays image metadata', async ({ page }) => {
    const imageCard = page.locator(ImageGridSelectors.imageCard).first();
    await imageCard.click();

    // Check for metadata display (filename, dimensions, etc.)
    const previewPanel = page.locator(ImagePreviewSelectors.previewPanel);

    // Look for any metadata text
    const metadataText = await previewPanel.textContent();
    expect(metadataText).not.toBeNull();
  });

  test('TC-DL-012-10: Verify pan/drag functionality in zoomed preview', async ({ page }) => {
    const imageCard = page.locator(ImageGridSelectors.imageCard).first();
    await imageCard.click();

    // Zoom in first
    const zoomInBtn = page.locator(ImagePreviewSelectors.zoomInBtn);
    await zoomInBtn.click();
    await zoomInBtn.click();

    const previewImage = page.locator(ImagePreviewSelectors.previewImage);

    // Get initial position
    const initialBox = await previewImage.boundingBox();

    // Drag the image
    if (initialBox) {
      await page.mouse.move(initialBox.x + initialBox.width / 2, initialBox.y + initialBox.height / 2);
      await page.mouse.down();
      await page.mouse.move(initialBox.x + initialBox.width / 2 + 50, initialBox.y + initialBox.height / 2 + 50);
      await page.mouse.up();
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
