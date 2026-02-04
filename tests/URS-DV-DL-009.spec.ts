/**
 * Test Specification for URS-DV-DL-009: Page Grid and Page Navigation
 *
 * URS Requirement: The user shall be able to navigate to different pages in the session
 * and select the number of images displayed per page.
 *
 * Test Cases:
 * - TC-DL-009-01: Verify page grid is displayed correctly
 * - TC-DL-009-02: Verify page number input is available
 * - TC-DL-009-03: Verify images per page dropdown is available
 * - TC-DL-009-04: Verify user can navigate to next page
 * - TC-DL-009-05: Verify user can navigate to previous page
 * - TC-DL-009-06: Verify user can jump to specific page number
 * - TC-DL-009-07: Verify user can change images per page (10, 25, 50, 100)
 * - TC-DL-009-08: Verify total pages count is displayed
 * - TC-DL-009-09: Verify navigation buttons disable at boundaries
 * - TC-DL-009-10: Verify images per page setting persists
 */

import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/loginPage';
import { TestData } from '../test-data/test-data';
import { PaginationSelectors, SessionSelectors, ImageGridSelectors } from '../selectors';

test.describe('URS-DV-DL-009: Page Grid and Page Navigation', () => {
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

  test('TC-DL-009-01: Verify page grid is displayed correctly', async ({ page }) => {
    const pageGrid = page.locator(PaginationSelectors.pageGrid);
    await expect(pageGrid).toBeVisible();

    const imageCards = page.locator(ImageGridSelectors.imageCard);
    expect(await imageCards.count()).toBeGreaterThan(0);
  });

  test('TC-DL-009-02: Verify page number input is available', async ({ page }) => {
    const pageNumberInput = page.locator(PaginationSelectors.pageNumberInput);
    await expect(pageNumberInput).toBeVisible();
  });

  test('TC-DL-009-03: Verify images per page dropdown is available', async ({ page }) => {
    const imagesPerPage = page.locator(PaginationSelectors.imagesPerPageDropdown);
    await expect(imagesPerPage).toBeVisible();
  });

  test('TC-DL-009-04: Verify user can navigate to next page', async ({ page }) => {
    const pageNumberInput = page.locator(PaginationSelectors.pageNumberInput);
    const initialPage = await pageNumberInput.inputValue();

    const nextBtn = page.locator(PaginationSelectors.nextPageBtn);
    if (await nextBtn.isEnabled()) {
      await nextBtn.click();

      const newPage = await pageNumberInput.inputValue();
      expect(parseInt(newPage)).toBe(parseInt(initialPage) + 1);
    }
  });

  test('TC-DL-009-05: Verify user can navigate to previous page', async ({ page }) => {
    // First go to page 2
    const nextBtn = page.locator(PaginationSelectors.nextPageBtn);
    if (await nextBtn.isEnabled()) {
      await nextBtn.click();
    }

    const pageNumberInput = page.locator(PaginationSelectors.pageNumberInput);
    const currentPage = await pageNumberInput.inputValue();

    const prevBtn = page.locator(PaginationSelectors.prevPageBtn);
    if (await prevBtn.isEnabled()) {
      await prevBtn.click();

      const newPage = await pageNumberInput.inputValue();
      expect(parseInt(newPage)).toBe(parseInt(currentPage) - 1);
    }
  });

  test('TC-DL-009-06: Verify user can jump to specific page number', async ({ page }) => {
    const pageNumberInput = page.locator(PaginationSelectors.pageNumberInput);
    const totalPages = page.locator(PaginationSelectors.totalPages);
    const totalPagesText = await totalPages.textContent();
    const maxPage = parseInt(totalPagesText?.replace(/\D/g, '') || '1');

    if (maxPage > 1) {
      // Jump to page 2
      await pageNumberInput.clear();
      await pageNumberInput.fill('2');
      await pageNumberInput.press('Enter');

      const currentPage = await pageNumberInput.inputValue();
      expect(currentPage).toBe('2');
    }
  });

  test('TC-DL-009-07: Verify user can change images per page', async ({ page }) => {
    const imagesPerPage = page.locator(PaginationSelectors.imagesPerPageDropdown);

    // Test different page sizes
    const pageSizes = ['10', '25', '50', '100'];

    for (const size of pageSizes) {
      await imagesPerPage.selectOption({ value: size });
      await page.waitForTimeout(500);

      const imageCards = page.locator(ImageGridSelectors.imageCard);
      const count = await imageCards.count();
      expect(count).toBeLessThanOrEqual(parseInt(size));
    }
  });

  test('TC-DL-009-08: Verify total pages count is displayed', async ({ page }) => {
    const totalPages = page.locator(PaginationSelectors.totalPages);
    await expect(totalPages).toBeVisible();

    const text = await totalPages.textContent();
    expect(text).toMatch(/\d+/);
  });

  test('TC-DL-009-09: Verify navigation buttons disable at boundaries', async ({ page }) => {
    // Go to first page
    const pageNumberInput = page.locator(PaginationSelectors.pageNumberInput);
    await pageNumberInput.clear();
    await pageNumberInput.fill('1');
    await pageNumberInput.press('Enter');

    // Previous button should be disabled
    const prevBtn = page.locator(PaginationSelectors.prevPageBtn);
    await expect(prevBtn).toBeDisabled();

    // Go to last page
    const totalPages = page.locator(PaginationSelectors.totalPages);
    const totalPagesText = await totalPages.textContent();
    const maxPage = totalPagesText?.replace(/\D/g, '') || '1';

    await pageNumberInput.clear();
    await pageNumberInput.fill(maxPage);
    await pageNumberInput.press('Enter');

    // Next button should be disabled
    const nextBtn = page.locator(PaginationSelectors.nextPageBtn);
    await expect(nextBtn).toBeDisabled();
  });

  test('TC-DL-009-10: Verify images per page setting persists', async ({ page }) => {
    const imagesPerPage = page.locator(PaginationSelectors.imagesPerPageDropdown);
    await imagesPerPage.selectOption({ value: '50' });

    // Navigate away and back
    await page.goBack();
    const sessionList = page.locator(SessionSelectors.sessionList);
    await sessionList.first().click();

    // Verify setting persists
    const newValue = await imagesPerPage.inputValue();
    expect(newValue).toBe('50');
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
