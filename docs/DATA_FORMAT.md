# Preparing data for Trait MMAP

Trait MMAP accepts CSV files with one header row and one record per subsequent row.
## CSV structure and validation
Trait MMAP requires a structurally valid, comma-seperated CSV file containing one header record and atleast one data record.
**Accepted data:**
* Unique, non-empte column headers.
* An equal number of fields in every data record.
* Empty field values representing missing information.
* Quoted fields containing commas, quotation marks, or line breaks.
* UTF-8 text and Unicode characters.
* Numeric-looking identifiers, including identifiers with leading zeros
* Empty lines between records
**Rejected data:**
* Duplicate column headers.
* Blank colum headers
* Records containing more or fewer fields than the header.
* Malformed CSV quatation syntax recorded by the parser.
* Empty files and files without records.
Leading and trailing whitespace in column headers is removed before validation. Headers that become identical after whitespace removal are considered duplicates.
Trait MMAP rejects structurally invalid CSV files rather than silently reparing, truncating, or discarding malformed records. Users should correct the authoritative source file and retry import.
Missing biological values and invlaid geographic coordinates are distinct from strucutral CSV errors. These values may remain in an otherwise valid dataset, subject to the application's mapping and filtering rules.
CSV exports preserve validated sopurce column names, column order, and parsed field values. CSV quoting and line endings may be different from the original file. 
## Required for mapping
- latitude in decimal degrees (-90 to 90);
- longitude in decimal degrees (-180 to 180).

Rows without valid coordinates may remain in the source CSV but cannot be mapped.

## Useful fields
Scientific name, family, genus, species, country, state/province, county, locality, collection date/year, stable specimen identifier or GUID, sex, life stage, measurements, parasite identity, and parasite counts or richness.

## Trait types
**Categorical:** discrete source values such as genus, sex, state, life stage, or parasite family. Values remain distinct; for example `F`, `Female`, and `female` can all be selected together without altering the original data.

**Numeric:** measurements or counts. Numeric filters can use exact, minimum, and maximum criteria.

**Text:** free-form values such as remarks or locality descriptions.

Trait MMAP preserves source values for export.

## Export integrity and spreadsheet interpretation
CSV exports preserve validated source column names,
column order, and parsed attribute values. Trait MMAP does not automatically escape or modify values that spreadsheet applications might interpret as formulas. This is an intentional design decision to preserve scientific data integrity. Exported CSV files should be treated as data rather than trusted executable spreadsheet content. Spreadsheet applications may independently modify the interpretation of identifiers, dates, numeric values, and formula-like text. Such behavior occurs outside Trait MMAP.
Users are responsible for selecting appropriate import settings and evaluating the trustworthiness of their source datasets.
