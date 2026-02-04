import { Page, Locator } from '@playwright/test';
import { LoginSelectors } from '../selectors';
import { BasePage } from './basePage';
import { OCRService } from '../utiles/ocrService';
import { solveCaptchaManually } from '../captcha/manual/handler';
import { solveCaptchaAutomated } from '../captcha/automated/handler';

export class LoginPage extends BasePage {
    // Page elements
    private readonly emailInput: Locator;
    private readonly passwordInput: Locator;
    private readonly captchaInput: Locator;
    private readonly captchaImage: Locator;
    private readonly continueButton: Locator;
    private readonly forgotPasswordLink: Locator;
    private readonly emailErrorMessage: Locator;
    private readonly passwordErrorMessage: Locator;
    private readonly captchaErrorMessage: Locator;
    private readonly passwordToggle: Locator;

    constructor(page: Page) {
        super(page);

        // Initialize locators from selectors file
        this.emailInput = page.locator(LoginSelectors.email);
        this.passwordInput = page.locator(LoginSelectors.password);
        this.captchaInput = page.locator(LoginSelectors.captchaInput);
        this.captchaImage = page.locator(LoginSelectors.captchaImage);
        this.continueButton = page.locator(LoginSelectors.continueBtn);
        this.forgotPasswordLink = page.locator(LoginSelectors.forgotPassword);
        this.emailErrorMessage = page.locator(LoginSelectors.emailError);
        this.passwordErrorMessage = page.locator(LoginSelectors.passwordError);
        this.captchaErrorMessage = page.locator(LoginSelectors.captchaError);
        this.passwordToggle = page.locator(LoginSelectors.passwordToggle);
    }

    /**
     * Navigate to login page
     */
    async navigateToLogin(url: string): Promise<void> {
        await this.navigate(url);
        await this.waitForPageLoad();
    }

    /**
     * Enter email address
     */
    async enterEmail(email: string): Promise<void> {
        await this.fillInput(this.emailInput, email, 'Email');
    }

    /**
     * Enter password
     */
    async enterPassword(password: string): Promise<void> {
        await this.fillInput(this.passwordInput, password, 'Password');
    }

    /**
     * Enter captcha code
     */
    async enterCaptcha(captcha: string): Promise<void> {
        await this.fillInput(this.captchaInput, captcha, 'Captcha');
    }

    /**
     * Click continue/login button
     */
    async clickContinue(): Promise<void> {
        await this.clickElement(this.continueButton, 'Continue Button');
    }

    /**
     * Click forgot password link
     */
    async clickForgotPassword(): Promise<void> {
        await this.clickElement(this.forgotPasswordLink, 'Forgot Password Link');
    }

    /**
     * Toggle password visibility
     */
    async togglePasswordVisibility(): Promise<void> {
        await this.clickElement(this.passwordToggle, 'Password Toggle');
    }

    /**
     * Complete login flow
     */
    async login(email: string, password: string, captcha: string): Promise<void> {
        await this.enterEmail(email);
        await this.enterPassword(password);
        await this.enterCaptcha(captcha);
        await this.clickContinue();
    }

    /**
     * Get email validation error message
     */
    async getEmailError(): Promise<string> {
        return await this.getElementText(this.emailErrorMessage);
    }

    /**
     * Get password validation error message
     */
    async getPasswordError(): Promise<string> {
        return await this.getElementText(this.passwordErrorMessage);
    }

    /**
     * Get captcha validation error message
     */
    async getCaptchaError(): Promise<string> {
        return await this.getElementText(this.captchaErrorMessage);
    }

    /**
     * Check if email error is visible
     */
    async isEmailErrorVisible(): Promise<boolean> {
        return await this.isElementVisible(this.emailErrorMessage);
    }

    /**
     * Check if password error is visible
     */
    async isPasswordErrorVisible(): Promise<boolean> {
        return await this.isElementVisible(this.passwordErrorMessage);
    }

    /**
     * Check if captcha error is visible
     */
    async isCaptchaErrorVisible(): Promise<boolean> {
        return await this.isElementVisible(this.captchaErrorMessage);
    }

    /**
     * Extract captcha text from image and enter it
     */
    async extractAndEnterCaptcha(): Promise<string> {
        await this.captchaImage.waitFor({ state: 'visible', timeout: 10000 });

        // Wait for captcha to fully render before screenshot
        console.log('Waiting 3 seconds for captcha to fully render...');
        await this.page.waitForTimeout(3000);

        const imageBuffer = await this.captchaImage.screenshot();

        const ocrService = new OCRService();

        // Save captcha image for debugging
        ocrService.saveCaptchaImage(imageBuffer, 'captcha-attempt.png');

        const captchaText = await ocrService.extractCaptchaWithRetry(imageBuffer);

        console.log(`Extracted captcha: ${captchaText}`);

        await this.enterCaptcha(captchaText);

        return captchaText;
    }

    /**
     * Complete login flow with dynamic captcha extraction
     */
    async loginWithDynamicCaptcha(email: string, password: string): Promise<void> {
        await this.enterEmail(email);
        await this.enterPassword(password);
        // CAPTCHA handling mode: 'manual' (default), 'ocr', or 'automated'
        // Default to 'manual' to avoid calling OCR/generative APIs during test runs.
        const mode = (process.env.CAPTCHA_MODE || 'manual').toLowerCase();

        if (mode === 'manual') {
            // Pause and wait for human to solve CAPTCHA in the opened browser
            await solveCaptchaManually(this.page, { waitTimeout: 0 });
        } else if (mode === 'automated') {
            // Use third-party provider (e.g., 2Captcha) to solve and inject token
            await solveCaptchaAutomated(this.page, { apiKey: process.env.CAPTCHA_API_KEY });
        } else {
            // Default: OCR-based extraction already implemented in this page
            await this.extractAndEnterCaptcha();
        }

        await this.clickContinue();
    }

    /**
     * Extract all data attributes from page
     */
    async extractDataAttributes(): Promise<DataAttribute[]> {
        return await this.page.evaluate(() => {
            const allElements = document.querySelectorAll('*');
            const dataAttributes: DataAttribute[] = [];

            allElements.forEach(el => {
                const attrs = el.attributes;
                for (let i = 0; i < attrs.length; i++) {
                    if (attrs[i].name.startsWith('data-')) {
                        dataAttributes.push({
                            element: el.tagName,
                            attribute: attrs[i].name,
                            value: attrs[i].value,
                            selector: el.id ? `#${el.id}` :
                                el.className ? `.${el.className.split(' ')[0]}` :
                                    el.tagName
                        });
                    }
                }
            });

            return dataAttributes;
        });
    }
}

// Type definition for data attributes
interface DataAttribute {
    element: string;
    attribute: string;
    value: string;
    selector: string;
}
