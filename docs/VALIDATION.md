
# Validation and Performance

This document describes the validation strategy, completed testing, scientific evaluation, and demonstrated performance of Trait MMAP during preparation of its first stable research release, v1.0.0. The purpose of validation is to establish that Trait MMAP performs its documented functions consistently, preserves source research attributes, and produces record subsets that correspond to user-defined filtering and spatial selection criteria. Validation does not establish the scientific accuracy of the underlying biological datasets or guarantee correct behavior under every possible operating condition.

## 1. Validation objectives

Trait MMAP validation focuses on six objectives:

1. Correct interpretation of supported input data.
2. Consistent application of filtering criteria.
3. Correct geographic mapping and spatial selection.
4. Preservation of source research attributes.
5. Reliable application behavior during dataset exploration and export.
6. Practical usability with large biological datasets.

These objectives are evaluated through complementary automated, browser-based, scientific, and performance validation procedures.

## 2. Validation framework

| Validation approach | Purpose |
|---|---|
| Automated regression testing | Evaluate defined production functions and prevent recurrence of previously identified defects |
| Controlled browser validation | Confirm interaction between the application interface, map, filters, and exports |
| Scientific dataset validation | Evaluate behavior using real biological records |
| Independent analytical comparison | Compare selected application results against independently calculated results |
| Large-dataset validation | Evaluate practical operation with substantial biological datasets |
| Interface validation | Confirm usability and preservation of existing functionality following interface modifications |

The validation procedures address different aspects of the applications behavior. Automated tests alone do not establish correct browser rendering, usability, geographic service availability, or scientific suitability of the source data.

## 3. Automated regression testing

Trait MMAP includes two automated regression test suites.

| Test suite | Number of tests | Principal coverage |
|---|---:|---|
| `tests/filter-regression.test.cjs` | 42 | Numeric parsing, coordinate validation, filtering, selection, export integrity, dataset reset, and synchronization |
| `tests/csv-regression.test.cjs` | 22 | CSV structure, attribute preservation, import behavior, serialization, and JavaScript syntax |
| Total | 64 | Combined regression coverage |

All 64 automated regression tests passed during the v1.0.0 implementation audit. The tests are implemented using the Node.js test framework. Production functions are extracted from the application source and evaluated using controlled fixtures and, where appropriate, mocked interface elements and application dependencies. This approach provides targeted verification of the core production logic without requiring a complete browser environment.

### Core regression test coverage

| Validation area | Number of tests | Expected behavior |
|---|---:|---|
| Missing numeric values and temporal filtering | 6 | Missing-value options and combined filtering criteria operate as documented |
| Numeric interpretation | 2 | Supported measurements are accepted and ambiguous measurements are rejected |
| Geographic coordinate validation | 3 | Valid coordinates are accepted and unsupported or out-of-range values are rejected |
| Export integrity | 5 | Source attributes and geometry are preserved without modifying source records |
| Persistent spatial selection | 6 | Stored selections and filtered selections are distinguished correctly |
| Dataset reset and state isolation | 8 | Previous dataset records, controls, caches, layers, and pending operations are cleared |
| Debounced filtering and synchronization | 12 | Exports and relevant map operations use the latest filtering criteria |
| Total | 42 | Core production-function regression coverage |

### CSV regression test coverage

The CSV regression suite evaluates:

- Acceptance of structurally valid CSV files.
- Preservation of empty attribute values.
- Preservation of quoted commas.
- Preservation of escaped quotation marks.
- Preservation of multiline quoted fields.
- Preservation of Unicode characters.
- Handling of UTF-8 byte order marks.
- Handling of empty lines.
- Retention of structurally valid records containing empty fields.
- Rejection of duplicate headers.
- Rejection of duplicate headers following whitespace normalization.
- Rejection of blank headers.
- Rejection of unexpected additional fields.
- Rejection of missing fields.
- Rejection of unclosed quotation syntax.
- Rejection of empty files.
- Rejection of header-only files.
- Preservation of the previous dataset following rejected imports.
- Correct initialization following valid imports.
- Preservation of source column order during export.
- Preservation of parsed attribute values through CSV export and reimport.
- Validity of the application's inline JavaScript syntax.

The CSV regression suite uses PapaParse version 5.4.1, corresponding to the version used by the application.

### Reproducing automated tests

Regression testing requires Node.js 20 or later.

From the repository root, install the pinned CSV parsing dependency:

```bash
npm install --no-save --package-lock=false papaparse@5.4.1
```
On Windows systems where PowerShell execution policies prevent direct use of npm, the corresponding npm.cmd command may be used.
Run the combined regression suites:

```bash
node --test tests/filter-regression.test.cjs tests/csv-regression.test.cjs
```
The expected result for the validated v1.0.0 test suites is 64 passing tests and no failures. These instructions are provided for reproducibility and for future software maintenance.

## 4. Controlled browser validation

Controlled browser validation complements automated regression testing by evaluating interactions within the running application. These checks were performed during release preparation using controlled datasets and familiar biological datasets.

### Data ingestion and configuration

Validation addressed:
- Loading structurally valid CSV datasets.
- Rejection of malformed CSV datasets.
- Automatic and manual field configuration.
- Selection and modification of trait types.
- Construction of the interactive map.
- Reporting of input and mappable record counts.
- Exclusion of records with invalid geographic coordinates.

### Filtering

Validation addressed:
- Multi-select categorical filtering.
- Search-assisted navigation of categorical values.
- Exact-value numeric filtering.
- Range-based numeric filtering.
- Inclusion and exclusion of missing numeric values.
- Field-specific text filtering.
- Collection-year filtering.
- Explicit exclusion of unknown collection years.
- Combined filtering criteria.
- Clearing active filters.
- Updating displayed record counts.

Different active filters were evaluated to confirm their intended combined behavior.
### Geographic visualization and spatial selection

Validation addressed:

- Geographic display of mappable records.
- Inspection of individual record attributes.
- Individual record selection.
- Rectangle and polygon selection.
- Updating selected-and-filtered record counts.
- Persistence of stored selections following filter changes.
- Restoration of qualifying selections when filtering restrictions are relaxed.
- Distinction between clearing stored selections and removing drawn geometry.
- Geographic navigation and zooming to filtered records.

### Dataset management

Validation addressed:

- Returning to field configuration.
- Rebuilding the interactive map.
- Replacing a loaded dataset.
- Clearing dataset-specific map layers.
- Removal of previous filters and selections.
- Prevention of pending dataset operations from affecting a replacement dataset.

### Export operations

All four export combinations were evaluated:

| Record scope | Format |
|---|---|
| All filtered records | CSV |
| All filtered records | GeoJSON |
| Selected & filtered records | CSV |
| Selected & filtered records | GeoJSON |
Validation addressed correspondence between exported records and applicable filtering and selection criteria. Export operations were also evaluated immediately following filter changes to confirm that pending filtering operations are applied before export construction. The controlled browser validation checks performed during release preparation passed.

## 5. Scientific validation of numeric interpretation

Numeric interpretation is a scientifically important component of Trait MMAP because parsed measurements determine record eligibility during quantitative filtering and influence numeric visualization.

### Validation concern

Earlier development versions of Trait MMAP could extract an initial recognizable numeric token from source attributes containing multiple measurements, ranges, or other ambiguous representations. This could introduce undocumented assumptions concerning which measurement should represent a biological record.

### Implemented interpretation policy

Trait MMAP v1.0.0 requires a supported single numeric representation. Ambiguous or compound values are not automatically reduced to a single measurement. This policy applies to repeated measurements even when the reported measurements are identical. Original source attributes are preserved for user inspection and export.

### Independent analytical comparison

An independent R-based comparison was used during scientific validation to investigate the consequences of the revised numeric interpretation policy. The comparison evaluated discrepancies associated with the more conservative handling of biological measurements. In the examined weight-measurement comparison, 239 source values rejected under the revised interpretation were identified as containing multiple measurements. These rejected values were investigated rather than automatically classified as unintended data loss. Selecting one measurement from a compound source attribute would require an additional scientific assumption regarding measurement provenance, collection procedures, or biological interpretation. The conservative interpretation policy was retained.

### Scientific conclusion

The revised parser intentionally excludes ambiguous measurements from quantitative interpretation unless users explicitly permit missing or unparseable values through the corresponding active-filter option. This behavior is a deliberate scientific data-integrity decision. Trait MMAP does not modify the rejected source measurements. Users may independently resolve compound measurements using scientifically justified and documented data preparation procedures. The numeric interpretation policy and its observed scientific consequences were reviewed and accepted during release validation. Detailed numeric interpretation rules are provided in [Preparing data](DATA_FORMAT.md).

## 6. Geographic coordinate validation
Trait MMAP evaluates geographic coordinates using a dedicated coordinate parser. The parser requires supported numeric representations and enforces geographic coordinate bounds.

### Controlled validation

Controlled coordinate validation addressed:

- Valid positive and negative decimal-degree coordinates.
- Geographic boundary values.
- Missing coordinate values.
- Unsupported directional notation.
- Ambiguous coordinate representations.
- Non-numeric values.
- Coordinates outside the permitted geographic ranges.

Coordinate validation determines whether records contain values suitable for geographic mapping under the documented interpretation rules. It does not independently establish georeferencing accuracy.

### Biological dataset validation
Coordinate validation was also evaluated using real museum specimen data associated with the Museum of Southwestern Biology (MSB). The release validation included a dataset containing approximately 250,000 source records, of which 214,990 were identified as mappable. Records excluded from the mappable dataset were not removed from the authoritative source file. This validation demonstrated the practical application of coordinate eligibility rules to a large biological dataset. The number of mappable records should not be interpreted as the number of unique specimens or the number of independently verified geographic localities.

## 7. Validation of export integrity

Trait MMAP is designed to support reproducible scientific subsetting without silently changing source research attributes.

### CSV integrity

CSV export validation addressed preservation of:
- Validated source column names.
- Source column order.
- Parsed source attribute values.
- Numeric-looking identifiers.
- Leading zeros.
- Empty field values.
- Quoted text.
- Unicode characters.
- Relevant record membership and relative source order.

CSV round-trip tests examined whether parsed source values remained unchanged after export and subsequent CSV reimport.

### GeoJSON integrity

GeoJSON export validation addressed:
- Preservation of source attributes within feature properties.
- Representation of geographic coordinates as point geometry.
- Correct selected and filtered record membership.
- Separation of application-generated metadata from source attributes.
- Prevention of collisions between generated metadata and source column names.
- Preservation of the underlying source records during export generation.

GeoJSON export metadata is located at the FeatureCollection level rather than inserted into individual biological attribute fields.

### Export synchronization

Trait MMAP uses debounced filter evaluation to improve interactive performance. Validation confirmed that export functions apply pending filter changes before evaluating the record set to be exported. This prevents export operations from relying on outdated filtering results immediately after a user modifies filtering criteria.

### Spreadsheet interpretation

CSV export intentionally preserves values that spreadsheet applications might interpret as formulas. Spreadsheet formula neutralization is disabled to avoid silently modifying source attributes. The associated risks are documented in the application interface, README, and user documentation. Trait MMAP validation does not establish that exported datasets are safe for direct execution or opening in spreadsheet applications.

## 8. External dependencies and service validation
Trait MMAP relies on externally hosted software dependencies and geographic reference services. The release implementation audit addressed dependency reproducibility, service availability, and communication of data privacy limitations.

### Dependency version pinning
All seven external JavaScript and CSS software dependencies used by Trait MMAP are referenced using explicitly specified versions. Dependency versions are documented in the [project README](../README.md). Controlled validation confirmed continued operation of relevant functionality following geocoder version pinning.

### Geographic service availability

Release validation addressed the application's handling of external geographic service interruptions, including communication of detected service failures and recovery where supported. Optional geographic reference services are distinct from the application's core research-data operations. Following successful application initialization, core filtering, selection, and export are intended to remain available during interruptions to optional geographic services.

### Privacy documentation

The release audit established explicit documentation concerning:

- Client-side processing of uploaded datasets.
- Externally hosted software dependencies.
- Geographic service requests.
- Potential exposure of geographic regions through map requests.
- Sensitive biodiversity information.
- Limitations of offline operation.

These measures improve transparency but do not constitute an independent security or privacy certification.

## 9. Large-dataset validation

Trait MMAP has been evaluated using large real-world biological datasets during both development and release preparation.

### Development-scale demonstration

During development, the application successfully operated on a mammal occurrence dataset originating from the Museum of Southwestern Biology and containing approximately 357,000 source records. This dataset demonstrated the feasibility of browser-based exploration of substantial biological datasets. The demonstration predates final release preparation and should not be interpreted as a newly measured maximum capacity of the v1.0.0 release candidate.

### Release-scale validation

Large-dataset validation was repeated during preparation of v1.0.0. This included the MSB-associated dataset containing approximately 250,000 source records and 214,990 mappable records. The large-dataset validation completed successfully. These observations establish demonstrated operation at the scales examined, rather than a guaranteed dataset size supported across all hardware configurations.

### Performance considerations

Practical performance depends on:

- Available system memory.
- Browser implementation.
- Hardware capabilities.
- Number of source records.
- Number and complexity of dataset attributes.
- Number of selected traits.
- Number of active filtering criteria.
- Geographic distribution of records.
- Current map extent.
- Marker clustering.
- Heatmap and reference overlay settings.

Trait MMAP does not define a universal maximum supported dataset size in v1.0.0.

## 10. Performance architecture

Trait MMAP incorporates several strategies to improve interactive performance.

### Compiled filtering criteria

Active filtering criteria are compiled into a filtering plan before the complete dataset is evaluated. This reduces repeated access to interface controls during individual record evaluation.

### Debounced filter evaluation

Rapid changes to relevant filter controls are consolidated through debounced evaluation. This reduces unnecessary repeated calculations during interactive exploration.

Operations requiring current filtering results, including exports and zooming to filtered records, synchronize pending filtering changes when necessary.

### Viewport-aware rendering

Trait MMAP distinguishes the complete filtered dataset from the subset of qualifying records rendered within or near the current map viewport. This reduces the number of geographic marker objects required during map exploration.

The complete filtered record set remains available for:

- Dataset summary counts.
- Spatial selection eligibility.
- Export.
- Zooming to filtered records.

### Indexed record retrieval

Derived record information is indexed by source row position to support efficient retrieval during relevant operations. This reduces unnecessary repeated searches through the dataset.

### Optional marker clustering

Marker clustering reduces visual congestion and can improve map usability in geographic areas containing large numbers of records. Clustering does not alter filtering criteria or export eligibility.

## 11. Historical performance benchmark

A controlled development-stage benchmark evaluated a multi-value geographic filter against 42,193 mappable records.

The available benchmark measurements were:

| Measurement | Observed value |
|---|---:|
| Mappable records evaluated | 42,193 |
| Matching records | 11,823 |
| Approximate filter evaluation time | 20 ms |
| Approximate map-rendering time | 245 ms |

These measurements illustrate the separation of filter evaluation from map rendering and the relative performance of the development architecture. They represent an observed development benchmark rather than a standardized performance assessment of the final release. The precise hardware and browser configuration, number of repeated trials, and measures of timing variability are not recorded in this benchmark summary. The reported timings should therefore not be interpreted as hardware-independent performance estimates, guaranteed response times, or formal statistical comparisons.

## 12. Final interface validation

Following completion of the scientific implementation audit, the exploration sidebar and export interface were refined for improved usability.

The modifications included:

- Persistent dataset summary information on sufficiently large desktop screens.
- Independently scrollable exploration controls.
- Collapsible control sections.
- Consolidated export scope and format controls.
- Improved transitions between upload, configuration, and exploration stages.

Existing scientific parsing, filtering, selection, and export-generation functions were retained.

A focused browser validation session evaluated:

- Dataset loading and configuration.
- Transition into exploration.
- Sidebar navigation and scrolling.
- Expansion and collapse of control sections.
- Continued accessibility of validation and performance information.
- All four export scope and format combinations.
- Correspondence between export scope and displayed record counts.
- Handling of selected exports without qualifying selected records.
- Field reconfiguration.
- Dataset replacement.
- Accessibility of controls at reduced browser dimensions.
- Keyboard operation of relevant controls.
- Browser console behavior.

The focused interface validation passed.

The interface refinement did not introduce additional external software dependencies.

## 13. Release implementation audit

The v1.0.0 implementation audit addressed 12 identified findings.

| Audit ID | Validation area | Final status |
|---|---|---|
| AUD-001 | Missing numeric value filtering | Resolved and validated |
| AUD-002 | Ambiguous numeric interpretation | Resolved and validated |
| AUD-003 | Geographic coordinate validation | Resolved and validated |
| AUD-004 | Unknown-year filtering | Resolved and validated |
| AUD-005 | Export attribute collisions | Resolved and validated |
| AUD-006 | Persistent spatial selection | Resolved and validated |
| AUD-007 | Dataset reset and state isolation | Resolved and validated |
| AUD-008 | Filtering and export synchronization | Resolved and validated |
| AUD-009 | Geocoder dependency version pinning | Resolved and validated |
| AUD-010 | External service resilience and data privacy | Resolved and validated |
| AUD-011 | CSV structural validation | Resolved and validated |
| AUD-012 | Spreadsheet interpretation and export safety | Resolved and validated |

All identified implementation audit findings were closed following review of the relevant validation evidence and scientific design decisions. For the detailed findings and corresponding resolutions, see [Release audit](RELEASE_AUDIT.md).

## 14. Validation limitations

The validation described in this document evaluates documented application behavior under the conditions examined.

It does not establish:

- Error-free behavior for all possible datasets.
- Compatibility with every browser or device.
- Universal performance guarantees.
- A maximum supported dataset size.
- Correctness of all possible geographic or biological interpretations.
- Accuracy of source taxonomic identifications.
- Accuracy of source geographic coordinates.
- Confidentiality of all external network activity.
- Continuous availability of external services.
- Equivalent behavior across all future dependency versions.
- Complete protection against spreadsheet formula interpretation.

Automated regression testing covers selected production functions and does not represent exhaustive testing of the complete browser environment. Performance observations were obtained under development and release-validation conditions rather than through a standardized cross-platform benchmark study. The present validation summary records completed development and maintainer-conducted release checks. It does not represent independent third-party software certification.

## 15. Reproducibility of research workflows

Researchers should document the following when using Trait MMAP to generate scientific subsets:

- Trait MMAP version or source commit.
- Source dataset and provenance.
- Source dataset retrieval date.
- Relevant data preparation procedures.
- Mapped fields and trait classifications.
- Applied filtering criteria.
- Missing-value inclusion choices.
- Spatial selection procedure.
- Export scope and format.
- Subsequent scientific and statistical analyses.

Reproducing the software regression tests establishes whether defined application behaviors continue to operate as expected. Reproducing a scientific data subset additionally requires the relevant source dataset and research-specific configuration decisions.

## 16. Release validation summary

| Validation component | Release preparation status |
|---|---|
| Automated regression testing | Passed: 64 tests |
| Controlled browser validation | Passed |
| CSV ingestion and structural validation | Passed |
| Coordinate validation | Passed |
| Numeric interpretation review | Completed and accepted |
| Independent scientific comparison | Completed and reviewed |
| Export integrity validation | Passed |
| Dataset reset and state isolation | Passed |
| External dependency and service validation | Completed |
| Large-dataset validation | Passed |
| Focused user interface validation | Passed |
| Implementation audit | All 12 findings closed |

The completed validation activities support the intended use of Trait MMAP v1.0.0 as an exploratory biological research and data-subsetting application. Future releases should retain the documented scientific interpretation policies unless changes are explicitly justified, implemented, validated, and communicated.

## 17. Supporting documentation

- [Project README](../README.md)
- [User guide](USER_GUIDE.md)
- [Preparing data](DATA_FORMAT.md)
- [Release audit](RELEASE_AUDIT.md)
- [Core regression tests](../tests/filter-regression.test.cjs)
- [CSV regression tests](../tests/csv-regression.test.cjs)
