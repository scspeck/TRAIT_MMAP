# v1.0.0 release audit

Baseline: index.html blob `9bfe158d996eeb7eeeebb13279026be2249e1123`. Static review; browser validation pending. Work is isolated on release/v1.0.0.

| ID | Finding | Acceptance criterion | Status |
|---|---|---|---|
| AUD-001 | Numeric missing checkbox ignored | Active numeric filters honor checkbox; inactive filters unaffected | Automated and controlled browser tests passed |
| AUD-002 | Ambiguous numeric parsing | Explicit parsing policy; repeat scientific demonstration | Implemented; tests passed; scientific benchmark discrepancy under review|
| AUD-003 | Permissive coordinates | Signed decimal degrees and bounds validated | Validated for automated tests, controlled dataset, and MSB mapping counts |
| AUD-004 | Unknown year exclusion | Checkbox works at full observed year range | Automated tests passed |
| AUD-005 | Export field collisions | Original attributes preserved in CSV and GeoJSON | Resolved - core browser validation passed correctly; final regression verification still pending. |
| AUD-006 | Persistent selection | Hidden selected records clearly identified | Resolved - validated closed 17 Dec 2026 |
| AUD-007 | Dataset reset | No stale map layers or records | Resolved - validated and closed 17 Dec 2026 |
| AUD-008 | Debounced filtering | Immediate export matches current filters | Resolved - validated and closed 17 Dec 2026 |
| AUD-009 | Unpinned geocoder | Compatible version pinned | Resolved - validated and closed 17 Dec 2026|
| AUD-010 | External services | Availability and privacy limitations documented | Resolved - validated and closed 17 Dec 2026|
| AUD-011 | CSV parse warnings | Malformed rows and duplicate headers handled explicitly | Resolved - validated and closed 17 Dec 2026 |
| AUD-012 | Spreadsheet formulas | Export safety documented without silently changing source values | Resolved - validated and closed 17 Dec 2026 |

## Phase 1 validation

Run `node --test tests/filter-regression.test.cjs` from repository root with Node.js 20 or later. These tests exercise extracted production functions with mocked controls, not a browser. Verify the corresponding controls and summaries manually in the browser. Missing numeric values currently include any value the existing parser cannot interpret. All-unknown date datasets currently hide the year controls; review separately. No parsing rules changed in phase 1.

Do not merge or publish until regression tests, browser validation, and the scientific demonstration have been reviewed.
---

## Detailed audit resolutions
AUD-005 — Export field collisions
Status, 16 Dec 2026, finding, resolution, design rationale, validation, and remaining dependencies.
AUD-006 — Persistent spatial selection
Status, 17 Dec 2026, finding, resolution, design rationale, validation, and remaining dependencies.
AUD-007 — Dataset reset and state isolation
Status, 17 Dec 2026, finding, resolution, design rationale, validation, and remaining dependencies.
AUD-008 - Debounced filtering and export synchronization
States: Resolved & validated, 17 Dec 2026, Finding: Debounced filtering introduced a potential issue with synchronization where exports and map operations could use outdated filtered records before the pending filter changes were evaluated. Resolution: Implemented a centralized "flushPendingFilterRender() function, Preserved debounced filtering for interactive performance, Synchronized all four CSV and GeoJSON export operations with current filter settings, Synchronized the zoom to filtered operation, Prevendent cases where redundant scheduled filter calculations ocurred. Design Rationale: Exported records need to correctly reflect user defined filtering criteria regardless of the timing of the user interactino. Validation: 12 additional automated regression test were introduced. All 42 regression tests and controlled browser validation checks passed, including immediate exports, active selection filtering criteria, timer cancellation, map extent synchronization, and dtaset replacements. No Remaining Dependencies for thi s audit.
AUD-009 - External dependency version pinning
Status: Resolved & validated, 17 Dec 2026, Finding: Leaflet Control Geocoder was loaded through unversioned CDN URLs, which allowed dependency updates to alter application behavior independently of the Trait MMAP source code. Resolution: Identified the currently resolved Leaflet Control Geocoder version as 42.0.0., Pinned both JavaScript and CSS dependencies to version 42.0.0., Documented all seven external software dependencies adn their versions in README.md. Design Rationale: Using and explicit dependency version improves the softwares reproducibility and reduces the unintended behavioral changes between archived releases. Validation: All 42 regression tests and controlled browser validation checks passed. Domestic and international geographic searches remained functional, invalid searches were handled appropriately, and geographic searches preserved existing filters and spatial selections. 
AUD-010 - External service resilience and data privacy
Status: Resolved & validated, 17 Dec 2026, Finding: Trait MMAP uses externally hosted software dependencies and geographi reference services. Exiosting documentation did not fully describe external service availability, network requests, or potential privacy implications. Geographic service failures were not consistently communicated to users. Resolution: Documented external software and geographic service dependencies, Expanded README documentation, Added an accessible, privacy notice before dataset upload, Implemendent failure detections and recovery handling. Design rationale: Trait MMAP prioritizes client-side research-data processing while providing externally hosted geographic context. Transparent documentation and graceful handling of external service failures improves the research usability without requiring offline architecture yet.
AUD-011 - CSV structural validation and export integrity
Status: Resolved & validated, 17 Dec 2026, Finding: Original CSV ingestion workflow didn't consistently reject structural parsing erros, including duplicate headers, missing fields, and unexpected additional fields. These conditions could result in silent data alteration or complete loss. CSV export also relied on schema inference rather than explicitly preserving the source column order. Resolution: Implemented parseValidatedCSV() to validate CSV structure before constructing record objects, Implemented duplicate and blank column header detection, Implemented filed count validation for every data record, Implemented rejection of structural parsing errors reported by PapaParse, Preserved legitimate missing values, quoted fields, multiline values, Unicode characters, and numeric-looking identifiers, Implemented actionable import rejection messages, Ensured structural validation occurs before resetting the existing dataset state, Explicitly defined CSV export schemas using validated source headers, Documented CSV acceptance criteria and limitations in docs/DATA_FORMAT.md, Added a dedicated CSV regression test suite using PapaParse 5.4.1, Added full inline JavaScript syntax validation.
Design rationale: Trait MMAP rejects structurally invalid datasets rather than attempting to automatically repair. This prioritizes scientific data integrity, transparency, and reproducibility. Missing biological information is treated separatly from malformed CSV structure.
AUD-012 - Spreadsheet forrmula interpretation and export safety
Status: Resolved & validated, 17 Dec 2026, Finding: Exported CSV files may contain values that spreadsheet applications interpret as formulas. Automatic formula neutralization could alter original scientific data, creating a conflict between spreadsheet safety and data integrity. Resolution: Added an expandable spreadsheet safety notice to the application export interface, Corrected the outdated export description concerning generated helper columns, Explicitly disabled automatic formula neutralization using escapeFormulae: false in PapaParse, Preserved source column names, column order, and parsed attribute values, Documented spreadsheet interpretation risks in docs/USER_GUIDE.md and docs/DATA_FORMAT.md, Recommended appropriate data import practices when working with untrusted datasets. Desing Rationale: Trait MMAP prioritizes scientific data integrity and reproducibility. Potential spreadsheet formulas are preserved as source values rather than silently modified. Users are informed of the associated risks and limitations.
Append AUD-008 through AUD-012 here as they are addressed.