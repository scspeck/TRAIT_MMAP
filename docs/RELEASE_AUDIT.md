
# Trait MMAP v1.0.0 Release Audit

## 1. Audit overview

A structured implementation audit was conducted during preparation of Trait MMAP v1.0.0, the application's first stable public research release. The audit evaluated scientific data interpretation, application behavior, source-data preservation, reproducibility, dependency management, and external service limitations. Identified findings were addressed through targeted implementation corrections, automated regression testing, controlled browser validation, and scientific dataset validation. The audit prioritized preservation of validated scientific functionality and avoided introducing unnecessary features during release preparation.

### Audit scope

The implementation audit addressed:

- Numeric interpretation and missing-value filtering.
- Geographic coordinate validation.
- Temporal filtering.
- Source attribute preservation.
- Spatial selection.
- Dataset state management.
- Filtering and export synchronization.
- External dependency reproducibility.
- External service availability and privacy.
- CSV structural validation.
- Spreadsheet interpretation and export safety.

The audit was not intended to constitute exhaustive software verification, formal security certification, or independent evaluation of external biological datasets.

### Source identification

Audit development branch:

`release/v1.0.0`

Original audited application source:

- File: `index.html`
- Git blob identifier: `9bfe158d996eeb7eeeebb13279026be2249e1123`

Application source at final documentation review, following implementation corrections and interface refinement:

- File: `index.html`
- Git blob identifier: `50ef951b69fb6c475d622ff73a1aa181cf7013d9`
These identifiers refer specifically to Git file contents rather than complete repository commits.

### Final audit status

All 12 identified implementation findings were resolved, reviewed, and closed during December 2026 release preparation. No unresolved implementation audit findings remain within the defined audit scope.

## 2. Audit findings register

| ID | Finding | Acceptance criterion | Final status |
|---|---|---|---|
| AUD-001 | Missing numeric value inclusion | Active numeric filters honor the missing-value option without independently activating inactive filters | Closed |
| AUD-002 | Ambiguous numeric interpretation | Numeric parsing follows an explicit, scientifically justified interpretation policy | Closed |
| AUD-003 | Permissive coordinate parsing | Coordinates satisfy supported numeric representation and geographic bounds | Closed |
| AUD-004 | Unknown-year exclusion | Unknown-year exclusion operates independently of whether the full year range is selected | Closed |
| AUD-005 | Export attribute collisions | Exported source attributes are not overwritten by generated application metadata | Closed |
| AUD-006 | Persistent spatial selection | Stored selections and selections satisfying current filters are distinguished correctly | Closed |
| AUD-007 | Dataset reset and state isolation | Replacing a dataset clears previous dataset-specific records, controls, layers, and operations | Closed |
| AUD-008 | Filter and export synchronization | Exports and relevant map operations use current filtering criteria | Closed |
| AUD-009 | Unpinned geocoder dependency | Geocoder JavaScript and CSS use the same explicitly specified compatible version | Closed |
| AUD-010 | External services and data privacy | Service limitations and privacy considerations are documented and supported service failures are communicated | Closed |
| AUD-011 | CSV structural validation | Structurally malformed CSV files are rejected without silently modifying source records | Closed |
| AUD-012 | Spreadsheet interpretation and export safety | Spreadsheet risks are documented while preserving original parsed source values | Closed |

## 3. Detailed audit resolutions

### AUD-001 — Missing numeric value inclusion

**Status:** Resolved and validated.

#### Finding
The original numeric filtering implementation did not consistently honor the missing-value inclusion checkbox when applying active numeric filtering criteria. This could result in records with missing numeric attributes being excluded despite the user's explicit selection to include them.

#### Resolution

Numeric filtering was corrected to distinguish active and inactive quantitative filters.

When a numeric filter is active:
- Missing or unparseable numeric values are excluded by default.
- Missing or unparseable numeric values are permitted to pass the numeric filter when the corresponding inclusion checkbox is checked.
- Other active filtering criteria remain applicable.
The missing-value checkbox does not independently activate a numeric filter.

#### Design rationale

Researchers must be able to distinguish between restricting a dataset to interpretable quantitative measurements and retaining records with incomplete or ambiguous biological information. Missing-value inclusion is a user-defined research decision rather than an automatic assumption.

#### Validation

Automated regression tests evaluated:

- Default exclusion of missing numeric values.
- Explicit inclusion of missing numeric values.
- Continued exclusion of numeric values outside the specified range.
- Inactive numeric filter behavior.
- Combined numeric and temporal filtering.

Controlled browser validation confirmed the corresponding interface behavior.

#### Remaining limitations

Missing and unparseable numeric representations are treated equivalently for numeric filtering purposes. Trait MMAP does not automatically impute missing biological information or distinguish all possible scientific reasons for missing measurements. These limitations are documented in the data format and user documentation.

### AUD-002 — Ambiguous numeric interpretation

**Status:** Resolved and validated.

#### Finding
The original numeric parser could extract an initial recognizable numeric token from source attributes containing multiple measurements, ranges, qualifiers, or other ambiguous quantitative representations. This behavior could introduce undocumented assumptions into scientific filtering and visualization.

#### Resolution

A conservative numeric parsing policy was implemented.
The revised parser accepts supported single numeric representations, including:
- Signed numeric values.
- Decimal values.
- Scientific notation.
- Conventional thousands separators.
- Recognized measurement-unit suffixes.

Unsupported compound representations, multiple measurements, ranges, and qualifiers are not automatically interpreted as single numeric values. Original source attribute values are retained.

#### Design rationale

Selecting the first measurement from a field containing multiple measurements assumes that the first reported value is authoritative. Such an assumption cannot be justified without information concerning measurement provenance, collection procedures, or specimen history. Trait MMAP therefore does not automatically select, average, or otherwise reconcile these compound measurements. This policy applies to repeated measurements even when reported values are identical. Users remain responsible for resolving ambiguous measurements using scientifically appropriate and documented criteria.

#### Validation

Validation included:
- Automated tests of accepted numeric representations.
- Automated tests of rejected ambiguous representations.
- Controlled browser validation.
- Independent R-based scientific comparison using biological data.
- Investigation of discrepancies resulting from the revised interpretation policy.

The scientific comparison established that the examined additional rejected weight measurements represented values containing multiple measurements. The conservative interpretation policy was reviewed and accepted.

#### Remaining limitations

Recognized measurement-unit suffixes permit numeric interpretation but do not result in automatic unit conversion. Syntactically valid numeric representations are not independently verified against the biological meaning of the source attributes. Detailed interpretation rules are provided in [Preparing data](DATA_FORMAT.md).

### AUD-003 — Geographic coordinate validation

**Status:** Resolved and validated.

#### Finding

Earlier coordinate interpretation could accept or partially interpret unsupported geographic coordinate representations. This introduced a risk of mapping records to locations that did not accurately represent their provided geographic attributes.

#### Resolution

Coordinate interpretation was separated from general biological numeric parsing.
The dedicated coordinate parser requires supported finite numeric representations and enforces the following geographic bounds:
- Latitude: -90 to 90.
- Longitude: -180 to 180.

Coordinates containing unsupported directional suffixes, coordinate ranges, measurement units, or malformed numeric representations are rejected. Records without valid coordinate pairs are excluded from the mappable dataset.

#### Design rationale

Geographic coordinates determine whether a record can participate in spatial exploration and map-based export. Unsupported coordinates should not be silently interpreted using assumptions that may alter specimen locality information.

#### Validation

Validation included:
- Automated tests of valid decimal-degree coordinates.
- Automated tests of ambiguous coordinate representations.
- Automated tests of out-of-range coordinates.
- Controlled browser validation.
- Geographic record-count validation using real museum specimen data.

#### Remaining limitations

Coordinate validation does not establish georeferencing accuracy, geographic provenance, or coordinate reference system compatibility. Trait MMAP does not automatically detect all reversed coordinates, incorrect signs, or implausible biological collection localities.

### AUD-004 — Unknown-year exclusion

**Status:** Resolved and validated.

#### Finding

The unknown-year inclusion checkbox did not consistently exclude records containing unknown years when the full observed collection-year range remained selected.

#### Resolution

Temporal filtering was corrected so that unknown-year exclusion operates independently of whether minimum and maximum year values restrict the observed year range. Users may retain the complete observed range of known years while explicitly excluding records with unknown or unparseable years.

#### Design rationale

Temporal uncertainty must be distinguishable from temporal range restrictions. Users may require known collection years even when their research question does not specify a narrower collection period.

#### Validation

Automated regression tests evaluated:

- Exclusion of unknown years at the full observed year range.
- Inclusion of unknown years within a restricted year range.
- Combined numeric and temporal filtering.

The associated browser workflow was reviewed during release validation.

#### Remaining limitations

Collection-year controls require at least one mappable record containing an interpretable year. The year parser does not represent temporal intervals or resolve the biological meaning of ambiguous date strings. These behaviors are documented in the data format specification.

### AUD-005 — Export attribute collisions

**Status:** Resolved and validated.

#### Finding

Automatically generated export attributes could conflict with existing source column names, potentially overwriting original scientific attributes during CSV or GeoJSON export.

#### Resolution

Export construction was revised to maintain a separation between source attributes and generated application information.

The implemented changes included:

- Removal of automatically generated helper columns from CSV exports.
- Preservation of source attributes within GeoJSON feature properties.
- Relocation of generated GeoJSON metadata to the FeatureCollection level.
- Representation of validated geographic coordinates separately within GeoJSON geometry.
- Prevention of export operations from modifying the underlying source records.

#### Design rationale

Trait MMAP is intended to support scientific exploration and reproducible subsetting without silently transforming original research attributes.

Generated application information must not overwrite or obscure source information.

#### Validation

Five targeted automated regression tests evaluated:

- Preservation of source CSV attributes.
- Correct record membership during selected CSV export.
- Preservation of original GeoJSON feature properties.
- Preservation of point geometry and collection-level metadata.
- Prevention of source-record mutation during export.

Relevant controlled browser export checks were completed successfully.

#### Remaining limitations

CSV serialization and downstream software interpretation may be different from the original source file. Additional GeoJSON metadata may not be retained by every downstream GIS application.

### AUD-006 — Persistent spatial selection

**Status:** Resolved and validated.

#### Finding

Stored spatial selections could contain records excluded by subsequent filters, creating ambiguity regarding the displayed selected-record count and selected-export eligibility.

#### Resolution

Spatial selection behavior was clarified through an explicit distinction between:

- The complete stored spatial selection.
- Selected records satisfying the current filters.

The active selected-record set is calculated as the intersection of stored selections and the current filtered dataset. The dataset summary reports selected-and-filtered records. Additional selected records excluded by current filters are identified separately. Selected-and-filtered exports include only records belonging to the intersection.

#### Design rationale

Researchers may wish to retain a geographic selection while comparing alternative biological filtering criteria. Automatically discarding previously selected records during filtering would prevent this workflow. Persistent selections are therefore retained while active selection eligibility is calculated separately.

#### Validation

Six targeted automated regression tests evaluated:

- Active selection respecting current filters.
- Persistence of stored selections following filter changes.
- Restoration of active selections when filters are relaxed.
- Exclusion of entirely filtered-out selections.
- Clearing stored selections.
- Prevention of unselected visible records entering selected exports.

Controlled browser validation confirmed the corresponding selection and export workflow.

#### Remaining limitations

Spatial selections and drawn geometry are managed separately. Removing a drawn rectangle or polygon does not automatically clear stored record selections. Researchers must use the appropriate selection and geometry controls when resetting these components.

### AUD-007 — Dataset reset and state isolation

**Status:** Resolved and validated.

#### Finding

Replacing a loaded dataset presented a risk of retaining stale dataset-specific records, map layers, controls, selections, or pending rendering operations.

#### Resolution

Dataset reset behavior was centralized to ensure that a replacement dataset begins with appropriately cleared application state.

The reset process addresses:

- Source records and field mappings.
- Selected trait definitions.
- Core and trait filtering state.
- Stored selections and filtered record membership.
- Derived record caches.
- Dataset-specific map layers and popups.
- Drawn selection geometry.
- Pending filtering and viewport-rendering timers.
- Dataset summary and performance information.
- Dataset-specific visualization controls.

Dataset-loading safeguards also prevent obsolete asynchronous dataset requests from initializing a replacement dataset.

#### Design rationale

Research subsets must correspond exclusively to the currently loaded dataset. Residual state from an earlier dataset could otherwise produce misleading visualizations, record counts, or exports.

#### Validation

Eight targeted automated regression tests evaluated:

- Clearing uploaded data and mappings.
- Clearing filters and selections.
- Clearing derived record caches.
- Removal of dataset-specific map layers.
- Cancellation of pending rendering timers.
- Resetting summary and performance counters.
- Resetting visualization and filter controls.
- Safe repeated dataset resets.

Controlled browser validation included replacing datasets and reviewing the resulting application state.

#### Remaining limitations

Dataset contents and exploration settings are maintained within browser-session memory. Trait MMAP does not automatically preserve a research session across page refreshes or browser closure.

### AUD-008 — Filtering and export synchronization

**Status:** Resolved and validated.

#### Finding

Debounced filtering could allow export or map operations to access previously evaluated filtering results before newly entered filtering criteria had been processed.

#### Resolution

A centralized `flushPendingFilterRender()` function was implemented.

The synchronization procedure:
- Preserves debounced filtering during ordinary interaction.
- Applies pending filtering changes before CSV export.
- Applies pending filtering changes before GeoJSON export.
- Applies current selection eligibility to selected exports.
- Synchronizes the zoom-to-filtered operation.
- Prevents redundant scheduled filter calculations following immediate synchronization.

#### Design rationale

Exported records must correspond to the user's current filtering criteria regardless of interaction timing. Interactive performance improvements must not compromise scientific record-subsetting accuracy.

#### Validation

Twelve targeted automated regression tests evaluated:

- Debounced filter scheduling.
- Replacement of previous pending filter operations.
- Immediate synchronization of pending filters.
- Avoidance of unnecessary recalculation.
- Current filter use in filtered CSV and GeoJSON exports.
- Current active selection use in selected CSV and GeoJSON exports.
- Exclusion of newly ineligible selected records.
- Current geographic extent during zoom-to-filtered operations.
- Prevention of redundant rendering after immediate export.
- Repeated exports without unnecessary recalculation.

Controlled browser validation checks passed.

#### Remaining limitations

Filtering and rendering performance remain dependent on the dataset, browser, and available hardware.

### AUD-009 — Geocoder dependency version pinning

**Status:** Resolved and validated.

#### Finding

Leaflet Control Geocoder was previously referenced through unversioned software dependency URLs. Unversioned dependencies could change independently of the Trait MMAP application source.

#### Resolution

The compatible resolved Leaflet Control Geocoder version was identified as 42.0.0. Both JavaScript and CSS references were explicitly pinned to version 42.0.0. All seven external software dependencies and their versions were documented in the README.

#### Design rationale

Explicit dependency versions reduce unintended behavioral variation between archived software releases and improve reproducibility.

#### Validation

The regression tests available at this audit stage passed.

Controlled browser validation addressed:

- Domestic geographic searches.
- International geographic searches.
- Handling of unsuccessful searches.
- Geographic navigation without modifying existing filters or spatial selections.

#### Remaining limitations

Version pinning does not guarantee permanent dependency availability. Trait MMAP continues to rely on external content delivery networks and online geographic search services.

### AUD-010 — External service resilience and data privacy

**Status:** Resolved and validated.

#### Finding

Earlier application documentation did not fully communicate the relationship between local research-data processing and externally hosted geographic services. Detected geographic service failures were also not consistently communicated to users.

#### Resolution

The implementation and documentation were revised to address:

- External software dependency requirements.
- Geographic reference service dependencies.
- Potential disclosure of viewed geographic areas through network requests.
- Limitations associated with sensitive biodiversity information.
- Internet connectivity requirements.
- Browser-session data persistence.
- Detection and reporting of supported basemap and ecoregion service failures.
- Clearing relevant service warnings following recovery or layer changes.

An accessible data privacy and internet requirements notice was added before dataset upload.

#### Design rationale

Client-side processing reduces the need for centralized submission of biological datasets but does not guarantee complete network isolation. Users must understand the geographic and privacy implications of using external reference services.

#### Validation

Controlled browser validation and review addressed external service behavior, availability notices, and continued core application operation under the examined service interruption conditions. The associated validation activities were completed and accepted.

#### Remaining limitations

Trait MMAP does not operate as a fully offline application. The software does not guarantee confidentiality of all network interactions, permanent geographic service availability, or compliance with every institutional data-sharing requirement.

### AUD-011 — CSV structural validation and export integrity

**Status:** Resolved and validated.

#### Finding

Earlier CSV ingestion did not consistently reject malformed data structures, including duplicate headers, incomplete records, and unexpected additional fields. CSV export also required explicit preservation of the validated source-column structure.

#### Resolution

The `parseValidatedCSV()` function was implemented to evaluate CSV structure before constructing source record objects.

The implementation includes:
- Rejection of parser-reported structural errors.
- Duplicate-header detection.
- Blank-header detection.
- Header whitespace normalization.
- Verification of record field counts.
- Rejection of empty and header-only files.
- Preservation of empty attribute values.
- Preservation of supported quoted and multiline fields.
- Preservation of Unicode characters.
- Preservation of numeric-looking identifiers.
- Actionable import error reporting.
- Structural validation before clearing an existing dataset.

CSV export was revised to explicitly use the validated source headers and column order. A dedicated CSV regression suite was added using PapaParse version 5.4.1.

#### Design rationale

Silent repair of malformed scientific datasets can alter record structure, attribute associations, and research conclusions. Trait MMAP therefore rejects structurally malformed CSV files rather than guessing the intended data structure. Missing biological information remains distinct from malformed CSV structure.

#### Validation

The dedicated CSV regression suite contains 22 tests addressing data ingestion, structural rejection, attribute preservation, export serialization, and inline JavaScript syntax. The combined automated regression suite contains 64 tests. All combined regression tests, controlled browser validation, and associated large-dataset validation passed during release preparation.

#### Remaining limitations

Structural validation does not establish whether source attributes are biologically accurate or scientifically comparable. Researchers remain responsible for the scientific quality and provenance of the original dataset.

### AUD-012 — Spreadsheet interpretation and export safety

**Status:** Resolved and validated.

#### Finding

CSV exports may contain source attribute values that spreadsheet applications interpret as formulas or automatically convert into different data representations. Automatically modifying such attributes could conflict with preservation of original scientific information.

#### Resolution

The export interface and associated documentation were revised to communicate spreadsheet interpretation risks. Automatic formula neutralization was explicitly disabled through the PapaParse `escapeFormulae: false` export setting. CSV exports continue to preserve validated source column names, column order, and parsed source attribute values. 

Spreadsheet interpretation risks and recommended data-handling practices were documented in:
- The application export interface.
- The README.
- The user guide.
- The data format specification.

#### Design rationale

Trait MMAP prioritizes preservation of original scientific attributes. Automatically modifying potentially formula-like values could alter specimen identifiers, coded attributes, measurement representations, or other research information. The application therefore preserves the source values and communicates the associated limitations.

#### Validation

The combined automated regression suite and controlled browser export validation checks passed. The in-application export safety notice and corresponding documentation were reviewed.

#### Remaining limitations

Trait MMAP does not neutralize formula-like source values and does not guarantee that exported CSV files are safe for direct opening in spreadsheet applications. Spreadsheet software may also modify dates, identifiers, numeric values, and other attributes. Researchers remain responsible for evaluating source-data trustworthiness and selecting appropriate downstream import procedures.

## 4. Final validation summary

| Validation component | Result |
|---|---|
| Core automated regression suite | 42 tests passed |
| CSV automated regression suite | 22 tests passed |
| Combined automated regression testing | 64 tests passed |
| Controlled browser validation | Passed |
| Geographic coordinate validation | Completed |
| Scientific numeric interpretation review | Completed and accepted |
| Independent R-based comparison | Completed and reviewed |
| CSV and GeoJSON export validation | Passed |
| Large-dataset validation | Passed |
| Implementation audit findings | 12 of 12 closed |

Additional validation methods, results, performance observations, and limitations are documented in [Validation and performance](VALIDATION.md).

## 5. Post-audit interface refinement

Following completion of the implementation audit, a focused interface refinement was undertaken to improve research usability without altering the validated scientific implementation.

The refinement included:
- Persistent dataset summary information on sufficiently large desktop screens.
- Independently scrollable exploration controls.
- Collapsible filter and visualization sections.
- Consolidation of four export buttons into a single scope-and-format export interface.
- Improved visibility of appropriate controls during upload, configuration, and exploration.

Existing CSV parsing, biological numeric interpretation, coordinate validation, filtering, spatial selection, and export-generation functions were retained. No additional external software dependencies were introduced. Focused interface validation was completed successfully. The interface refinement did not require reopening the completed scientific implementation audit.

## 6. Retained design decisions and limitations

Several behaviors were intentionally retained because they reflect the defined scientific or architectural scope of Trait MMAP v1.0.0.

| Design decision | Rationale |
|---|---|
| Conservative numeric parsing | Avoid undocumented interpretation of compound biological measurements |
| No automatic measurement-unit conversion | Avoid assumptions concerning the comparability of source measurements |
| Rejection of malformed CSV structures | Prevent silent structural modification of scientific datasets |
| Persistent spatial selection | Support comparison of alternative filtering criteria within retained geographic selections |
| Preservation of formula-like source values | Avoid undocumented alteration of research attributes |
| Browser-session data storage | Maintain the current client-side exploration architecture |
| Externally hosted geographic services | Provide geographic context while documenting connectivity and privacy limitations |
| Record-density visualization rather than abundance estimation | Avoid unsupported ecological inference from occurrence and specimen records |

These decisions establish documented software behavior and do not represent unresolved audit findings. Changes to these policies in future versions should be scientifically justified and appropriately validated.

## 7. Audit closure

The v1.0.0 implementation audit is closed. All identified findings within the defined audit scope were resolved and accepted following review of relevant validation results. The application subsequently completed focused interface validation. Implementation changes beyond the validated release candidate are reserved for future development unless a substantive defect is identified. Documentation preparation, citation metadata, release versioning, and archival publication are managed separately from the completed implementation audit. The audit establishes confidence in documented application behavior under the conditions evaluated. It does not guarantee error-free operation under every possible dataset, device, browser, or future external service configuration.

## 8. Supporting records

- [Project README](../README.md)
- [User guide](USER_GUIDE.md)
- [Preparing data](DATA_FORMAT.md)
- [Validation and performance](VALIDATION.md)
- [Core regression tests](../tests/filter-regression.test.cjs)
- [CSV regression tests](../tests/csv-regression.test.cjs)
- [Changelog](../CHANGELOG.md)

The original audit baseline, implementation changes, and subsequent documentation revisions remain traceable through the repository's version history.
