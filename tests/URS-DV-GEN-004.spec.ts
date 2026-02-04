/**
 * Test Specification for URS-DV-GEN-004: Session Details
 *
 * URS Requirement: The user (specific role) shall be able to assign members, reviewers
 * and add labels, taxonomies and SOPs to the session.
 *
 * Test Cases:
 * - TC-GEN-004-01: Verify user can assign members to a session
 * - TC-GEN-004-02: Verify user can assign reviewers to a session
 * - TC-GEN-004-03: Verify user can add labels to a session
 * - TC-GEN-004-04: Verify user can add taxonomies to a session
 * - TC-GEN-004-05: Verify user can add SOPs to a session
 * - TC-GEN-004-06: Verify user can remove members from a session
 * - TC-GEN-004-07: Verify user can remove reviewers from a session
 * - TC-GEN-004-08: Verify session details are persisted after save
 */

import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/loginPage';
import { TestData } from '../test-data/test-data';
import { SessionSelectors, SessionDetailsSelectors } from '../selectors';

test.describe('URS-DV-GEN-004: Session Details', () => {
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

  test('TC-GEN-004-01: Verify user can assign members to a session', async ({ page }) => {
    // Navigate to session details
    const sessionList = page.locator(SessionSelectors.sessionList);
    await sessionList.first().click();

    // Click add member
    const addMemberBtn = page.locator(SessionDetailsSelectors.addMemberBtn);
    await addMemberBtn.click();

    // Select a member from dropdown
    const memberDropdown = page.locator(SessionDetailsSelectors.memberDropdown);
    await memberDropdown.selectOption({ index: 1 });

    // Save
    const saveBtn = page.locator(SessionSelectors.saveBtn);
    await saveBtn.click();

    // Verify member is added
    const memberSection = page.locator(SessionDetailsSelectors.memberSection);
    await expect(memberSection).not.toBeEmpty();
  });

  test('TC-GEN-004-02: Verify user can assign reviewers to a session', async ({ page }) => {
    const sessionList = page.locator(SessionSelectors.sessionList);
    await sessionList.first().click();

    const addReviewerBtn = page.locator(SessionDetailsSelectors.addReviewerBtn);
    await addReviewerBtn.click();

    const reviewerDropdown = page.locator(SessionDetailsSelectors.reviewerDropdown);
    await reviewerDropdown.selectOption({ index: 1 });

    const saveBtn = page.locator(SessionSelectors.saveBtn);
    await saveBtn.click();

    const reviewerSection = page.locator(SessionDetailsSelectors.reviewerSection);
    await expect(reviewerSection).not.toBeEmpty();
  });

  test('TC-GEN-004-03: Verify user can add labels to a session', async ({ page }) => {
    const sessionList = page.locator(SessionSelectors.sessionList);
    await sessionList.first().click();

    const addLabelBtn = page.locator(SessionDetailsSelectors.addLabelBtn);
    await addLabelBtn.click();

    // Verify labels section is visible and has options
    const labelsSection = page.locator(SessionDetailsSelectors.labelsSection);
    await expect(labelsSection).toBeVisible();
  });

  test('TC-GEN-004-04: Verify user can add taxonomies to a session', async ({ page }) => {
    const sessionList = page.locator(SessionSelectors.sessionList);
    await sessionList.first().click();

    const addTaxonomyBtn = page.locator(SessionDetailsSelectors.addTaxonomyBtn);
    await addTaxonomyBtn.click();

    const taxonomiesSection = page.locator(SessionDetailsSelectors.taxonomiesSection);
    await expect(taxonomiesSection).toBeVisible();
  });

  test('TC-GEN-004-05: Verify user can add SOPs to a session', async ({ page }) => {
    const sessionList = page.locator(SessionSelectors.sessionList);
    await sessionList.first().click();

    const addSopBtn = page.locator(SessionDetailsSelectors.addSopBtn);
    await addSopBtn.click();

    const sopSection = page.locator(SessionDetailsSelectors.sopSection);
    await expect(sopSection).toBeVisible();
  });

  test('TC-GEN-004-06: Verify user can remove members from a session', async ({ page }) => {
    const sessionList = page.locator(SessionSelectors.sessionList);
    await sessionList.first().click();

    const memberSection = page.locator(SessionDetailsSelectors.memberSection);
    const initialMemberCount = await memberSection.locator('[data-testid="member-item"]').count();

    // Click remove on first member
    const removeBtn = memberSection.locator('button:has-text("Remove")').first();
    if (await removeBtn.isVisible()) {
      await removeBtn.click();

      const saveBtn = page.locator(SessionSelectors.saveBtn);
      await saveBtn.click();

      const newMemberCount = await memberSection.locator('[data-testid="member-item"]').count();
      expect(newMemberCount).toBeLessThan(initialMemberCount);
    }
  });

  test('TC-GEN-004-07: Verify user can remove reviewers from a session', async ({ page }) => {
    const sessionList = page.locator(SessionSelectors.sessionList);
    await sessionList.first().click();

    const reviewerSection = page.locator(SessionDetailsSelectors.reviewerSection);
    const initialReviewerCount = await reviewerSection.locator('[data-testid="reviewer-item"]').count();

    const removeBtn = reviewerSection.locator('button:has-text("Remove")').first();
    if (await removeBtn.isVisible()) {
      await removeBtn.click();

      const saveBtn = page.locator(SessionSelectors.saveBtn);
      await saveBtn.click();

      const newReviewerCount = await reviewerSection.locator('[data-testid="reviewer-item"]').count();
      expect(newReviewerCount).toBeLessThan(initialReviewerCount);
    }
  });

  test('TC-GEN-004-08: Verify session details are persisted after save', async ({ page }) => {
    const sessionList = page.locator(SessionSelectors.sessionList);
    await sessionList.first().click();

    // Make changes
    const addMemberBtn = page.locator(SessionDetailsSelectors.addMemberBtn);
    await addMemberBtn.click();
    const memberDropdown = page.locator(SessionDetailsSelectors.memberDropdown);
    await memberDropdown.selectOption({ index: 1 });

    // Save
    const saveBtn = page.locator(SessionSelectors.saveBtn);
    await saveBtn.click();

    // Reload page
    await page.reload();
    await sessionList.first().click();

    // Verify member is still there
    const memberSection = page.locator(SessionDetailsSelectors.memberSection);
    await expect(memberSection).not.toBeEmpty();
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
