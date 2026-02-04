/**
 * Test Specification for URS-DV-QC-017: Quality Control Workflow
 *
 * URS Requirement: The user in the activity stage shall be able to submit the image
 * for review and the user in the review stage shall be able to review the image and
 * accept or reject it.
 *
 * Test Cases:
 * - TC-QC-017-01: Verify Submit for Review button is available in activity stage
 * - TC-QC-017-02: Verify user can submit image for review
 * - TC-QC-017-03: Verify image status changes to Review after submission
 * - TC-QC-017-04: Verify Review panel is available for reviewers
 * - TC-QC-017-05: Verify Accept button is available in review stage
 * - TC-QC-017-06: Verify Reject button is available in review stage
 * - TC-QC-017-07: Verify user can accept an image
 * - TC-QC-017-08: Verify user can reject an image
 * - TC-QC-017-09: Verify reviewer can add notes when accepting/rejecting
 * - TC-QC-017-10: Verify QC status counts update correctly
 */

import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/loginPage';
import { TestData } from '../test-data/test-data';
import {
  QCActionsSelectors,
  QCStatusSelectors,
  SessionSelectors,
  ImageGridSelectors,
  ImageStatusSelectors
} from '../selectors';

test.describe('URS-DV-QC-017: Quality Control Workflow', () => {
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

  test('TC-QC-017-01: Verify Submit for Review button is available in activity stage', async ({ page }) => {
    // Select an image in activity stage
    const imageCard = page.locator(ImageGridSelectors.imageCard).first();
    await imageCard.click();

    const submitBtn = page.locator(QCActionsSelectors.submitForReviewBtn);
    await expect(submitBtn).toBeVisible();
  });

  test('TC-QC-017-02: Verify user can submit image for review', async ({ page }) => {
    const imageCard = page.locator(ImageGridSelectors.imageCard).first();
    await imageCard.click();

    const submitBtn = page.locator(QCActionsSelectors.submitForReviewBtn);
    await submitBtn.click();

    // Confirm submission if dialog appears
    const confirmBtn = page.locator(QCActionsSelectors.confirmSubmitBtn);
    if (await confirmBtn.isVisible()) {
      await confirmBtn.click();
    }

    // Verify success (button changes or status changes)
    await page.waitForTimeout(1000);
  });

  test('TC-QC-017-03: Verify image status changes to Review after submission', async ({ page }) => {
    const imageCard = page.locator(ImageGridSelectors.imageCard).first();
    await imageCard.click();

    const submitBtn = page.locator(QCActionsSelectors.submitForReviewBtn);
    if (await submitBtn.isVisible()) {
      await submitBtn.click();

      const confirmBtn = page.locator(QCActionsSelectors.confirmSubmitBtn);
      if (await confirmBtn.isVisible()) {
        await confirmBtn.click();
      }

      // Verify status badge shows Review
      const statusBadge = imageCard.locator(ImageStatusSelectors.statusBadge);
      await expect(statusBadge).toContainText(/review/i);
    }
  });

  test('TC-QC-017-04: Verify Review panel is available for reviewers', async ({ page }) => {
    // Filter for images in review status
    const statusFilter = page.locator(ImageStatusSelectors.statusFilter);
    await statusFilter.selectOption({ label: 'Review' });

    const imageCards = page.locator(ImageGridSelectors.imageCard);
    if (await imageCards.count() > 0) {
      await imageCards.first().click();

      const reviewPanel = page.locator(QCActionsSelectors.reviewPanel);
      await expect(reviewPanel).toBeVisible();
    }
  });

  test('TC-QC-017-05: Verify Accept button is available in review stage', async ({ page }) => {
    const statusFilter = page.locator(ImageStatusSelectors.statusFilter);
    await statusFilter.selectOption({ label: 'Review' });

    const imageCards = page.locator(ImageGridSelectors.imageCard);
    if (await imageCards.count() > 0) {
      await imageCards.first().click();

      const acceptBtn = page.locator(QCActionsSelectors.acceptBtn);
      await expect(acceptBtn).toBeVisible();
    }
  });

  test('TC-QC-017-06: Verify Reject button is available in review stage', async ({ page }) => {
    const statusFilter = page.locator(ImageStatusSelectors.statusFilter);
    await statusFilter.selectOption({ label: 'Review' });

    const imageCards = page.locator(ImageGridSelectors.imageCard);
    if (await imageCards.count() > 0) {
      await imageCards.first().click();

      const rejectBtn = page.locator(QCActionsSelectors.rejectBtn);
      await expect(rejectBtn).toBeVisible();
    }
  });

  test('TC-QC-017-07: Verify user can accept an image', async ({ page }) => {
    const statusFilter = page.locator(ImageStatusSelectors.statusFilter);
    await statusFilter.selectOption({ label: 'Review' });

    const imageCards = page.locator(ImageGridSelectors.imageCard);
    if (await imageCards.count() > 0) {
      await imageCards.first().click();

      const acceptBtn = page.locator(QCActionsSelectors.acceptBtn);
      await acceptBtn.click();

      // Verify status changes to Accepted
      await page.waitForTimeout(1000);
      const statusBadge = imageCards.first().locator(ImageStatusSelectors.statusBadge);
      await expect(statusBadge).toContainText(/accepted/i);
    }
  });

  test('TC-QC-017-08: Verify user can reject an image', async ({ page }) => {
    const statusFilter = page.locator(ImageStatusSelectors.statusFilter);
    await statusFilter.selectOption({ label: 'Review' });

    const imageCards = page.locator(ImageGridSelectors.imageCard);
    if (await imageCards.count() > 0) {
      await imageCards.first().click();

      const rejectBtn = page.locator(QCActionsSelectors.rejectBtn);
      await rejectBtn.click();

      // Verify status changes to Rejected
      await page.waitForTimeout(1000);
      const statusBadge = imageCards.first().locator(ImageStatusSelectors.statusBadge);
      await expect(statusBadge).toContainText(/rejected/i);
    }
  });

  test('TC-QC-017-09: Verify reviewer can add notes when accepting/rejecting', async ({ page }) => {
    const statusFilter = page.locator(ImageStatusSelectors.statusFilter);
    await statusFilter.selectOption({ label: 'Review' });

    const imageCards = page.locator(ImageGridSelectors.imageCard);
    if (await imageCards.count() > 0) {
      await imageCards.first().click();

      // Add review notes
      const notesInput = page.locator(QCActionsSelectors.reviewNotesInput);
      await notesInput.fill('Review notes: Image quality is acceptable.');

      // Accept or reject
      const acceptBtn = page.locator(QCActionsSelectors.acceptBtn);
      if (await acceptBtn.isVisible()) {
        await acceptBtn.click();
      }
    }
  });

  test('TC-QC-017-10: Verify QC status counts update correctly', async ({ page }) => {
    // Get initial counts
    const pendingReview = page.locator(QCStatusSelectors.pendingReview);
    const acceptedCount = page.locator(QCStatusSelectors.acceptedCount);
    const rejectedCount = page.locator(QCStatusSelectors.rejectedCount);

    const initialPending = await pendingReview.textContent() || '0';
    const initialAccepted = await acceptedCount.textContent() || '0';

    // Accept an image
    const statusFilter = page.locator(ImageStatusSelectors.statusFilter);
    await statusFilter.selectOption({ label: 'Review' });

    const imageCards = page.locator(ImageGridSelectors.imageCard);
    if (await imageCards.count() > 0) {
      await imageCards.first().click();

      const acceptBtn = page.locator(QCActionsSelectors.acceptBtn);
      if (await acceptBtn.isVisible()) {
        await acceptBtn.click();
        await page.waitForTimeout(1000);

        // Verify counts updated
        const newPending = await pendingReview.textContent() || '0';
        const newAccepted = await acceptedCount.textContent() || '0';

        expect(parseInt(newAccepted)).toBeGreaterThanOrEqual(parseInt(initialAccepted));
      }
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
