# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Playwright-based end-to-end test automation framework for OM-Dataverse, testing Origin Health's authentication flow. The framework uses Google's Gemini Vision API for automated captcha extraction.

## Commands

```bash
# Extract selectors from the application
npm run extract:selectors

# Run all tests
npm test
# or: npx playwright test

# Run a single test file
npx playwright test tests/example.spec.ts

# Run specific test by title
npx playwright test -g "TC001"

# Run tests in headed mode (visible browser)
npx playwright test --headed

# Run tests on specific browser
npx playwright test --project=chromium
npx playwright test --project=firefox
npx playwright test --project=webkit

# View test report
npx playwright show-report
```

## Environment Variables

Required in `.env`:
- `GEMINI_API_KEY` - Google Gemini API key for captcha OCR
- `GEMINI_MODEL` - (optional) Gemini model, defaults to `gemini-2.0-flash`
- `APP_USERNAME` - Login email for tests
- `APP_PASSWORD` - Login password for tests

## Architecture

### Page Object Model

- `pages/basePage.ts` - Base class with common operations (navigate, fill, click, screenshot)
- `pages/loginPage.ts` - Login page actions extending BasePage, includes dynamic captcha extraction via `loginWithDynamicCaptcha()`

### Selectors

- `selectors/login.json` - JSON file containing login page selectors grouped under `loginFlow`
- `selectors/index.ts` - Exports `IndexSelectors` class and `LoginSelectors` for backward compatibility
- `scripts/extractSelectors.ts` - Script to extract data-testid attributes from the live application

### Utilities

- `utiles/ocrService.ts` - Gemini Vision integration for captcha text extraction with retry logic (note: directory is misspelled "utiles")

### Test Data

- `test-data/test-data.ts` - Credentials, URLs, and error messages; reads from env vars with fallbacks

### Tests

- `tests/` - Playwright test specs following naming convention `*.spec.ts`

## Key Patterns

- Tests use `test.beforeEach` to instantiate page objects with Playwright's `page` fixture
- Captcha handling uses screenshot capture → Gemini Vision API → text extraction
- Failed test screenshots saved to `screenshots/` directory via `afterEach` hook
