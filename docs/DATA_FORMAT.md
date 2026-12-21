
# Preparing Data for Trait MMAP

This document describes the supported data structures, data interpretation rules, and export behavior of Trait MMAP v1.0.0. Trait MMAP is designed to preserve source research attributes while providing derived geographic and biological representations for interactive exploration. Researchers remain responsible for determining whether their datasets and associated attributes are scientifically appropriate for their intended analyses.

## 1. Supported input format
Trait MMAP accepts comma-separated values (CSV) files containing georeferenced biological records.

A CSV dataset must contain:

- One header record.
- At least one data record.
- Unique, nonempty column headers.
- A consistent number of fields in every data record.

Trait MMAP does not require a fixed database schema or standardized set of column names. Researchers assign the appropriate source fields during dataset configuration. User-uploaded GeoJSON, Excel workbooks, tab-delimited files, and relational database files are not directly supported as input formats in v1.0.0. These datasets must be converted into an appropriate CSV structure before uploading. UTF-8 encoding is recommended.

## 2. Example dataset structure

The following example represents a simplified mammal specimen dataset.

```csv
record_id,scientific_name,sex,weight_g,collection_year,state_province,latitude,longitude
0001,Peromyscus leucopus,F,24.5,2018,Kansas,39.10,-96.60
0002,Peromyscus leucopus,M,28.2,2019,Kansas,39.12,-96.58
0003,Peromyscus sonoriensis,F,,2020,Kansas,38.95,-97.10
0004,Sigmodon hispidus,M,105.0,2021,Kansas,38.80,-96.75
```

These records and coordinates are illustrative and are not authoritative specimen observations. Each data record contains geographic coordinates and associated biological information. Missing attribute values may be represented by empty fields, as illustrated by the missing body mass measurement in record 0003. Trait MMAP does not require all optional biological attributes to be populated.

## 3. CSV structural validation

Trait MMAP uses PapaParse version 5.4.1 to interpret CSV files. CSV structure is evaluated before the imported dataset is initialized.

### Accepted structures

Trait MMAP supports:

- Unique, nonempty column headers.
- Consistent field counts across data records.
- Empty attribute values.
- Quoted fields containing commas.
- Quoted fields containing escaped quotation marks.
- Quoted multiline fields.
- Unicode characters.
- UTF-8 byte order marks.
- Numeric-looking identifiers containing leading zeros.
- Empty lines between records.

Completely empty lines identified by the CSV parser are skipped. Delimited records containing the expected number of empty fields may be retained as data records.

### Rejected structures

Trait MMAP rejects:

- Empty files.
- Files containing a header but no data records.
- Blank column headers.
- Duplicate column headers.
- Column headers that become identical after whitespace normalization.
- Records containing more fields than expected.
- Records containing fewer fields than expected.
- Structural parsing errors reported by the CSV parser, including malformed quotation syntax.

Trait MMAP rejects structurally invalid CSV files rather than attempting to silently repair, truncate, or discard malformed records. When an import is rejected, the application provides information concerning the detected errors. Users should correct the source dataset and attempt the import again. A rejected CSV import does not initialize a replacement dataset.

### Header normalization

Leading and trailing whitespace is removed from column headers during import.

For example:

| Original header | Validated header |
|---|---|
| `scientific_name` | `scientific_name` |
| ` weight ` | `weight` |
| `Record ID` | `Record ID` |

Duplicate-header detection is performed after this whitespace removal. Header case is otherwise retained. Consequently, headers that differ only in capitalization may be accepted as separate fields. However, researchers should use clearly distinguishable and consistent field names.

### Missing values versus malformed records

Missing biological information is distinct from structural CSV corruption.
For example, the following record contains a valid missing attribute:

```csv
record_id,weight_g,latitude,longitude
001,,39.1,-96.6
```

The empty body mass field is retained.
In contrast:

```csv
record_id,weight_g,latitude,longitude
001,39.1,-96.6
```

The second example is structurally invalid because the number of fields does not match the header.
Trait MMAP does not infer which field was omitted from a malformed record.

## 4. Source data preservation

Uploaded CSV attribute values are initially interpreted as strings rather than automatically converted into numeric, date, or Boolean data types.

This preserves values such as:

- Specimen identifiers.
- GUIDs.
- Leading zeros.
- Original measurement representations.
- Original collection-date strings.
- Taxonomic and locality text.
- Missing attribute values represented by empty fields.
Trait MMAP constructs derived representations of selected attributes when performing mapping, numeric filtering, temporal filtering, and visualization. These derived representations do not replace the original parsed attribute values.
For example, a source measurement of `25.0 g` may be interpreted numerically as 25 for filtering purposes, while the original value `25.0 g` remains available for export. Source preservation refers to the validated column names and parsed attribute values, not to byte-for-byte preservation of the original CSV file. CSV quoting, file encoding markers, and line endings may differ when data are exported.

## 5. Geographic coordinates

Latitude and longitude are the only required field mappings. Coordinates must represent geographic locations in signed decimal degrees. Researchers should provide coordinates compatible with the WGS 84 geographic coordinate system used for conventional GeoJSON longitude and latitude geometry. Trait MMAP does not independently verify the coordinate reference system, perform datum transformations, or reproject input coordinates.

### Coordinate bounds

| Coordinate | Minimum | Maximum |
|---|---:|---:|
| Latitude | -90 | 90 |
| Longitude | -180 | 180 |

Boundary values are accepted. Negative latitude values represent locations south of the equator. Negative longitude values represent locations west of the prime meridian.

### Accepted coordinate representations

The coordinate parser supports:

- Signed decimal numbers.
- Unsigned positive decimal numbers.
- Integers.
- Scientific notation representing decimal-degree values.
- Surrounding whitespace.

Examples:

| Source value | Interpretation |
|---|---:|
| `39.125` | 39.125 |
| `-96.650` | -96.65 |
| `+39.125` | 39.125 |
| `0` | 0 |
| `3.9125e1` | 39.125 |

All interpreted values must be finite and satisfy the appropriate geographic bounds.

### Rejected coordinate representations

The coordinate parser does not accept:

- Directional suffixes such as N, S, E, or W.
- Degrees-minutes-seconds notation.
- Coordinate ranges.
- Multiple coordinate values in a single field.
- Measurement-unit suffixes.
- Thousands-separated numbers.
- Decimal-comma notation.
- Non-numeric placeholders.
- Values outside the permitted coordinate bounds.

| Source value | Reason for rejection |
|---|---|
| `39.1 N` | Directional suffix |
| `96.6 W` | Directional suffix |
| `39° 6' 0"` | Unsupported coordinate notation |
| `39.1-39.3` | Coordinate range |
| `39,1` | Decimal-comma notation |
| `91` as latitude | Outside latitude bounds |
| `-181` as longitude | Outside longitude bounds |
| `NA` | Non-numeric value |

Unsupported coordinate representations must be appropriately converted before upload.

### Coordinate validation and biological accuracy

Coordinate validation establishes whether a record contains interpretable geographic coordinates within the permitted bounds. It does not establish whether those coordinates accurately represent a specimen collection locality.

Trait MMAP does not automatically detect:

- Reversed latitude and longitude fields when both values remain within valid bounds.
- Incorrect coordinate signs.
- Coordinates assigned to incorrect countries or localities.
- Institutional or administrative centroid coordinates.
- Incorrectly georeferenced specimens.
- Geographic uncertainty.
- Duplicate geographic locations.

Coordinates of zero are accepted when they satisfy the geographic bounds. Users should independently determine whether zero coordinates represent legitimate observations, missing-data placeholders, or georeferencing errors.

### Records with invalid coordinates

Records lacking valid latitude or longitude values are excluded from the mappable dataset. These records remain unchanged in the original dataset but cannot participate in map-based filtering, spatial selection, or export. The application reports the number of records excluded during coordinate validation. If no records contain valid coordinates, the interactive map cannot be built for that configuration.

## 6. Optional biological and geographic fields

Trait MMAP supports optional mappings for:

| Field | Example source attributes |
|---|---|
| Record ID | GUID, catalog number, occurrence identifier |
| Scientific name | Scientific name or taxonomic identification |
| Date / year | Collection date, event date, collection year |
| Country | Country of collection or observation |
| State / province | Administrative geographic unit |
| Locality | Specific geographic locality |

Additional source attributes can be configured as interactive biological traits.

Examples include:

- Taxonomic family, genus, and species.
- Sex and life stage.
- Morphological measurements.
- Reproductive status.
- Habitat information.
- Host identity.
- Parasite identity.
- Parasite counts.
- Parasite taxon richness.
- Collection information.
- Coordinate uncertainty.
- Research-specific measurements.

These additional attributes do not require standardized column names. Researchers determine which source attributes are relevant to their research objectives.

## 7. Automatic trait classification

Trait MMAP suggests an initial trait type for each source column. Classification evaluates up to the first 2,000 dataset records and excludes blank values from the classification sample.

The following decision rules are applied in order:

1. If no nonblank values are present in the sample, the field is classified as text.
2. If at least 90% of nonblank sampled values can be parsed numerically, the field is classified as numeric.
3. Otherwise, the field is classified as categorical if it contains 50 or fewer distinct sampled values.
4. A field may also be classified as categorical if it contains 150 or fewer distinct sampled values and the ratio of distinct values to nonblank sampled values is 0.20 or less.
5. Remaining fields are classified as text.

These thresholds are practical interface heuristics rather than statistical or biological definitions of variable types.

Automatic classification may not represent the scientifically appropriate interpretation of every field, particularly when:

- Numeric identifiers are present.
- The dataset contains mixed measurement representations.
- Dataset rows are ordered non-randomly.
- Rare attribute representations occur outside the classification sample.
- Numeric variables contain coded categories.

Researchers should review and modify suggested field types as appropriate.

The selected latitude and longitude columns are excluded from additional interactive trait definitions.

## 8. Numeric interpretation

Trait MMAP uses a conservative numeric parser intended to interpret a single unambiguous numeric representation.

Numeric interpretation is used for:

- Automatic numeric trait classification.
- Exact-value filtering.
- Minimum and maximum filtering.
- Numeric point-size visualization.

### Accepted numeric representations

The numeric parser supports:

- Integers.
- Signed numbers.
- Decimal values.
- Scientific notation.
- Conventional comma-separated thousands groups.
- Recognized measurement-unit suffixes.
- Surrounding whitespace.

| Source value | Parsed numeric value |
|---|---:|
| `25` | 25 |
| `25.0` | 25 |
| `+25.5` | 25.5 |
| `-2.5` | -2.5 |
| `.75` | 0.75 |
| `2.5e1` | 25 |
| `1,250` | 1250 |
| `25 g` | 25 |
| `100 mm` | 100 |
| `0.5 kg` | 0.5 |

A source field containing a comma must be appropriately quoted within the CSV file. Parsed numeric values must be finite.

### Recognized unit suffixes

The following unit suffixes are recognized in v1.0.0.

| Measurement category | Recognized suffixes |
|---|---|
| Distance and length | `mm`, `cm`, `m`, `km`, `in`, `ft` |
| Mass | `mg`, `g`, `kg`, `µg`, `μg`, `ug`, `lb`, `lbs`, `oz` |
| Percentage | `%` |
| Temperature | `°C`, `°F` |

Supported unit suffixes are recognized without case sensitivity. Recognition of a suffix permits extraction of the numeric component. It does not establish scientific equivalence between units.

### No automatic unit conversion

Trait MMAP does not convert numeric values between measurement units.

For example:

| Source value | Parsed numeric value |
|---|---:|
| `1 kg` | 1 |
| `1000 g` | 1000 |
| `10 cm` | 10 |
| `100 mm` | 100 |
| `25%` | 25 |

Although some of these measurements are physically equivalent, their parsed numeric values are different. Researchers must standardize units before applying numeric filters or interpreting numeric visualizations.

### Rejected numeric representations

Trait MMAP does not automatically reduce ambiguous or compound measurements to single numeric values.

| Source value | Reason for rejection |
|---|---|
| `20-30` | Measurement range |
| `<25` | Qualified measurement |
| `>25` | Qualified measurement |
| `approximately 25` | Unsupported qualifier |
| `25 ± 2` | Measurement with uncertainty |
| `25; 27` | Multiple measurements |
| `25 g; 27 g` | Multiple measurements |
| `25, 25` | Multiple or nonstandard comma-separated values |
| `25/27` | Multiple or compound values |
| `2,5` | Unsupported decimal-comma notation |
| `unknown` | Non-numeric value |
| `NaN` | Not a finite numeric value |
| `Infinity` | Not a finite numeric value |

A syntactically valid thousands-separated representation such as `1,250` is interpreted as 1250. The parser cannot determine whether a syntactically valid numeric representation has an alternative biological meaning within a particular source database. Researchers should inspect source conventions when commas or other punctuation could represent multiple measurements rather than numeric formatting.

### Rationale for conservative numeric parsing

Biological specimen databases may contain multiple measurements associated with a single specimen or occurrence record.

These measurements may differ because of:

- Repeated collection or preparation measurements.
- Differences in measurement protocols.
- Measurement timing.
- Differences between observers.
- Subsequent specimen processing.
- Uncertainty concerning measurement provenance.

Automatically selecting the first value, averaging multiple measurements, or choosing the largest measurement would introduce assumptions that may not be justified by the source data. Trait MMAP therefore requires a single supported numeric representation. Repeated measurements written as multiple values are not automatically collapsed, even when the reported measurements are identical. Original source representations remain available for inspection and export. Researchers may independently resolve ambiguous measurements using scientifically justified and documented data preparation procedures.

### Numeric filtering semantics

Numeric filters support exact-value, minimum, and maximum criteria. Minimum and maximum boundaries are inclusive. Exact-value filtering compares the parsed numeric value directly with the specified numeric criterion. No measurement tolerance is applied automatically. When multiple criteria are provided for the same numeric field, all criteria must be satisfied unless the record is admitted through the missing-value inclusion option.

Missing and unparseable numeric values:

- Are excluded by an active numeric filter by default.
- May be included through the corresponding missing-value checkbox.
- Are not excluded merely because a numeric trait has been selected.

If a numeric field contains no parseable values, a raw-value text search is provided instead.

## 9. Categorical interpretation

Categorical attributes are treated as discrete source values.
Examples include:

- Scientific name.
- Taxonomic family.
- Sex.
- Life stage.
- Country.
- State or province.
- Parasite family.

Surrounding whitespace is removed when generating categorical options and comparing values. Capitalization and other differences within values are retained.

For example:

| Source value | Categorical interpretation |
|---|---|
| `F` | F |
| `Female` | Female |
| `female` | female |
| ` Female ` | Female |

Original source values remain unchanged for export.

Trait MMAP does not automatically:

- Reconcile taxonomic synonyms.
- Correct spelling.
- Harmonize categorical terminology.
- Split compound categorical values.
- Interpret coded categories.

### Categorical filtering semantics

Multiple selected values within the same categorical filter are combined using OR logic.
Different active filters are combined using AND logic. A categorical filter becomes restrictive when some, but not all, available values are selected. Selecting all available values or clearing all selections is treated as an unrestricted categorical filter. Blank and whitespace-only values are not displayed as selectable categorical options. When a categorical filter is restrictive, blank values do not satisfy the filter. Categorical menu counts are derived from the loaded source records rather than recalculated for every combination of active filters.

## 10. Text interpretation

Text traits allow field-specific substring searching.

Text filtering:

- Removes surrounding whitespace for comparison.
- Is case-insensitive.
- Uses substring matching.
- Does not perform fuzzy matching or semantic interpretation.
- Does not automatically resolve taxonomic or linguistic synonyms.

For example, searching for `Hymenolepis` may identify a source attribute containing `Hymenolepis ackerti`. Searching for `female` may also match a longer string containing that sequence of characters.
Researchers should determine whether substring matching produces an appropriate scientific subset.

## 11. Temporal interpretation

Trait MMAP supports year-based temporal filtering through an optional Date / year field.

The year parser uses the following sequence:

1. Interpret a standalone four-digit year between 1700 and 2199.
2. Search for the first standalone four-digit year within that range in a longer source string.
3. If no such year is identified, attempt interpretation using the browser's JavaScript date parser.
4. Accept the resulting year only if it falls between 1700 and 2199.

If no permitted year can be extracted, the record's year is treated as unknown.

### Example temporal representations

| Source value | Interpreted year |
|---|---:|
| `1995` | 1995 |
| `2005-06-12` | 2005 |
| `12 June 2005` | 2005 |
| `06/12/2005` | 2005 |
| `Collected in 1987` | 1987 |
| `1985-1990` | 1985 |
| Empty value | Unknown |
| `unknown` | Unknown |

Trait MMAP does not interpret date ranges as temporal intervals. When multiple supported years occur within a source string, the first matching year is used. Successful year extraction does not establish that the complete source date is valid or scientifically unambiguous. Browser-dependent date parsing may interpret certain nonstandard date representations differently. Researchers are encouraged to provide a standardized, explicit collection-year column when temporal reproducibility is important. Dates outside the supported year range require separate scientific consideration rather than automatic correction.

### Unknown years
Records lacking an interpretable year can remain mappable if their geographic coordinates are valid. Unknown years are included by default when collection-year controls are available. Users may explicitly exclude unknown years. Collection-year filtering is unavailable when no mappable records contain interpretable years.

## 12. Missing-value conventions
Empty CSV fields are preserved as empty attribute values. Trait MMAP does not apply a universal list of textual missing-value codes across all attributes.
For example, `NA`, `NULL`, `unknown`, and `-9999` are not automatically interpreted as equivalent missing-data markers. Their behavior depends on the selected field type and interpretation rules.

| Attribute type | Treatment of missing or unparseable values |
|---|---|
| Coordinates | Excluded from mapping |
| Numeric traits | Excluded by active numeric filters unless explicitly included |
| Categorical traits | Blank values are excluded by restrictive categorical filters |
| Text traits | Blank values do not satisfy nonempty text searches |
| Collection year | Treated as unknown when no interpretable year is identified |

A numeric-looking missing-value code may be interpreted as an actual numeric value.
For example, `-9999` is a valid numeric representation.

Researchers should identify and appropriately standardize missing-value conventions before applying quantitative filters. Trait MMAP does not automatically impute missing biological information.

## 13. Record identity and dataset structure

Trait MMAP treats source data records as individual units of exploration and selection. A specimen identifier may be mapped to improve record inspection, but unique specimen identifiers are not required for mapping. Multiple records containing the same identifier or geographic coordinates are not automatically deduplicated. Consequently, record counts should not automatically be interpreted as counts of unique biological individuals.

### Host and parasite datasets

Trait MMAP can explore datasets containing mammal attributes, parasite attributes, or previously associated host and parasite information.

For example, a host-centered dataset may contain columns describing:

- Host identity.
- Host morphology.
- Parasite record count.
- Parasite taxon richness.
- Associated parasite names.
- Associated parasite families.

The bundled example demonstrates this type of structure using pre-associated host and parasite information. The application does not independently perform relational joins between separately uploaded host and parasite datasets. Researchers should establish and validate such associations before uploading a combined dataset.

## 14. Exported data structure

Trait MMAP supports CSV and GeoJSON exports. Both formats preserve source attributes associated with the exported records. Records are exported in their original relative dataset order. Export eligibility depends on valid geographic coordinates, active attribute filters, and the chosen export scope.

### CSV export

CSV exports contain:

- Validated column headers.
- Original source column order.
- Parsed source attribute values.
- Records qualifying for the selected export scope.

Trait MMAP does not append generated helper columns to CSV exports.

CSV files are serialized using:

- UTF-8 encoding with a byte order mark.
- Quoted fields.
- CRLF record line endings.

These serialization choices may differ from the original uploaded CSV file.

### GeoJSON export

GeoJSON exports contain a FeatureCollection consisting of individual point features. Validated longitude and latitude values are written in longitude-latitude order within each feature's geometry.
Original parsed source attributes are stored within the feature's properties. Trait MMAP-specific export metadata is stored within a separate `trait_mmap` member at the FeatureCollection level.

The following example illustrates the export structure.

```json
{
  "type": "FeatureCollection",
  "trait_mmap": {
    "source_file": "example.csv",
    "original_rows": 4,
    "mappable_rows": 4,
    "exported_records": 1,
    "filters": [
      "weight_g ≥ 20",
      "weight_g ≤ 30"
    ]
  },
  "features": [
    {
      "type": "Feature",
      "geometry": {
        "type": "Point",
        "coordinates": [-96.6, 39.1]
      },
      "properties": {
        "record_id": "0001",
        "scientific_name": "Peromyscus leucopus",
        "weight_g": "24.5",
        "latitude": "39.10",
        "longitude": "-96.60"
      }
    }
  ]
}
```

The example is illustrative and shows a simplified source schema. Original coordinate attributes remain available in feature properties, while interpreted coordinates are stored separately as numeric geometry values.
The FeatureCollection-level metadata describes the source file, dataset counts, and active filters. It does not constitute a complete record of all field mappings, software settings, or spatial selection geometry.
Some downstream GIS applications may not preserve additional FeatureCollection-level metadata during import or conversion. Users should retain the original exported file and independently document their research workflow.

## 15. Spreadsheet interpretation and export safety
Trait MMAP preserves scientific attribute values rather than automatically modifying values that spreadsheet applications might interpret as formulas. Automatic spreadsheet formula neutralization is intentionally disabled. Spreadsheet software may interpret formula-like values as executable expressions or automatically convert scientific attributes.

Potentially affected values include:

- Formula-like text.
- Specimen identifiers.
- Identifiers containing leading zeros.
- Collection dates.
- Scientific notation.
- Numeric-looking categorical codes.

CSV quotation alone does not guarantee protection against spreadsheet formula interpretation. Users should exercise caution when opening datasets from untrusted sources and use software or import settings that appropriately preserve source values as data. Trait MMAP does not guarantee that exported CSV files are safe for direct opening in spreadsheet applications. Users remain responsible for the subsequent handling and interpretation of exported datasets.

## 16. Recommended data preparation practices

Before uploading a dataset, users should:

1. Retain an unchanged copy of the authoritative source dataset.
2. Confirm the dataset uses a valid comma-separated CSV structure.
3. Verify that column names are unique and descriptive.
4. Confirm that geographic coordinates are correctly assigned and expressed in decimal degrees.
5. Evaluate coordinate accuracy and georeferencing uncertainty.
6. Identify missing-value conventions.
7. Standardize measurement units when quantitative comparison is intended.
8. Resolve ambiguous measurements using documented scientific criteria when appropriate.
9. Review taxonomic terminology and categorical inconsistencies.
10. Evaluate whether multiple records represent the same biological specimen.
11. Establish and validate host–parasite associations before combining datasets.
12. Confirm that the dataset is appropriate for the intended research question.

Data transformations conducted before or after using Trait MMAP should be documented as part of the research workflow.

## 17. Supporting documentation

- [Project overview](../README.md)
- [User guide](USER_GUIDE.md)
- [Validation and performance](VALIDATION.md)
- [Release audit](RELEASE_AUDIT.md)

Trait MMAP is intended to support transparent scientific data exploration and subsetting while minimizing undocumented changes to original research attributes.
