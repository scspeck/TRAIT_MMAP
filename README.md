# Trait MMAP

**Trait MMAP (Mapper for Mammals and Parasites)** is a browser-based research tool for rapidly exploring, filtering, spatially selecting, and exporting georeferenced biological data.

Trait MMAP is **upload-first and database-independent**: researchers bring their own CSV, identify coordinate and biological fields, choose traits to explore, and interact with those records on a map without first rebuilding the dataset for a fixed portal schema.

## What Trait MMAP does

**Upload --> configure fields --> filter traits --> explore spatially --> select records --> export**

Trait MMAP currently supports:

- user-uploaded CSV datasets;
- flexible latitude/longitude and metadata field assignment;
- numeric, categorical, and text traits;
- searchable, multi-select categorical filters;
- exact and range-based numeric filtering;
- taxonomic, geographic, temporal, and trait exploration;
- marker clustering and record-density visualization;
- individual, rectangle, and polygon record selection;
- optional terrestrial ecoregion context;
- filtered and selected CSV export;
- filtered and selected GeoJSON export for downstream GIS workflows.

## Scale

Trait MMAP performs filtering and mapping client-side in the browser. During development, the current architecture has successfully operated on a real dataset containing approximately **357,000 records**. This is a demonstrated test scale, not a guaranteed maximum; performance depends on browser, hardware, dataset structure, mapped traits, and the number of displayed records.

## Quick start

1. Open Trait MMAP.
2. Upload a CSV.
3. Assign latitude and longitude.
4. Map useful taxonomic, geographic, temporal, and identifier fields.
5. Choose additional columns as numeric, categorical, or text traits.
6. Build the map.
7. Filter, visualize, and spatially select records.
8. Export the resulting subset as CSV or GeoJSON.

For categorical variables, users can scroll through available values, search within the value list, and select multiple source values simultaneously. Searching within the menu only helps locate choices; checked values determine the actual map filter.

## Why Trait MMAP?

Large biodiversity and specimen datasets may contain coordinates alongside taxonomy, morphology, collection history, host–parasite relationships, and other biological traits. Trait MMAP is intended to reduce the barrier between **obtaining a complex biological table** and **interactively asking spatially explicit questions of it**.

It is an exploratory and subsetting environment rather than a replacement for R, Python, GIS software, or biodiversity databases. Exported subsets can be carried directly into those downstream analytical environments.

## Data and privacy

### Local data processing

Trait MMAP performs core research-data processing within the user's web browser. Uploaded CSV files are read locally, and field mapping, filtering, spatial selection, visualization, and export are performed client-side.

Trait MMAP does not require a user account or the submission of uploaded CSV files to a dedicated Trait MMAP processing server.

### External services

Trait MMAP relies on externally hosted software dependencies and geographic reference services.

| Service | Purpose | Information associated with requests |
|---|---|---|
| UNPKG | Software dependencies | Software asset requests |
| CDNJS | Software dependencies | Software asset requests |
| OpenStreetMap | Street basemap | Map tile coordinates |
| OpenTopoMap | Topographic basemap | Map tile coordinates |
| Esri World Imagery | Satellite basemap | Map tile coordinates |
| Geographic search provider | Place-name searches | User-entered geographic search terms |
| UNEP-WCMC | Terrestrial ecoregion overlay | Geographic bounds of the current map view |
| GitHub Pages | Application and bundled example hosting | Website and application asset requests |

External providers may also receive standard web request information, including IP addresses and browser-related metadata, according to their respective policies.

### Sensitive biodiversity data

Although uploaded research records are processed locally, external geographic requests may indirectly reveal geographic areas associated with those records.

Users should evaluate institutional requirements, data-sharing agreements, conservation restrictions, and source-database licensing before using sensitive or unpublished locality information.

Client-side processing should not be interpreted as a guarantee of confidentiality or complete network isolation.

### Internet connectivity and service availability

The current release requires internet connectivity to load externally hosted software dependencies and geographic services.

Following successful application initialization, interruptions to optional geographic services should not prevent core filtering, spatial selection, or data export.

External services may become unavailable, impose usage restrictions, or change independently of Trait MMAP. Version-pinned software dependencies reduce unintended software changes but do not guarantee permanent availability.

Trait MMAP v1.0.0 is not designed as a fully offline application.

### Data persistence

Uploaded research data and application settings are maintained in browser-session memory. Researchers should export their results before refreshing or closing the application.

Users remain responsible for appropriate storage, protection, and subsequent use of downloaded datasets.
## Documentation

- [User guide](docs/USER_GUIDE.md)
- [Preparing data](docs/DATA_FORMAT.md)
- [Validation and performance](docs/VALIDATION.md)
## Automated regression testing

Regression tests require Node.js 20 or later.

Install the pinned CSV parsing dependency:

```bash
npm install --no-save --package-lock=false papaparse@5.4.1
```

Run the complete regression suite from the repository root:

```bash
node --test tests/filter-regression.test.cjs tests/csv-regression.test.cjs
```

The regression suite evaluates extracted production functions, CSV parsing, filtering, selection, dataset state management, export integrity, and JavaScript syntax.

Automated tests complement, but do not replace, controlled browser validation and scientific dataset validation.

For additional information, see [Validation and performance](docs/VALIDATION.md).

## Project status

Trait MMAP is under active development toward its first public research release. Core upload, filtering, mapping, selection, and export workflows have undergone controlled validation and large-dataset testing.

## Citation

A formal archival citation and DOI will be added with the first versioned public release. Until then, please cite the GitHub repository and version/commit used in your work.

## License

MIT License. See `LICENSE`.

## External software dependencies
Trait MMAP v1.0.0 uses the following version-pinned external JavaScript and CSS dependencies.
Dendency                     Software Version        Purpose
Leaflet                      1.9.4                Interactive geographic visualization
Leaflet MarkerCluster        1.5.3                   Spatial marker clustering
Leaflet Heat                 0.2.0                   Heatmap visualization
Leaflet Fullscreen           3.0.2                   Fullscreen map functionality
Leaflet Draw                 1.0.4                   Spatial selection and drawing tools
Leaflet Control Geocoder     42.0.0                  Geographi place-name search
PapaParse                    5.4.1                   CSV parsing and serialization

All external JavaScript and CSS dependencies are version pinned to reduce unintended changes to application behaviors and improve software reproducibility.

Dependencies are delivered through external content delivery networks, including UNPKG and CDNJS. Version pinning doesn't guarantee permanent availability of these resources. Internet connectivity is required for the current externally hosted dependencies and online geographic services.