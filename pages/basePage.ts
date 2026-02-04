import { Page, Locator } from '@playwright/test';

export class BasePage {
    protected readonly page: Page;

    constructor(page: Page) {
        this.page = page;
    }

    /**
     * Navigate to URL
     */
    async navigate(url: string): Promise<void> {
        await this.page.goto(url, { waitUntil: 'domcontentloaded' });
    }

    /**
     * Wait for page to fully load
     */
    async waitForPageLoad(): Promise<void> {
        await this.page.waitForLoadState('networkidle');
    }

    /**
     * Fill input field with validation
     */
    async fillInput(locator: Locator, value: string, fieldName: string): Promise<void> {
        await locator.waitFor({ state: 'visible' });
        await locator.clear();
        await locator.fill(value);
        console.log(`✓ Filled ${fieldName}: ${value}`);
    }

    /**
     * Click element with wait
     */
    async clickElement(locator: Locator, elementName: string): Promise<void> {
        await locator.waitFor({ state: 'visible' });
        await locator.click();
        console.log(`✓ Clicked ${elementName}`);
    }

    /**
     * Get text from element
     */
    async getElementText(locator: Locator): Promise<string> {
        await locator.waitFor({ state: 'visible' });
        const text = await locator.textContent();
        return text?.trim() || '';
    }

    /**
     * Check if element is visible
     */
    async isElementVisible(locator: Locator, timeout: number = 5000): Promise<boolean> {
        try {
            await locator.waitFor({ state: 'visible', timeout });
            return true;
        } catch {
            return false;
        }
    }

    /**
     * Take screenshot
     */
    async takeScreenshot(name: string): Promise<void> {
        await this.page.screenshot({
            path: `screenshots/${name}-${Date.now()}.png`,
            fullPage: true
        });
    }
}