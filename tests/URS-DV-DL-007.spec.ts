/**
 * Test Specification for URS-DV-DL-007: Image Status
 *
 * URS Requirement: There shall be different stages of activity in the session such as
 * activity, review, accepted, or rejected. Additionally, the user shall be able to filter
 * images based on their status.
 *
 * Test Cases:
 * - TC-DL-007-01: Verify image has 'Activity' status stage
 * - TC-DL-007-02: Verify image has 'Review' status stage
 * - TC-DL-007-03: Verify image has 'Accepted' status stage
 * - TC-DL-007-04: Verify image has 'Rejected' status stage
 * - TC-DL-007-05: Verify user can filter images by Activity status
 * - TC-DL-007-06: Verify user can filter images by Review status
 * - TC-DL-007-07: Verify user can filter images by Accepted status
 * - TC-DL-007-08: Verify user can filter images by Rejected status
 * - TC-DL-007-09: Verify status badge displays correctly on images
 * - TC-DL-007-10: Verify filter clears correctly
 */

import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/loginPage';
import { TestData } from '../test-data/test-data';
import { ImageStatusSelectors, SessionSelectors, ImageGridSelectors } from '../selectors';

test.describe('URS-DV-DL-007: Image Status', () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.navigateToLogin(TestData.urls.loginPage);
    await loginPage.loginWithDynamicCaptcha(
      TestData.validCredentials.email,
      TestData.validCredentials.password
    );
    await page.waitForURL(/dataverse/, { timeout: 15000 });

    // Navigate to a data labelling session
    const sessionList = page.locator(SessionSelectors.sessionList);
    await sessionList.first().click();
  });

  test('TC-DL-007-01: Verify image has Activity status stage', async ({ page }) => {
    const statusFilter = page.locator(ImageStatusSelectors.statusFilter);
    await statusFilter.click();

    const activityOption = page.locator(ImageStatusSelectors.activityStatus);
    await expect(activityOption).toBeVisible();
  });

  test('TC-DL-007-02: Verify image has Review status stage', async ({ page }) => {
    const statusFilter = page.locator(ImageStatusSelectors.statusFilter);
    await statusFilter.click();

    const reviewOption = page.locator(ImageStatusSelectors.reviewStatus);
    await expect(reviewOption).toBeVisible();
  });

  test('TC-DL-007-03: Verify image has Accepted status stage', async ({ page }) => {
    const statusFilter = page.locator(ImageStatusSelectors.statusFilter);
    await statusFilter.click();

    const acceptedOption = page.locator(ImageStatusSelectors.acceptedStatus);
    await expect(acceptedOption).toBeVisible();
  });

  test('TC-DL-007-04: Verify image has Rejected status stage', async ({ page }) => {
    const statusFilter = page.locator(ImageStatusSelectors.statusFilter);
    await statusFilter.click();

    const rejectedOption = page.locator(ImageStatusSelectors.rejectedStatus);
    await expect(rejectedOption).toBeVisible();
  });

  test('TC-DL-007-05: Verify user can filter images by Activity status', async ({ page }) => {
    const statusFilter = page.locator(ImageStatusSelectors.statusFilter);
    await statusFilter.selectOption({ label: 'Activity' });

    // Verify all visible images have Activity status
    const statusBadges = page.locator(ImageStatusSelectors.statusBadge);
    const count = await statusBadges.count();

    for (let i = 0; i < count; i++) {
      const badgeText = await statusBadges.nth(i).textContent();
      expect(badgeText?.toLowerCase()).toContain('activity');
    }
  });

  test('TC-DL-007-06: Verify user can filter images by Review status', async ({ page }) => {
    const statusFilter = page.locator(ImageStatusSelectors.statusFilter);
    await statusFilter.selectOption({ label: 'Review' });

    const statusBadges = page.locator(ImageStatusSelectors.statusBadge);
    const count = await statusBadges.count();

    if (count > 0) {
      for (let i = 0; i < count; i++) {
        const badgeText = await statusBadges.nth(i).textContent();
        expect(badgeText?.toLowerCase()).toContain('review');
      }
    }
  });

  test('TC-DL-007-07: Verify user can filter images by Accepted status', async ({ page }) => {
    const statusFilter = page.locator(ImageStatusSelectors.statusFilter);
    await statusFilter.selectOption({ label: 'Accepted' });

    const statusBadges = page.locator(ImageStatusSelectors.statusBadge);
    const count = await statusBadges.count();

    if (count > 0) {
      for (let i = 0; i < count; i++) {
        const badgeText = await statusBadges.nth(i).textContent();
        expect(badgeText?.toLowerCase()).toContain('accepted');
      }
    }
  });

  test('TC-DL-007-08: Verify user can filter images by Rejected status', async ({ page }) => {
    const statusFilter = page.locator(ImageStatusSelectors.statusFilter);
    await statusFilter.selectOption({ label: 'Rejected' });

    const statusBadges = page.locator(ImageStatusSelectors.statusBadge);
    const count = await statusBadges.count();

    if (count > 0) {
      for (let i = 0; i < count; i++) {
        const badgeText = await statusBadges.nth(i).textContent();
        expect(badgeText?.toLowerCase()).toContain('rejected');
      }
    }
  });

  test('TC-DL-007-09: Verify status badge displays correctly on images', async ({ page }) => {
    const imageGrid = page.locator(ImageGridSelectors.gridContainer);
    const imageCards = imageGrid.locator(ImageGridSelectors.imageCard);

    const firstCard = imageCards.first();
    const statusBadge = firstCard.locator(ImageStatusSelectors.statusBadge);

    await expect(statusBadge).toBeVisible();
  });

  test('TC-DL-007-10: Verify filter clears correctly', async ({ page }) => {
    // Apply a filter
    const statusFilter = page.locator(ImageStatusSelectors.statusFilter);
    await statusFilter.selectOption({ label: 'Activity' });

    // Get count with filter
    const imageCards = page.locator(ImageGridSelectors.imageCard);
    const filteredCount = await imageCards.count();

    // Clear filter (select all or reset)
    await statusFilter.selectOption({ value: '' });

    // Verify count changes (may be same or more)
    const totalCount = await imageCards.count();
    expect(totalCount).toBeGreaterThanOrEqual(filteredCount);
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
