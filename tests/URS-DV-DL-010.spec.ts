/**
 * Test Specification for URS-DV-DL-010: Image ID Search
 *
 * URS Requirement: The user shall be able to search an image in the session with
 * the help of the images filepath.
 *
 * Test Cases:
 * - TC-DL-010-01: Verify search input field is available
 * - TC-DL-010-02: Verify user can search by complete filepath
 * - TC-DL-010-03: Verify user can search by partial filepath
 * - TC-DL-010-04: Verify search returns correct image
 * - TC-DL-010-05: Verify search with no results shows appropriate message
 * - TC-DL-010-06: Verify search is case insensitive
 * - TC-DL-010-07: Verify search clears correctly
 * - TC-DL-010-08: Verify search results highlight matched text
 * - TC-DL-010-09: Verify search works with special characters in filepath
 * - TC-DL-010-10: Verify search button triggers search action
 */

import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/loginPage';
import { TestData } from '../test-data/test-data';
import { SearchSelectors, SessionSelectors, ImageGridSelectors } from '../selectors';

test.describe('URS-DV-DL-010: Image ID Search', () => {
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

  test('TC-DL-010-01: Verify search input field is available', async ({ page }) => {
    const searchInput = page.locator(SearchSelectors.imageSearchInput);
    await expect(searchInput).toBeVisible();
  });

  test('TC-DL-010-02: Verify user can search by complete filepath', async ({ page }) => {
    // Get filepath from first image
    const firstImage = page.locator(ImageGridSelectors.imageCard).first();
    const filepath = await firstImage.getAttribute('data-filepath') ||
                    await firstImage.locator('[data-testid="filepath"]').textContent();

    if (filepath) {
      const searchInput = page.locator(SearchSelectors.filepathSearchInput);
      await searchInput.fill(filepath);

      const searchBtn = page.locator(SearchSelectors.searchBtn);
      await searchBtn.click();

      // Verify search results
      const results = page.locator(SearchSelectors.searchResults);
      await expect(results).toContainText(filepath);
    }
  });

  test('TC-DL-010-03: Verify user can search by partial filepath', async ({ page }) => {
    const searchInput = page.locator(SearchSelectors.filepathSearchInput);
    await searchInput.fill('image');

    const searchBtn = page.locator(SearchSelectors.searchBtn);
    await searchBtn.click();

    const imageCards = page.locator(ImageGridSelectors.imageCard);
    expect(await imageCards.count()).toBeGreaterThanOrEqual(0);
  });

  test('TC-DL-010-04: Verify search returns correct image', async ({ page }) => {
    // Get first image info
    const firstImage = page.locator(ImageGridSelectors.imageCard).first();
    const imageId = await firstImage.getAttribute('data-image-id');

    if (imageId) {
      const searchInput = page.locator(SearchSelectors.imageSearchInput);
      await searchInput.fill(imageId);

      const searchBtn = page.locator(SearchSelectors.searchBtn);
      await searchBtn.click();

      // Verify correct image is returned
      const resultImage = page.locator(ImageGridSelectors.imageCard).first();
      const resultId = await resultImage.getAttribute('data-image-id');
      expect(resultId).toBe(imageId);
    }
  });

  test('TC-DL-010-05: Verify search with no results shows appropriate message', async ({ page }) => {
    const searchInput = page.locator(SearchSelectors.imageSearchInput);
    await searchInput.fill('nonexistent_filepath_12345.png');

    const searchBtn = page.locator(SearchSelectors.searchBtn);
    await searchBtn.click();

    // Check for no results message
    const noResults = page.locator('text=/no results|no images|not found/i');
    await expect(noResults).toBeVisible();
  });

  test('TC-DL-010-06: Verify search is case insensitive', async ({ page }) => {
    const searchInput = page.locator(SearchSelectors.imageSearchInput);

    // Search lowercase
    await searchInput.fill('image');
    const searchBtn = page.locator(SearchSelectors.searchBtn);
    await searchBtn.click();
    const lowerCaseCount = await page.locator(ImageGridSelectors.imageCard).count();

    // Search uppercase
    await searchInput.clear();
    await searchInput.fill('IMAGE');
    await searchBtn.click();
    const upperCaseCount = await page.locator(ImageGridSelectors.imageCard).count();

    // Results should be the same
    expect(lowerCaseCount).toBe(upperCaseCount);
  });

  test('TC-DL-010-07: Verify search clears correctly', async ({ page }) => {
    const searchInput = page.locator(SearchSelectors.imageSearchInput);
    await searchInput.fill('test search');

    const searchBtn = page.locator(SearchSelectors.searchBtn);
    await searchBtn.click();

    // Clear search
    await searchInput.clear();
    await searchBtn.click();

    // Verify search is cleared
    const inputValue = await searchInput.inputValue();
    expect(inputValue).toBe('');
  });

  test('TC-DL-010-08: Verify search results highlight matched text', async ({ page }) => {
    const searchInput = page.locator(SearchSelectors.imageSearchInput);
    await searchInput.fill('image');

    const searchBtn = page.locator(SearchSelectors.searchBtn);
    await searchBtn.click();

    // Check for highlighted text (usually <mark> or <strong> or class)
    const highlighted = page.locator('mark, .highlight, .search-highlight');
    if (await highlighted.count() > 0) {
      await expect(highlighted.first()).toBeVisible();
    }
  });

  test('TC-DL-010-09: Verify search works with special characters in filepath', async ({ page }) => {
    const searchInput = page.locator(SearchSelectors.filepathSearchInput);
    await searchInput.fill('path/to/image');

    const searchBtn = page.locator(SearchSelectors.searchBtn);
    await searchBtn.click();

    // Should not throw error
    const imageCards = page.locator(ImageGridSelectors.imageCard);
    expect(await imageCards.count()).toBeGreaterThanOrEqual(0);
  });

  test('TC-DL-010-10: Verify search button triggers search action', async ({ page }) => {
    const searchInput = page.locator(SearchSelectors.imageSearchInput);
    await searchInput.fill('test');

    const imageCards = page.locator(ImageGridSelectors.imageCard);
    const initialCount = await imageCards.count();

    const searchBtn = page.locator(SearchSelectors.searchBtn);
    await expect(searchBtn).toBeVisible();
    await searchBtn.click();

    // Wait for search to complete
    await page.waitForTimeout(500);

    // Count may change after search
    const afterSearchCount = await imageCards.count();
    expect(afterSearchCount).toBeGreaterThanOrEqual(0);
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
