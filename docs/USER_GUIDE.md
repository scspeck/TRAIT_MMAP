# Trait MMAP user guide

## 1. Upload
Choose a CSV containing geographic coordinates and the biological variables you want to explore.

## 2. Configure fields
Assign latitude and longitude, then map useful identifiers, taxonomy, geography, dates, and other descriptive fields. Additional columns can be classified as numeric, categorical, or text traits.

## 3. Filter
Categorical filters support multiple simultaneous values. Open a categorical filter to scroll through its values or type in **Search values** to narrow the menu. The search box changes only the choices displayed in the menu; it does not itself filter map records. Check the values you want included.

Numeric traits support exact, minimum, and maximum criteria. Text traits support field-specific text searching.

## 4. Explore
Build the map and inspect the filtered distribution. Left-click a point to inspect its record. Right-click a point to select or deselect it.

## 5. Select
Use individual points, rectangles, or polygons to create spatial subsets from currently eligible records.

## 6. Export
Export filtered or selected records as CSV for tabular/statistical workflows or GeoJSON for spatial/GIS workflows.
### CSV integrity and spreadsheet safety
Trait MMAP preserves parsed source attribute values when exporting CSV files. Potential spreadsheet formulas are not automatically neutralized, because doing so could modify original scientific data.
Spreadsheet applications may interpret values beginning with characters such as `=`, `+`, `-`, or `@` as formulas or expressions.
CSV quotation alone does not guarantee protection against spreadsheet formula interpretation. Users should exercise caution when opening datasets from untrusted sources in spreadsheet applications. For reproducible scientific workflows, consider importing CSV files into R, Python, or other tools using explicit field types. When using spreadsheet software, review import settings to prevent unintended formula evaluation and automatic conversion of identifiers, dates, or other values.
Trait MMAP does not guarantee that exported CSV files are safe for direct opening in spreadsheet applications.
## Interpretation
Trait MMAP is an exploratory mapping and subsetting tool. It does not correct source-data errors, sampling bias, georeferencing uncertainty, or taxonomic inconsistencies, and mapped record density should not automatically be interpreted as biological abundance. CSV exports preserve validated source column names,
column order, and parsed attribute values. Trait MMAP does not automatically escape or modify values that spreadsheet applications might interpret as formulas. This is an intentional design decision to preserve scientific data integrity. Exported CSV files should be treated as data rather than trusted executable spreadsheet content. Spreadsheet applications may independently modify the interpretation of identifiers, dates, numeric values, and formula-like text. Such behavior occurs outside Trait MMAP.
Users are responsible for selecting appropriate import settings and evaluating the trustworthiness of their source datasets.
