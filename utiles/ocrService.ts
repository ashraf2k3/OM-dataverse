import * as fs from 'fs';
import * as path from 'path';
import { GoogleGenerativeAI } from '@google/generative-ai';

export class OCRService {
    private readonly genAI: GoogleGenerativeAI;
    private readonly model: string;

    constructor() {
        const apiKey = process.env.GEMINI_API_KEY || '';

        if (!apiKey) {
            throw new Error('Missing GEMINI_API_KEY environment variable');
        }

        this.genAI = new GoogleGenerativeAI(apiKey);
        // Use gemini-2.5-flash for better accuracy
        this.model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
    }

    /**
     * Extract text from captcha image using Gemini Vision API
     */
    async extractCaptchaText(imageBuffer: Buffer): Promise<string> {
        console.log('Extracting captcha text using Gemini Vision...');

        try {
            const model = this.genAI.getGenerativeModel({ model: this.model });

            // Improved prompt with character disambiguation
            const prompt = `Extract ONLY the characters/text shown in this captcha image.
Rules:
- Return ONLY the exact text, no explanation, no quotes, no extra characters
- Be careful with similar characters: 0 vs O, 1 vs l vs I, 5 vs S, 8 vs B
- The captcha typically contains 4-6 alphanumeric characters
- Do not add spaces between characters`;

            const result = await model.generateContent([
                prompt,
                {
                    inlineData: {
                        mimeType: 'image/png',
                        data: imageBuffer.toString('base64')
                    }
                }
            ]);

            const extractedText = result.response.text().trim().replace(/\s/g, '').replace(/\n/g, '');

            console.log(`Captcha extracted: ${extractedText}`);
            return extractedText;
        } catch (error: any) {
            // Handle rate limit errors (429)
            if (error?.status === 429 || error?.message?.includes('429') || error?.message?.includes('quota')) {
                console.error('Gemini API rate limit exceeded. Consider upgrading to a paid plan or waiting.');
            }
            console.error('OCR extraction failed:', error);
            throw error;
        }
    }

    /**
     * Check if error is a rate limit error
     */
    private isRateLimitError(error: any): boolean {
        return error?.status === 429 ||
               error?.message?.includes('429') ||
               error?.message?.includes('quota') ||
               error?.message?.includes('RESOURCE_EXHAUSTED');
    }

    /**
     * Extract captcha with retry logic and exponential backoff for rate limits
     */
    async extractCaptchaWithRetry(imageBuffer: Buffer, maxRetries: number = 3): Promise<string> {
        let lastError: Error | null = null;
        let baseDelay = 3000; // 3 seconds base delay

        for (let attempt = 1; attempt <= maxRetries; attempt++) {
            try {
                console.log(`Captcha extraction attempt ${attempt}/${maxRetries}`);
                const text = await this.extractCaptchaText(imageBuffer);

                if (text && text.length > 0) {
                    return text;
                }

                throw new Error('Empty captcha text returned');
            } catch (error) {
                lastError = error as Error;
                console.log(`Attempt ${attempt} failed: ${lastError.message}`);

                if (attempt < maxRetries) {
                    // Use exponential backoff for rate limit errors
                    const delay = this.isRateLimitError(error)
                        ? baseDelay * Math.pow(2, attempt - 1) // 3s, 6s, 12s...
                        : baseDelay;

                    console.log(`Waiting ${delay}ms before retry...`);
                    await new Promise(resolve => setTimeout(resolve, delay));
                }
            }
        }

        throw new Error(`Failed to extract captcha after ${maxRetries} attempts: ${lastError?.message}`);
    }

    /**
     * Save captcha image for debugging
     */
    saveCaptchaImage(imageBytes: Buffer, filename: string = 'captcha.png'): string {
        const screenshotsDir = path.join(process.cwd(), 'screenshots');

        if (!fs.existsSync(screenshotsDir)) {
            fs.mkdirSync(screenshotsDir, { recursive: true });
        }

        const timestamp = Date.now();
        const filepath = path.join(screenshotsDir, `${timestamp}-${filename}`);
        fs.writeFileSync(filepath, imageBytes);

        console.log(`Captcha image saved: ${filepath}`);
        return filepath;
    }
}
