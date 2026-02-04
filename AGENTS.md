# Repository Guidelines

## Project Structure & Module Organization
- `tests/`: Playwright specs (`*.spec.ts`) for end-to-end flows.
- `pages/`: Page Object Model classes (e.g., `basePage.ts`, `loginPage.ts`).
- `selectors/`: JSON selector maps and exports (e.g., `login.json`, `index.ts`).
- `scripts/`: Utilities such as selector extraction (`extractSelectors.ts`).
- `utiles/`: Shared utilities (note the intentional misspelling), e.g., `ocrService.ts`.
- `test-data/`: Config, URLs, and fixtures read from env vars.
- `playwright-report/`, `test-results/`, `screenshots/`: Test artifacts.

## Build, Test, and Development Commands
- `npm ci`: Install pinned dependencies for CI parity.
- `npx playwright install --with-deps`: Install browser binaries locally.
- `npm test`: Run the Playwright suite.
- `npx playwright test -g "TC001"`: Run tests matching a title.
- `npx playwright test --headed`: Run with a visible browser.
- `npm run extract:selectors`: Pull `data-testid` selectors from the app.
- `npx playwright show-report`: Open the latest HTML report.

## Coding Style & Naming Conventions
- TypeScript with `strict` mode enabled (see `tsconfig.json`).
- Indentation: 2 spaces, no tabs (match existing files).
- Files: `camelCase` for modules (`loginPage.ts`); tests end in `*.spec.ts`.
- Classes: `PascalCase` (e.g., `LoginPage`); variables/functions: `camelCase`.
- No formatter or linter is configured; keep changes minimal and consistent.

## Testing Guidelines
- Framework: `@playwright/test`.
- Test naming: `tests/<feature>.spec.ts`; test titles include IDs (e.g., `TC001`).
- Run locally with `npm test` or `npx playwright test`.
- Artifacts (screenshots/report) are expected after runs.

## Commit & Pull Request Guidelines
- No commit history exists yet on `main`, so no established message convention.
- Suggested format: short, imperative summaries (e.g., "Add login captcha retry").
- PRs should include a clear summary, test command/results, and screenshots for UI changes.

## Security & Configuration
- Do not commit `.env`. Use `.env.example` as the template.
- Required env vars: `GEMINI_API_KEY`, `APP_USERNAME`, `APP_PASSWORD`.

