# Test Specifications Summary

This document summarizes the Playwright test specifications created based on the URS (User Requirements Specification) from the Dataverse-Projects&Features document.

## Overview

- **Total Test Specs**: 20 files
- **Total Test Cases**: 200+ individual test cases
- **Selector Files**: 8 JSON files
- **Framework**: Playwright with TypeScript

---

## Test Specs by Category

### General Features (GEN) - 10 Specs

| File | URS ID | Title | Test Cases |
|------|--------|-------|------------|
| `URS-DV-GEN-001.spec.ts` | URS-DV-GEN-001 | Login Page | 10 |
| `URS-DV-GEN-002.spec.ts` | URS-DV-GEN-002 | Epic/Project/Session Creation | 10 |
| `URS-DV-GEN-003.spec.ts` | URS-DV-GEN-003 | Session Types | 8 |
| `URS-DV-GEN-004.spec.ts` | URS-DV-GEN-004 | Session Details | 8 |
| `URS-DV-GEN-005.spec.ts` | URS-DV-GEN-005 | Label and Taxonomy Management | 10 |
| `URS-DV-GEN-006.spec.ts` | URS-DV-GEN-006 | Structures (Checklists) | 8 |
| `URS-DV-GEN-016.spec.ts` | URS-DV-GEN-016 | Image Manipulation Panel | 12 |
| `URS-DV-GEN-018.spec.ts` | URS-DV-GEN-018 | Upload JSON | 10 |
| `URS-DV-GEN-019.spec.ts` | URS-DV-GEN-019 | Download JSON | 10 |
| `URS-DV-GEN-020.spec.ts` | URS-DV-GEN-020 | Shortcut Keys | 10 |

### Data Labelling (DL) - 7 Specs

| File | URS ID | Title | Test Cases |
|------|--------|-------|------------|
| `URS-DV-DL-007.spec.ts` | URS-DV-DL-007 | Image Status | 10 |
| `URS-DV-DL-008.spec.ts` | URS-DV-DL-008 | Label and Patient ID Filter | 10 |
| `URS-DV-DL-009.spec.ts` | URS-DV-DL-009 | Page Grid and Navigation | 10 |
| `URS-DV-DL-010.spec.ts` | URS-DV-DL-010 | Image ID Search | 10 |
| `URS-DV-DL-011.spec.ts` | URS-DV-DL-011 | Image Selection and Count | 10 |
| `URS-DV-DL-012.spec.ts` | URS-DV-DL-012 | Image View Panel | 10 |
| `URS-DV-DL-013.spec.ts` | URS-DV-DL-013 | Tagging | 10 |

### Data Annotation (DA) - 2 Specs

| File | URS ID | Title | Test Cases |
|------|--------|-------|------------|
| `URS-DV-DA-014.spec.ts` | URS-DV-DA-014 | Taxonomy (Annotation Window) | 10 |
| `URS-DV-DA-015.spec.ts` | URS-DV-DA-015 | Hide/Unhide/Delete Annotations | 10 |

### Quality Control (QC) - 1 Spec

| File | URS ID | Title | Test Cases |
|------|--------|-------|------------|
| `URS-DV-QC-017.spec.ts` | URS-DV-QC-017 | QC Workflow | 10 |

---

## Selector Files

| File | Description | URS Coverage |
|------|-------------|--------------|
| `login.json` | Login page selectors | GEN-001 |
| `session.json` | Session/Epic/Project management | GEN-002, 003, 004, 005, 006 |
| `dataLabelling.json` | Grid, filters, pagination, search, preview, tagging | DL-007 to DL-013 |
| `annotation.json` | Annotation window, tools, list | DA-014, DA-015 |
| `imageManipulation.json` | Image controls, comments | GEN-016 |
| `qcWorkflow.json` | QC actions and status | QC-017 |
| `jsonOperations.json` | Upload/download functionality | GEN-018, GEN-019 |
| `shortcuts.json` | Keyboard shortcuts | GEN-020 |

---

## URS Requirements Mapping

### GEN - General Features

| URS ID | Requirement | Test Spec |
|--------|-------------|-----------|
| URS-DV-GEN-001 | Login page - user login/logout with credentials | `URS-DV-GEN-001.spec.ts` |
| URS-DV-GEN-002 | Epic/project/session creation, update, delete | `URS-DV-GEN-002.spec.ts` |
| URS-DV-GEN-003 | Session types: label, annotate, measure, checklist | `URS-DV-GEN-003.spec.ts` |
| URS-DV-GEN-004 | Assign members, reviewers, labels, taxonomies, SOPs | `URS-DV-GEN-004.spec.ts` |
| URS-DV-GEN-005 | Manage tags/labels and taxonomies | `URS-DV-GEN-005.spec.ts` |
| URS-DV-GEN-006 | Create/update checklists for visual inspection | `URS-DV-GEN-006.spec.ts` |
| URS-DV-GEN-016 | Image manipulation: contrast, brightness, zoom, flip, invert, rotate | `URS-DV-GEN-016.spec.ts` |
| URS-DV-GEN-018 | Upload JSON file or dataset link | `URS-DV-GEN-018.spec.ts` |
| URS-DV-GEN-019 | Download resources with session name | `URS-DV-GEN-019.spec.ts` |
| URS-DV-GEN-020 | Shortcut keys for navigation and selection | `URS-DV-GEN-020.spec.ts` |

### DL - Data Labelling Session

| URS ID | Requirement | Test Spec |
|--------|-------------|-----------|
| URS-DV-DL-007 | Image status stages: activity, review, accepted, rejected | `URS-DV-DL-007.spec.ts` |
| URS-DV-DL-008 | Filter by labels or patient IDs | `URS-DV-DL-008.spec.ts` |
| URS-DV-DL-009 | Page navigation and images per page | `URS-DV-DL-009.spec.ts` |
| URS-DV-DL-010 | Search image by filepath | `URS-DV-DL-010.spec.ts` |
| URS-DV-DL-011 | Select images and display count | `URS-DV-DL-011.spec.ts` |
| URS-DV-DL-012 | Preview selected image | `URS-DV-DL-012.spec.ts` |
| URS-DV-DL-013 | Select and apply labels/tags | `URS-DV-DL-013.spec.ts` |

### DA - Data Annotation

| URS ID | Requirement | Test Spec |
|--------|-------------|-----------|
| URS-DV-DA-014 | Annotation window with taxonomy list | `URS-DV-DA-014.spec.ts` |
| URS-DV-DA-015 | Hide/unhide/delete annotations | `URS-DV-DA-015.spec.ts` |

### QC - Quality Control

| URS ID | Requirement | Test Spec |
|--------|-------------|-----------|
| URS-DV-QC-017 | Submit for review, accept/reject workflow | `URS-DV-QC-017.spec.ts` |

---

## Running Tests

```bash
# Run all tests
npm test

# Run specific URS test
npx playwright test tests/URS-DV-GEN-001.spec.ts

# Run tests by category
npx playwright test tests/URS-DV-GEN-*.spec.ts  # General features
npx playwright test tests/URS-DV-DL-*.spec.ts   # Data labelling
npx playwright test tests/URS-DV-DA-*.spec.ts   # Data annotation
npx playwright test tests/URS-DV-QC-*.spec.ts   # Quality control

# Run in headed mode
npx playwright test --headed

# Run specific browser
npx playwright test --project=chromium
npx playwright test --project=firefox
npx playwright test --project=webkit

# View report
npx playwright show-report
```

---

## Next Steps

1. **Extract Selectors**: Run `npm run extract:selectors` or manually inspect the live application to get actual selectors
2. **Update Selectors**: Replace placeholder selectors in JSON files with actual values from the application
3. **Configure Test Data**: Update `test-data/test-data.ts` with valid test credentials and URLs
4. **Run Tests**: Execute tests and fix any selector mismatches
5. **Export CSV Files**: When available, export `URS_SRS_SDS_V1.csv` and `Test_Cases_V1.csv` for SRS/SDS references

---

## File Structure

```
OM-dataverse/
├── tests/
│   ├── URS-DV-GEN-001.spec.ts   # Login
│   ├── URS-DV-GEN-002.spec.ts   # Epic/Project/Session
│   ├── URS-DV-GEN-003.spec.ts   # Session Types
│   ├── URS-DV-GEN-004.spec.ts   # Session Details
│   ├── URS-DV-GEN-005.spec.ts   # Labels/Taxonomies
│   ├── URS-DV-GEN-006.spec.ts   # Checklists
│   ├── URS-DV-DL-007.spec.ts    # Image Status
│   ├── URS-DV-DL-008.spec.ts    # Label/Patient Filter
│   ├── URS-DV-DL-009.spec.ts    # Page Grid
│   ├── URS-DV-DL-010.spec.ts    # Image Search
│   ├── URS-DV-DL-011.spec.ts    # Image Selection
│   ├── URS-DV-DL-012.spec.ts    # Image Preview
│   ├── URS-DV-DL-013.spec.ts    # Tagging
│   ├── URS-DV-DA-014.spec.ts    # Annotation Window
│   ├── URS-DV-DA-015.spec.ts    # Hide/Delete Annotations
│   ├── URS-DV-GEN-016.spec.ts   # Image Manipulation
│   ├── URS-DV-QC-017.spec.ts    # QC Workflow
│   ├── URS-DV-GEN-018.spec.ts   # Upload JSON
│   ├── URS-DV-GEN-019.spec.ts   # Download JSON
│   └── URS-DV-GEN-020.spec.ts   # Shortcuts
├── selectors/
│   ├── login.json
│   ├── session.json
│   ├── dataLabelling.json
│   ├── annotation.json
│   ├── imageManipulation.json
│   ├── qcWorkflow.json
│   ├── jsonOperations.json
│   ├── shortcuts.json
│   └── index.ts
├── pages/
│   ├── basePage.ts
│   └── loginPage.ts
├── test-data/
│   └── test-data.ts
└── requirements/
    └── Dataverse-Projects&Features(URS_V1).csv
```

---

## Test Case Naming Convention

All test cases follow the pattern: `TC-{CATEGORY}-{URS_NUM}-{TEST_NUM}`

- **TC**: Test Case prefix
- **CATEGORY**: GEN, DL, DA, or QC
- **URS_NUM**: 3-digit URS requirement number (001-020)
- **TEST_NUM**: 2-digit test case number within the spec (01-10)

Example: `TC-GEN-001-05` = Test Case 5 for URS-DV-GEN-001 (Email validation error)
