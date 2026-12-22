
# Changelog

This document records significant functionality, implementation changes, scientific interpretation policies, and validation activities associated with versioned releases of Trait MMAP. For detailed implementation findings, see the [Release audit](docs/RELEASE_AUDIT.md). For validation methods and performance observations, see [Validation and performance](docs/VALIDATION.md).

## v1.0.0

First stable public research release of Trait MMAP (Mapper for Mammals and Parasites). Trait MMAP provides a browser-based environment for the interactive spatial exploration, trait-based filtering, selection, and export of georeferenced biological datasets.

### Core functionality

- User-uploaded CSV datasets.
- Bundled MSB mammal dataset containing documented parasite associations, loaded through the validated CSV ingestion pathway.
- Flexible geographic, taxonomic, temporal, and record identifier field assignments.
- Automatic field and trait-type recommendations with manual configuration.
- Numeric, categorical, and text trait filtering.
- Searchable multi-select categorical filters.
- Exact-value and range-based numeric filtering.
- Collection-year filtering and explicit unknown-year inclusion controls.
- Individual record inspection.
- Categorical point-color visualization.
- Numeric point-size visualization.
- Marker clustering and record-density heatmaps.
- Geographic place-name searching.
- Street, topographic, and satellite basemaps.
- Optional terrestrial ecoregion reference overlay.
- Individual, rectangle, and polygon spatial selection.
- Filtered and selected-and-filtered CSV exports.
- Filtered and selected-and-filtered GeoJSON exports.
- Client-side research-data processing.

### Performance improvements

- Compiled active filtering criteria before complete dataset evaluation.
- Reduced repeated access to interface controls during filtering.
- Introduced debounced filter evaluation to improve interactive responsiveness.
- Separated complete filtered datasets from viewport-aware map rendering.
- Indexed derived record information for efficient retrieval.
- Restricted ecoregion reference requests to relevant geographic map extents.
- Improved practical operation with large biological datasets.

### Scientific data interpretation and integrity

- Implemented conservative numeric parsing requiring a supported single numeric representation.
- Rejected ambiguous numeric values containing multiple measurements, ranges, or unsupported qualifiers.
- Preserved original source attributes during quantitative interpretation.
- Implemented explicit missing and unparseable numeric value inclusion behavior.
- Separated geographic coordinate parsing from general biological numeric parsing.
- Enforced valid latitude and longitude bounds.
- Corrected unknown-year exclusion at the full observed year range.
- Preserved distinct categorical source representations.
- Documented the absence of automatic measurement-unit conversion.
- Documented limitations associated with temporal interpretation, sampling bias, and georeferencing uncertainty.

### CSV validation and preservation

- Implemented structural CSV validation before dataset initialization.
- Added duplicate and blank header detection.
- Rejected inconsistent record field counts.
- Rejected parser-reported structural errors.
- Preserved valid empty fields, quoted values, multiline attributes, Unicode characters, and numeric-looking identifiers.
- Preserved the existing dataset following rejected CSV imports.
- Added explicit CSV export column ordering.
- Added CSV export and reimport regression tests.

### Spatial selection and export

- Distinguished persistent spatial selections from selected records satisfying current filters.
- Added reporting of selected records excluded by active filters.
- Ensured selected exports contain only selected records satisfying current filtering criteria.
- Removed automatically generated helper columns from CSV exports.
- Preserved original source attributes within GeoJSON feature properties.
- Relocated application-generated GeoJSON metadata to the FeatureCollection level.
- Prevented generated export attributes from overwriting source attributes.
- Synchronized pending filtering changes before CSV and GeoJSON exports.
- Synchronized pending filtering changes before zoom-to-filtered operations.

### Application reliability

- Centralized dataset reset and state-isolation procedures.
- Cleared dataset-specific filters, selections, derived records, and map layers during dataset replacement.
- Cancelled pending filtering and rendering operations during dataset reset.
- Prevented obsolete asynchronous dataset requests from replacing more recently loaded datasets.
- Improved communication of detected basemap and ecoregion service failures.
- Explicitly pinned all seven external software dependencies.
- Pinned Leaflet Control Geocoder JavaScript and CSS to version 42.0.0.

### User interface improvements

- Introduced an exploration-specific sidebar layout.
- Added persistent dataset summary information on sufficiently large desktop screens.
- Added independently scrollable exploration controls.
- Organized filtering and visualization controls into collapsible sections.
- Improved accessibility of active filtering criteria and filter-reset controls.
- Consolidated four export buttons into a single scope-and-format export interface.
- Improved transitions between dataset upload, field configuration, and exploration.
- Retained functional scrolling behavior on smaller screens.

### Data privacy and export safety

- Added an in-application data privacy and internet requirements notice.
- Documented external software and geographic service dependencies.
- Documented limitations associated with sensitive biodiversity information and geographic network requests.
- Documented browser-session data persistence.
- Added CSV and spreadsheet safety information to the export interface.
- Explicitly retained formula-like source values to preserve scientific attributes.
- Documented risks associated with downstream spreadsheet interpretation.

### Validation

- Completed the structured v1.0.0 implementation audit.
- Resolved and closed all 12 identified audit findings.
- Added and successfully completed 42 core automated regression tests.
- Added and successfully completed 22 CSV and syntax regression tests.
- Completed controlled browser validation.
- Completed scientific validation of conservative numeric interpretation using an independent R-based comparison.
- Completed geographic coordinate validation using controlled and real-world biological datasets.
- Completed CSV and GeoJSON export-integrity validation.
- Completed dataset reset and state-isolation validation.
- Completed large-dataset validation.
- Completed focused interface validation following usability refinements.

### Documentation

- Established a comprehensive public-facing README.
- Expanded the researcher-oriented user guide.
- Documented accepted data formats and scientific interpretation rules.
- Consolidated validation procedures and demonstrated performance observations.
- Finalized the implementation audit record.
- Documented software dependency versions, scientific limitations, data privacy, and export safety.
- Documented example dataset provenance, licensing, preparation methods, derived attributes, and scientific limitations.
- Provided a reproducible R workflow for preparing the bundled example dataset.

### Known limitations

- User-uploaded datasets must be provided in CSV format.
- Internet connectivity is required for application initialization and online geographic services.
- Research sessions are maintained in browser memory and are not automatically saved.
- Numeric interpretation does not automatically convert measurement units or reconcile compound measurements.
- Geographic validation does not independently establish georeferencing accuracy.
- Taxonomic terminology and duplicate biological records are not automatically reconciled.
- Independently uploaded host and parasite datasets cannot be joined within the application.
- Record density does not constitute an independent estimate of organism abundance.
- Application performance depends on browser, hardware, dataset structure, and visualization configuration.
- Exported CSV files retain source values that may be interpreted as formulas by spreadsheet applications.

These limitations are documented aspects of the v1.0.0 software scope rather than unresolved implementation audit findings.

## Future development

Substantive functionality changes, scientific interpretation changes, and architectural improvements will be developed separately from the stable v1.0.0 release. Such changes should be documented and validated before inclusion in subsequent versioned releases.
