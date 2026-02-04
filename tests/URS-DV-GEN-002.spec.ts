/**
 * Test Specification for URS-DV-GEN-002: Epic/Project/Session Creation
 *
 * URS Requirement: The user (specific role) shall be able to create an epic/project/session,
 * within which multiple sessions can be created, updated, and deleted.
 *
 * Test Cases:
 * - TC-GEN-002-01: Verify user can create a new epic
 * - TC-GEN-002-02: Verify user can create a project within an epic
 * - TC-GEN-002-03: Verify user can create a session within a project
 * - TC-GEN-002-04: Verify user can update an existing epic
 * - TC-GEN-002-05: Verify user can update an existing project
 * - TC-GEN-002-06: Verify user can update an existing session
 * - TC-GEN-002-07: Verify user can delete a session
 * - TC-GEN-002-08: Verify user can delete a project
 * - TC-GEN-002-09: Verify user can delete an epic
 * - TC-GEN-002-10: Verify multiple sessions can be created within a project
 */

import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/loginPage';
import { TestData } from '../test-data/test-data';
import { SessionSelectors } from '../selectors';

test.describe('URS-DV-GEN-002: Epic/Project/Session Creation', () => {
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

  test('TC-GEN-002-01: Verify user can create a new epic', async ({ page }) => {
    // Click create epic button
    const createEpicBtn = page.locator(SessionSelectors.createEpicBtn);
    await createEpicBtn.click();

    // Enter epic name
    const epicNameInput = page.locator(SessionSelectors.epicNameInput);
    await epicNameInput.fill('Test Epic ' + Date.now());

    // Save the epic
    const saveBtn = page.locator(SessionSelectors.saveBtn);
    await saveBtn.click();

    // Verify epic appears in the list
    const epicList = page.locator(SessionSelectors.epicList);
    await expect(epicList).toContainText('Test Epic');
  });

  test('TC-GEN-002-02: Verify user can create a project within an epic', async ({ page }) => {
    // First, select an existing epic or create one
    const epicList = page.locator(SessionSelectors.epicList);
    await epicList.first().click();

    // Click create project button
    const createProjectBtn = page.locator(SessionSelectors.createProjectBtn);
    await createProjectBtn.click();

    // Enter project name
    const projectNameInput = page.locator(SessionSelectors.projectNameInput);
    await projectNameInput.fill('Test Project ' + Date.now());

    // Save the project
    const saveBtn = page.locator(SessionSelectors.saveBtn);
    await saveBtn.click();

    // Verify project appears in the list
    const projectList = page.locator(SessionSelectors.projectList);
    await expect(projectList).toContainText('Test Project');
  });

  test('TC-GEN-002-03: Verify user can create a session within a project', async ({ page }) => {
    // Navigate to a project
    const projectList = page.locator(SessionSelectors.projectList);
    await projectList.first().click();

    // Click create session button
    const createSessionBtn = page.locator(SessionSelectors.createSessionBtn);
    await createSessionBtn.click();

    // Enter session name
    const sessionNameInput = page.locator(SessionSelectors.sessionNameInput);
    await sessionNameInput.fill('Test Session ' + Date.now());

    // Save the session
    const saveBtn = page.locator(SessionSelectors.saveBtn);
    await saveBtn.click();

    // Verify session appears in the list
    const sessionList = page.locator(SessionSelectors.sessionList);
    await expect(sessionList).toContainText('Test Session');
  });

  test('TC-GEN-002-04: Verify user can update an existing epic', async ({ page }) => {
    // Select an epic
    const epicList = page.locator(SessionSelectors.epicList);
    await epicList.first().click();

    // Click edit button
    const editBtn = page.locator(SessionSelectors.editBtn);
    await editBtn.click();

    // Update epic name
    const epicNameInput = page.locator(SessionSelectors.epicNameInput);
    await epicNameInput.clear();
    await epicNameInput.fill('Updated Epic ' + Date.now());

    // Save changes
    const saveBtn = page.locator(SessionSelectors.saveBtn);
    await saveBtn.click();

    // Verify epic name is updated
    await expect(epicList.first()).toContainText('Updated Epic');
  });

  test('TC-GEN-002-05: Verify user can update an existing project', async ({ page }) => {
    // Navigate to a project
    const projectList = page.locator(SessionSelectors.projectList);
    await projectList.first().click();

    // Click edit button
    const editBtn = page.locator(SessionSelectors.editBtn);
    await editBtn.click();

    // Update project name
    const projectNameInput = page.locator(SessionSelectors.projectNameInput);
    await projectNameInput.clear();
    await projectNameInput.fill('Updated Project ' + Date.now());

    // Save changes
    const saveBtn = page.locator(SessionSelectors.saveBtn);
    await saveBtn.click();

    // Verify project name is updated
    await expect(projectList.first()).toContainText('Updated Project');
  });

  test('TC-GEN-002-06: Verify user can update an existing session', async ({ page }) => {
    // Navigate to a session
    const sessionList = page.locator(SessionSelectors.sessionList);
    await sessionList.first().click();

    // Click edit button
    const editBtn = page.locator(SessionSelectors.editBtn);
    await editBtn.click();

    // Update session name
    const sessionNameInput = page.locator(SessionSelectors.sessionNameInput);
    await sessionNameInput.clear();
    await sessionNameInput.fill('Updated Session ' + Date.now());

    // Save changes
    const saveBtn = page.locator(SessionSelectors.saveBtn);
    await saveBtn.click();

    // Verify session name is updated
    await expect(sessionList.first()).toContainText('Updated Session');
  });

  test('TC-GEN-002-07: Verify user can delete a session', async ({ page }) => {
    // Navigate to a session
    const sessionList = page.locator(SessionSelectors.sessionList);
    const initialCount = await sessionList.count();

    // Click on session and delete
    await sessionList.first().click();
    const deleteBtn = page.locator(SessionSelectors.deleteBtn);
    await deleteBtn.click();

    // Confirm deletion
    const confirmBtn = page.locator(SessionSelectors.confirmDeleteBtn);
    await confirmBtn.click();

    // Verify session is removed
    await expect(sessionList).toHaveCount(initialCount - 1);
  });

  test('TC-GEN-002-08: Verify user can delete a project', async ({ page }) => {
    // Navigate to projects
    const projectList = page.locator(SessionSelectors.projectList);
    const initialCount = await projectList.count();

    // Click on project and delete
    await projectList.first().click();
    const deleteBtn = page.locator(SessionSelectors.deleteBtn);
    await deleteBtn.click();

    // Confirm deletion
    const confirmBtn = page.locator(SessionSelectors.confirmDeleteBtn);
    await confirmBtn.click();

    // Verify project is removed
    await expect(projectList).toHaveCount(initialCount - 1);
  });

  test('TC-GEN-002-09: Verify user can delete an epic', async ({ page }) => {
    // Navigate to epics
    const epicList = page.locator(SessionSelectors.epicList);
    const initialCount = await epicList.count();

    // Click on epic and delete
    await epicList.first().click();
    const deleteBtn = page.locator(SessionSelectors.deleteBtn);
    await deleteBtn.click();

    // Confirm deletion
    const confirmBtn = page.locator(SessionSelectors.confirmDeleteBtn);
    await confirmBtn.click();

    // Verify epic is removed
    await expect(epicList).toHaveCount(initialCount - 1);
  });

  test('TC-GEN-002-10: Verify multiple sessions can be created within a project', async ({ page }) => {
    // Navigate to a project
    const projectList = page.locator(SessionSelectors.projectList);
    await projectList.first().click();

    const sessionList = page.locator(SessionSelectors.sessionList);
    const initialCount = await sessionList.count();

    // Create first session
    const createSessionBtn = page.locator(SessionSelectors.createSessionBtn);
    await createSessionBtn.click();
    const sessionNameInput = page.locator(SessionSelectors.sessionNameInput);
    await sessionNameInput.fill('Session A ' + Date.now());
    const saveBtn = page.locator(SessionSelectors.saveBtn);
    await saveBtn.click();

    // Create second session
    await createSessionBtn.click();
    await sessionNameInput.fill('Session B ' + Date.now());
    await saveBtn.click();

    // Verify both sessions exist
    await expect(sessionList).toHaveCount(initialCount + 2);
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
