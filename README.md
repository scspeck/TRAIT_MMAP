# Trait MMAP
#[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25537406.svg)](https://doi.org/10.5281/zenodo.25537406)

**Trait MMAP (Mapper for Mammals and Parasites)** is an open-source, browser-based research application for the interactive spatial exploration, trait-based filtering, selection, and export of georeferenced biological datasets. Trait MMAP was developed to improve the accessibility and usability of biological data associated with natural history collections, biodiversity databases, ecological monitoring programs, and individual research projects. Although developed with mammal and parasite research in mind, Trait MMAP can accommodate other georeferenced biological datasets without requiring a predetermined taxonomic or database-specific structure.

## Scientific motivation
Natural history collections and biodiversity databases contain extensive biological information associated with individual specimens and occurrence records. This data frequently includes geographic locations, taxonomy, morphological measurements, collection dates, reproductive information, and host–parasite associations. The size and complexity of these datasets can make it difficult to identify relevant records, explore spatial patterns, and construct research-ready subsets without substantial data preparation or familiarity with programming and geographic information systems (GIS). Trait MMAP is designed to reduce this barrier by providing an interactive environment in which users can explore their own datasets before undertaking more specialized analyses. The application follows an upload-first, database-independent approach. Instead of requiring users to restructure their data according to a fixed database schema, Trait MMAP allows users to identify relevant geographic and biological fields within their own existing datasets.

## Core functions

Trait MMAP supports:
- User-uploaded CSV datasets.
- Interactive assignment of geographic, taxonomic, temporal, and identifier fields.
- User-defined numeric, categorical, and text traits.
- Searchable, multi-select categorical filtering.
- Exact-value and range-based numeric filtering.
- Field-specific text searching.
- Collection-year filtering.
- Explicit handling of missing numeric values and unknown collection years.
- Categorical point-color visualization.
- Numeric point-size visualization.
- Marker clustering and record-density heatmaps.
- Interactive inspection of individual records.
- Individual, rectangle, and polygon spatial selection.
- Optional terrestrial ecoregion visualization.
- Export of filtered or selected-and-filtered records as CSV or GeoJSON.
All core research-data processing is performed within the user's web browser.

## Potential Research applications

Trait MMAP may be useful for:
- Exploring specimen and occurrence distributions.
- Identifying geographically relevant research specimens.
- Investigating spatial variation in biological traits.
- Examining temporal changes in available collection records.
- Exploring host–parasite associations represented in existing datasets.
- Identifying records associated with particular taxonomic or geographic criteria.
- Evaluating the availability and geographic coverage of biological data.
- Preparing subsets for statistical analysis, GIS workflows, and further research.

Trait MMAP is intended to be complementary, rather than replace, existing biodiversity databases, statistical software, and geographic information systems.

## Quick start guide

Trait MMAP follows five core stages:

**Upload → Configuration → Exploration → Selection → Export**

### 1. Upload a dataset

Open Trait MMAP and upload a CSV file containing geographic coordinates and associated biological attributes.
Alternatively, select **Load example dataset** to explore the application using a bundled dataset of mammal specimens and documented parasite associations from the Museum of Southwestern Biology. Dataset provenance, preparation methods, derived attributes, and scientific limitations are documented in the [Example dataset documentation](data/README.md).

### 2. Configure fields and traits

Assign the columns containing latitude and longitude.

Optional field mappings include:

- Record identifier.
- Scientific name.
- Collection date or year.
- Country.
- State or province.
- Locality.

Choose additional columns to make available as interactive traits and review their assigned field types:

- Numeric.
- Categorical.
- Text.

Select **Build interactive map** to begin exploration.

### 3. Explore and filter records

The exploration interface organizes controls into collapsible sections for core filters, collection year, trait filters, map visualization, spatial selection, and dataset settings.

Apply relevant filters and inspect the resulting geographic distribution.

The dataset summary reports:

- **Input rows:** Records contained in the loaded dataset.
- **Mappable records:** Records containing valid latitude and longitude values.
- **Visible records:** Mappable records satisfying the current filters, including records outside the current map viewport.
- **Selected & filtered:** Spatially selected records satisfying the current filters.

The active filter summary identifies the criteria currently applied to the dataset.

### 4. Select records

Left-click an individual point to inspect its associated attributes.

Right-click a point to add or remove it from the spatial selection.

Rectangle and polygon drawing tools allow records to be selected geographically.

Spatial selections may persist when filters change. Records excluded by current filters are identified separately and are not included in selected-and-filtered exports.

### 5. Export results

Under **Export records**, choose the desired record scope:

- **All filtered records**
- **Selected & filtered records**

Choose an export format:

- **CSV** for tabular, statistical, and general research workflows.
- **GeoJSON** for geographic information systems and spatial workflows.

Select **Download records** to export the resulting subset.

Export operations use the complete applicable record set rather than only the markers rendered within the current map viewport.

## Data requirements

Trait MMAP accepts structurally valid, comma-separated CSV files containing one header row and at least one data record.

The only required field mappings are latitude and longitude in signed decimal degrees.

| Coordinate | Accepted range |
|---|---|
| Latitude | -90 to 90 |
| Longitude | -180 to 180 |

Records with missing, invalid, or out-of-range coordinates are excluded from mapping and map-based exports but remain unchanged within the source file.

Useful additional attributes may include:

- Scientific name and other taxonomic identifiers.
- Specimen identifiers and GUIDs.
- Collection date or year.
- Geographic locality information.
- Sex and life stage.
- Morphological measurements.
- Reproductive information.
- Host and parasite identities.
- Parasite counts and other biological attributes.

Structurally malformed CSV files are rejected not silently repaired or truncated.

For detailed preparation requirements and parsing rules, see [Preparing data](docs/DATA_FORMAT.md).

## Filtering and scientific interpretation

Trait MMAP supports three principal trait types.

| Trait type | Example attributes | Available filtering |
|---|---|---|
| Categorical | Species, sex, life stage, parasite family | Selection of one or more values |
| Numeric | Body mass, total length, parasite count | Exact value, minimum, maximum |
| Text | Locality descriptions, remarks | Field-specific contains search |

Multiple values selected within a categorical filter are combined using OR logic. Different active filters are combined using AND logic. Searching within a categorical value menu only helps users locate available choices. The checked values determine which records satisfy that filter. Trait MMAP does not automatically reconcile inconsistent categorical terminology or taxonomic names. For example, `F`, `Female`, and `female` remain distinct categorical values that can be selected together. Numeric parsing intentionally requires a single interpretable numeric value. Ambiguous values containing multiple measurements, ranges, or qualifiers are not automatically reduced to a single measurement. Recognized measurement-unit suffixes may be parsed, but Trait MMAP does not perform unit conversions. Researchers should ensure that measurements are expressed in scientifically comparable units before applying numeric filters or visualization.Missing or unparseable numeric values can be included when an active numeric filter provides the corresponding inclusion option. Original source attribute values are retained for export.

## Export integrity and reproducibility

Trait MMAP is designed to preserve scientific data during exploration and subsetting.

CSV exports preserve:
- Validated source column names.
- Source column order.
- Parsed source attribute values.
- Original relative record order within the exported subset.

Leading and trailing whitespace in column headers is removed during import validation. CSV serialization may also change quotation, encoding markers, and line endings relative to the original file. GeoJSON exports preserve source attributes within individual feature properties and represent validated geographic coordinates as point geometry. Additional Trait MMAP export metadata is stored at the FeatureCollection level rather than inserted into source attribute fields. This avoids conflicts between application-generated metadata and existing scientific attributes. Filtered exports contain all mappable records satisfying current filters. Selected-and-filtered exports contain only records belonging to both the spatial selection and the current filtered dataset.

### CSV and spreadsheet safety
Trait MMAP does not automatically modify source attribute values that spreadsheet applications might interpret as formulas. This is an intentional scientific data-preservation decision. Spreadsheet applications may independently interpret or transform identifiers, dates, numeric values, and formula-like text. CSV quotation alone does not guarantee protection against formula interpretation. Users should exercise caution when opening datasets from untrusted sources and use appropriate data import settings or tools that treat CSV fields as data rather than executable expressions. Researchers should retain their authoritative source datasets and document any subsequent transformations.

## Scientific scope and limitations
Trait MMAP is an exploratory research and data-subsetting application.

It does not independently:
- Verify taxonomic identifications.
- Correct inaccurate geographic coordinates.
- Resolve georeferencing uncertainty.
- Reconcile duplicate biological records.
- Harmonize measurement units.
- Correct sampling bias or unequal sampling effort.
- Estimate organism abundance or population density.
- Infer ecological or statistical relationships.
- Establish causal associations between biological variables.
- Perform relational joins between independently uploaded host and parasite datasets.

Displayed distributions represent the geographic locations of records within the loaded dataset. Marker clusters and record-density heatmaps describe the spatial concentration of records and should not automatically be interpreted as measures of organism abundance. Terrestrial ecoregions are provided as geographic reference information and do not constitute an automated ecological classification or spatial statistical analysis. Researchers remain responsible for evaluating the quality, suitability, provenance, and scientific interpretation of their data.

## Performance and validation
Trait MMAP performs filtering, selection, and visualization client-side. The application separates complete filter evaluation from viewport-aware map rendering. This allows researchers to explore large datasets without requiring every matching record to be rendered individually within the map viewport. During development, Trait MMAP successfully operated on a real biological dataset containing approximately 357,000 records.

The application has undergone:
- Automated regression testing.
- Controlled browser validation.
- CSV structural validation.
- Coordinate and numeric parsing validation.
- Combined-filter validation.
- Spatial-selection validation.
- Export-integrity validation.
- Dataset-reset and state-isolation validation.
- Large-dataset testing.
- Scientific comparison of numeric parsing behavior.
- Focused interface validation.
These tests were performed to evaluate documented application behavior under the conditions examined. They do not establish a universal maximum dataset size or guarantee performance across all devices and browsers. Performance depends on available memory, hardware, browser implementation, dataset structure, selected traits, applied filters, and visualization settings. For additional information, see [Validation and performance](docs/VALIDATION.md) and the [Release audit](docs/RELEASE_AUDIT.md).

## Data and privacy

### Local data processing
Trait MMAP performs core research-data processing within the user's web browser. Uploaded CSV files are read locally, and field mapping, filtering, spatial selection, visualization, and export are performed client-side. Trait MMAP does not require users to submit uploaded research datasets to a dedicated application processing server.

### External services
Trait MMAP relies on several externally hosted software dependencies and geographic reference services.

| Service | Purpose | Information associated with requests |
|---|---|---|
| GitHub Pages | Application and bundled example hosting | Website and application asset requests |
| UNPKG | Software dependencies | Software asset requests |
| CDNJS | Software dependencies | Software asset requests |
| OpenStreetMap | Street basemap | Map tile coordinates |
| OpenTopoMap | Topographic basemap | Map tile coordinates |
| Esri World Imagery | Satellite basemap | Map tile coordinates |
| Geographic search provider | Place-name searches | User-entered geographic search terms |
| UNEP-WCMC | Terrestrial ecoregion overlay | Geographic bounds of the current map view |

External providers may receive standard web request information, including IP addresses and browser-related metadata, according to their respective policies.

### Sensitive biodiversity data
Although uploaded research records are processed locally, external geographic requests may indirectly reveal geographic areas associated with those records. Researchers should evaluate relevant institutional requirements, data-sharing agreements, conservation restrictions, and source-database licensing before using sensitive, restricted, or unpublished locality information. Client-side processing should not be interpreted as a guarantee of confidentiality or complete network isolation.

### Internet connectivity and service availability
Trait MMAP requires internet connectivity to initialize externally hosted software dependencies and access online geographic services. Following successful application initialization, interruptions to optional geographic services should not prevent core filtering, spatial selection, or data export. External services may become unavailable, impose usage restrictions, or change independently of Trait MMAP. Version-pinned software dependencies improve reproducibility but do not guarantee permanent availability. Trait MMAP v1.0.0 is not designed as a fully offline application.

### Data persistence
Uploaded research data and application settings are maintained in browser-session memory. Researchers should export their results before refreshing or closing the application. Users remain responsible for the appropriate storage, protection, and subsequent use of downloaded datasets.

## Documentation

- [User guide](docs/USER_GUIDE.md)
- [Preparing data](docs/DATA_FORMAT.md)
- [Validation and performance](docs/VALIDATION.md)
- [Release audit](docs/RELEASE_AUDIT.md)
- [Changelog](CHANGELOG.md)

## Automated regression testing

Trait MMAP includes automated regression tests for core scientific and application behavior.
Regression tests require Node.js 20 or later.
From the repository root, install the pinned CSV parsing dependency:
```bash
npm install --no-save --package-lock=false papaparse@5.4.1
```
Run the complete regression suite:
```bash
node --test tests/filter-regression.test.cjs tests/csv-regression.test.cjs
```
The regression suite evaluates extracted production functions, CSV parsing, coordinate validation, filtering, selection, dataset state management, export integrity, and JavaScript syntax. These tests complement, but do not replace, controlled browser validation and scientific dataset validation. For additional information, see [Validation and performance](docs/VALIDATION.md).

## External software dependencies

Trait MMAP v1.0.0 uses the following version-pinned external JavaScript and CSS dependencies.

| Dependency | Version | Purpose |
|---|---|---|
| Leaflet | 1.9.4 | Interactive geographic visualization |
| Leaflet MarkerCluster | 1.5.3 | Spatial marker clustering |
| Leaflet Heat | 0.2.0 | Record-density heatmap visualization |
| Leaflet Fullscreen | 3.0.2 | Fullscreen map functionality |
| Leaflet Draw | 1.0.4 | Spatial selection and drawing tools |
| Leaflet Control Geocoder | 42.0.0 | Geographic place-name searching |
| PapaParse | 5.4.1 | CSV parsing and serialization |

All external JavaScript and CSS dependencies are version-pinned to reduce unintended changes in application behavior and improve software reproducibility. Dependencies are delivered through external content delivery networks, including UNPKG and CDNJS. Version pinning does not guarantee permanent availability of these resources. External software, geographic services, and reference datasets remain subject to their respective licenses, attribution requirements, and terms of use.

## Project status
Trait MMAP v1.0.0 is the first stable public research release. The application has completed a structured implementation audit, automated regression testing, controlled browser validation, scientific data validation, large-dataset testing, and interface refinement.

Future functionality and substantive implementation changes will be developed separately from the stable release.
## Citation

If you use Trait MMAP in research, teaching, or published work, please cite the software version used and acknowledge the authoritative sources of your underlying biological data.
Speck, S. C., Wooten, L. T. P., Cook, J. A., & Hope, A. G. (2026). Trait MMAP: Mapper for Mammals and Parasites (Version 1.0.0) [Computer software]. Zenodo. https://doi.org/10.5281/zenodo.25537406
Citation metadata is available in [CITATION.cff](CITATION.cff).
- [Version 1.0.0 DOI](https://doi.org/10.5281/zenodo.25537406)
- [All-versions DOI](https://doi.org/10.5281/zenodo.25537405)

## License

Trait MMAP software and associated documentation are distributed under the MIT License. See [LICENSE](LICENSE) for details. The software license does not supersede the licenses or usage restrictions associated with uploaded biological datasets, bundled example data, external software, or geographic reference services. The bundled example dataset is subject to its original source data licensing conditions, documented in [Example dataset licensing](data/LICENSE.md).

## Feedback and contributions
Researchers and users are encouraged to report reproducible issues and suggest improvements through the [GitHub issue tracker](https://github.com/scspeck/TRAIT_MMAP/issues). When reporting an issue, include the Trait MMAP version, browser, relevant workflow, and sufficient information to reproduce the behavior. Do not publicly submit sensitive specimen records, restricted geographic locations, or unpublished research data.
