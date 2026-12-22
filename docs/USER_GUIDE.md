
# Trait MMAP User Guide
This guide describes the principal research workflow and interactive functionality available in Trait MMAP v1.0.0. Trait MMAP is designed to support the spatial exploration, filtering, selection, and export of georeferenced biological datasets without requiring programming or specialized GIS software.

## Contents
1. [Getting started](#1-getting-started)
2. [Loading a dataset](#2-loading-a-dataset)
3. [Configuring core fields](#3-configuring-core-fields)
4. [Choosing biological traits](#4-choosing-biological-traits)
5. [Building the interactive map](#5-building-the-interactive-map)
6. [Filtering records](#6-filtering-records)
7. [Visualizing and navigating the map](#7-visualizing-and-navigating-the-map)
8. [Inspecting individual records](#8-inspecting-individual-records)
9. [Spatial selection](#9-spatial-selection)
10. [Exporting records](#10-exporting-records)
11. [Managing datasets](#11-managing-datasets)
12. [Example research workflow](#12-example-research-workflow)
13. [Troubleshooting](#13-troubleshooting)
14. [Scientific interpretation](#14-scientific-interpretation)
15. [Reproducibility and responsible data use](#15-reproducibility-and-responsible-data-use)

## 1. Getting started
Open the [Trait MMAP application](https://scspeck.github.io/TRAIT_MMAP/) in a web browser. Trait MMAP does not require software installation, account registration, or programming experience. Internet connectivity is required to initialize the application and access externally hosted geographic services. A desktop or laptop computer with a modern web browser is recommended, especially when exploring large datasets or using spatial drawing tools. Uploaded research datasets are processed within the browser. However, external geographic services may receive requests associated with the geographic extent being explored.

Review the **Data privacy and internet requirements** notice before loading sensitive or restricted biological data.
Additional information is available in the [project README](../README.md#data-and-privacy).

## 2. Loading a dataset

### Upload your own dataset
Trait MMAP accepts comma-separated CSV files containing geographic coordinates and associated biological attributes.
The dataset has to contain:
- One header row containing unique, nonempty column names.
- At least one data record.
- A consistent number of fields in every record.
- Separate columns containing latitude and longitude values.
- 
To load a dataset:
1. Locate the file upload control under **Load a dataset**.
2. Select the desired CSV file.
3. Wait for Trait MMAP to read and validate the dataset.
4. Review the reported number of loaded records.
5. Proceed to field configuration.
Trait MMAP rejects structurally malformed CSV files instead of silently modifying or discarding malformed records. Missing biological attributes and invalid coordinates do not necessarily prevent an otherwise structurally valid dataset from being loaded into Trait MMAP.
See [Preparing data](DATA_FORMAT.md) for detailed formatting requirements.

### Load the bundled example dataset
Users can explore Trait MMAP without preparing their own dataset. Select **Load example dataset** to load the bundled MSB mammal dataset, which includes summarized information about documented parasite associations. The example contains 17,189 mammal catalog records and demonstrates the exploration of morphology, taxonomy, geographic distributions, and associated parasite information. The dataset is intended for software demonstration and should not be interpreted as a complete or representative inventory of mammal and parasite diversity. See the [Example dataset documentation](../data/README.md) for data provenance, preparation methods, licensing, and scientific limitations.

## 3. Configuring core fields

After loading a dataset, Trait MMAP displays the field configuration interface. The application attempts to identify commonly used column names automatically. However, Users should verify all suggested mappings before building the interactive map.

### Required fields

| Field | Description |
|---|---|
| Latitude | Geographic latitude in signed decimal degrees |
| Longitude | Geographic longitude in signed decimal degrees |

Latitude must fall between -90 and 90 degrees.
Longitude must fall between -180 and 180 degrees.
Trait MMAP does not convert projected coordinates, degrees-minutes-seconds notation, or other coordinate representations into decimal degrees. Researchers must prepare appropriate geographic coordinates before loading their datasets.

### Optional fields

| Field | Description |
|---|---|
| Record ID | Specimen identifier, GUID, catalog number, or other record identifier |
| Scientific name | Taxonomic identification associated with the record |
| Date / year | Collection or observation date, or a collection-year field |
| Country | Country associated with the record |
| State / province | First-level administrative geographic unit |
| Locality | More detailed geographic locality information |

Optional fields improve the usefulness of record inspection, categorical filtering, and temporal exploration. Assign each field to the appropriate source column using the available dropdown menus. Fields that are absent from the dataset may remain unmapped.

## 4. Choosing biological traits

Trait MMAP allows researchers to define which additional source attributes should be available as interactive traits. Under **Choose trait fields**, review the available dataset columns.
Each column has:
- A checkbox determining whether it is included as an interactive trait.
- A dropdown menu specifying the trait type.
Use **Select suggested traits** to apply the application's suggested trait choices.
Use **Clear trait choices** to remove the current trait selections and configure them manually.
### Trait types
| Trait type | Appropriate attributes | Filtering behavior |
|---|---|---|
| Categorical | Species, genus, family, sex, life stage, parasite family | Select one or more discrete values |
| Numeric | Body mass, morphological measurements, parasite counts | Exact-value and range-based filtering |
| Text | Remarks, descriptions, locality text, combined attribute lists | Field-specific contains search |

Trait MMAP suggests field types using the contents of dataset columns. These suggestions are heuristic and do not necessarily identify the scientifically appropriate interpretation of every attribute. Researchers should consider the meaning of each variable before accepting its assigned type.

For example:
- A numeric-looking specimen identifier may be more appropriately treated as text.
- Body mass is generally appropriate as a numeric trait when values are directly comparable across the dataset.
- Sex is generally appropriate as a categorical trait.
- Free-form reproductive descriptions may be more useful as text.
- A field containing several parasite names may be more appropriately explored using text searching.

Selecting or changing a trait type does not rewrite the original source attributes.

## 5. Building the interactive map
Once the required coordinate fields and desired traits have been configured, select **Build interactive map**. Trait MMAP evaluates the geographic coordinates and constructs the interactive exploration interface. Records with invalid, missing, or out-of-range coordinates are excluded from the mappable dataset.

### Dataset summary
The exploration interface displays four principal record counts.

| Count | Meaning |
|---|---|
| Input rows | Total records in the loaded dataset |
| Mappable records | Records containing valid geographic coordinates |
| Visible records | Mappable records satisfying all current filters |
| Selected & filtered | Spatially selected records satisfying all current filters |

Visible records include all qualifying records, regardless of whether they are currently rendered within the map viewport. For example, a dataset may contain 10,000 visible records even when only 500 are located in the geographic area currently displayed on the map. These counts represent data records, which may not necessarily correspond to unique biological individuals or specimens.

### Exploration sidebar
The exploration sidebar organizes controls into the following sections:

- Active filters.
- Core filters.
- Collection year.
- Trait filters.
- Map visualization.
- Spatial selection.
- Dataset settings.
- Export information and CSV safety.
- Export records.

Most control sections can be expanded or collapsed independently. On sufficiently large desktop screens, the dataset summary and export controls remain accessible while the central exploration controls scroll independently. On smaller screens, the sidebar retains conventional scrolling behavior.

### Coordinate validation

Expand **Dataset settings** to review the coordinate validation summary. This information reports how many records contain valid coordinates and how many were excluded from mapping. Excluded records remain unchanged in the original source dataset but are not included in map-based exports.

## 6. Filtering records
Trait MMAP allows multiple filters to be applied simultaneously. Filter changes update the qualifying dataset and its geographic visualization. The **Active filters** summary provides an overview of the criteria currently applied.

### Core filters
Expand **Core filters** to access mapped taxonomic and geographic fields. 
Depending on the selected field mappings and available attribute values, these may include:

- Scientific name.
- Country.
- State or province.
- Locality.

Core filters use categorical exact-value matching. Additional taxonomic fields, such as family or genus, can be configured separately as categorical traits.

### Categorical trait filters

Categorical filters allow researchers to select one or more discrete values from a source attribute.

To apply a categorical filter:

1. Expand the relevant control section.
2. Open the categorical value menu.
3. Scroll through the available values or use **Search values**.
4. Check the values you wish to include.
5. Review the updated record counts.

#### Searching available values

The search box within a categorical menu is a navigation aid. As a user enters search text, Trait MMAP locates a matching value, scrolls to it, and briefly highlights the corresponding entry. Typing a search term does not directly filter records, automatically check matching values, or remove other entries from the value list. Users must check the desired values to apply the categorical filter. The counts displayed beside categorical values describe their frequency in the loaded dataset. They are not dynamically recalculated for every combination of active filters.

#### Combining categorical values

Multiple checked values within the same categorical filter are combined using OR logic. For example, selecting both Kansas and Nebraska includes records associated with either state.

Different active filters are combined using AND logic.

For example:

- State is Kansas OR Nebraska.
- Scientific name is Peromyscus leucopus.
- Collection year is between 2000 and 2020.

A record must satisfy all three active filtering criteria to remain in the filtered dataset.

#### Select all and Clear
Selecting **Select all** checks all available categorical values. Selecting **Clear** removes the checks from all values within that categorical filter. Both all-values-selected and no-values-selected states are interpreted as an unrestricted categorical filter. Consequently, these states do not exclude records with missing values in that field. When only a subset of available categorical values is checked, records with missing values in that field are excluded. Blank categorical values are not presented as independent selectable categories.

#### Categorical consistency

Categorical filtering does not automatically reconcile alternative terminology or taxonomic inconsistencies.
For example, the following values may occur as distinct categories:

- F
- Female
- female

Users may select multiple representations together rather than modifying their source values. Matching uses case-sensitive source values after removal of surrounding whitespace.

### Numeric trait filters

Numeric filtering is intended for attributes that can be interpreted as individual quantitative values.

Examples include:

- Body mass.
- Total length.
- Tail length.
- Hind foot length.
- Ear length.
- Parasite counts.

Numeric filters provide three available criteria:

| Control | Purpose |
|---|---|
| Exact value | Includes records with a specified numeric value |
| Minimum | Includes values greater than or equal to the specified minimum |
| Maximum | Includes values less than or equal to the specified maximum |

Minimum and maximum criteria are inclusive. Researchers may apply either boundary independently or combine both to define a range. If exact-value, minimum, and maximum criteria are entered simultaneously, a record must satisfy all entered criteria unless it is admitted through the missing-value inclusion option.

#### Numeric parsing
Trait MMAP requires a single interpretable numeric value for quantitative filtering.

For example:

| Source value | Numeric interpretation |
|---|---|
| 25 | 25 |
| 25.5 | 25.5 |
| 25 g | 25 |
| 2.5e1 | 25 |
| 1,250 | 1250 |
| 20-30 | Unparseable as a single value |
| 25; 27 | Unparseable as a single value |
| <25 | Unparseable as a single value |
| 25, 25 | Unparseable as a single value |

Recognized unit suffixes may be accepted during parsing, but Trait MMAP does not convert values between units. For example, 1 kg and 1000 g are interpreted numerically as 1 and 1000, respectively. Users must ensure that numeric attributes use comparable measurement units before interpreting quantitative filters or visualizations.

#### Missing and unparseable numeric values

A numeric filter may provide the following checkbox:

**Include records with missing numeric values when this filter is active**
When a numeric filter is active:
- With the checkbox unchecked, missing or unparseable numeric values are excluded.
- With the checkbox checked, missing or unparseable numeric values are permitted to pass that numeric filter.

Other active filters continue to apply. When no exact-value, minimum, or maximum criterion is entered, the numeric filter is inactive and does not exclude records based on that attribute. The missing-value inclusion checkbox does not independently activate a numeric filter.

#### Numeric fields without parseable values

If a field classified as numeric contains no interpretable numeric values, Trait MMAP provides a raw-value text search instead of a conventional numeric filter. The application displays a warning identifying this condition. Researchers may return to field configuration and change the trait type when appropriate.

### Text trait filters

Text filters search for character sequences within a specific selected attribute.
To use a text filter:

1. Locate a trait configured as text.
2. Enter the desired search term in the **Contains** field.
3. Review the updated record counts and map.

Text searching is case-insensitive and uses substring matching. For example, searching for `Hymenolepis` may identify records containing parasite names associated with that genus.
Text filters do not interpret biological taxonomy, distinguish individual words automatically, or resolve synonyms. Users should consider whether a substring search accurately identifies the information relevant to their question.

### Collection-year filtering

When a date or year field has been mapped and at least one mappable record contains an interpretable year, Trait MMAP provides collection-year filtering controls.
Expand **Collection year** to access:

- Minimum year.
- Maximum year.
- Include records with unknown year.

The year range initially corresponds to the observed interpretable years among mappable records. Users may narrow this range to explore records associated with a particular time period. Year boundaries are inclusive.
Records with unknown or unparseable years are included by default. Uncheck **Include records with unknown year** to exclude those records, even when the full observed year range is selected. If the dataset contains no interpretable years among mappable records, collection-year filtering controls are unavailable. Trait MMAP extracts years from supported date representations. Researchers should preferably provide an explicit collection-year column when consistent temporal interpretation is important.

### Clearing filters

Select **Clear filters** under the active filter controls to remove all active categorical, numeric, text, and temporal restrictions. The reset-filter control on the map provides the same functionality.

Clearing filters does not:
- Remove the loaded dataset.
- Change field mappings.
- Clear stored spatial selections.
- Remove the drawn selection geometry.
- Reset visualization settings.

Previously selected records that were excluded by active filters may become visible again after clearing the filters.

## 7. Visualizing and navigating the map
Trait MMAP provides geographic visualization tools for exploring the distribution and attributes of records.

### Map navigation
Use the map controls or conventional mouse interactions to pan and zoom. The geographic search control allows researchers to locate places by name. Geographic searching changes the map extent rather than imposing a biological or geographic attribute filter. Select **Zoom to filtered records** under the map visualization controls to adjust the map extent to the complete filtered dataset.

### Basemaps

The map layer control provides the following basemap options:

- Street.
- Topographic.
- Satellite.

Basemaps provide geographic context without modifying specimen attributes, active filters, or export eligibility. Availability depends on external geographic service providers.

### Color by

Expand **Map visualization** and select an attribute under **Color by**. Available attributes correspond to selected categorical traits. Point colors distinguish categorical values and can help researchers explore their geographic distributions. Coloring points does not itself filter records.

### Size by

Select an available numeric trait under **Size by** to vary marker sizes according to parsed numeric values. For example, point sizes may be used to explore geographic variation in body mass or parasite counts. Marker size provides a relative visual representation of quantitative values rather than an independent statistical analysis. Records with missing or unparseable values are not automatically removed from the map by selecting a size attribute.

### Marker clustering
Enable **Cluster records** to group nearby markers at a given map scale. Clustering is useful when exploring large datasets or geographic areas containing many overlapping records.
Zooming into an area may reveal individual records. Clustering changes the representation of records without modifying the filtered dataset.

### Record-density heatmap

Enable **Record density heatmap** to visualize the spatial concentration of qualifying records. Heatmap intensity reflects the concentration of mapped records rather than necessarily representing the abundance, population density, or ecological suitability of organisms. Differences in heatmap intensity may reflect differences in collection activity, sampling effort, digitization, or other aspects of data availability.

### Terrestrial ecoregions
The map layer control provides an optional **Global terrestrial ecoregions** overlay. Enable this layer to explore biological records in relation to broad geographic ecological regions. The overlay retrieves geographic reference information associated with the current map extent. It does not automatically assign ecoregion attributes to biological records, and ecoregion classifications are not automatically appended to exported datasets. Availability depends on the external reference service.

## 8. Inspecting individual records

Left-click an individual record marker to open its information popup.

The popup may include:
- Record identifier.
- Scientific name.
- Collection year.
- Geographic locality.
- Latitude and longitude.
- Selected biological traits.
- Additional nonempty source attributes.

Expand **All uploaded fields** within the popup to inspect additional source information. Record inspection does not modify the underlying data. When markers are clustered or overlap, zooming further into the map may be necessary to access individual records.

## 9. Spatial selection

Trait MMAP supports spatial selection independently of attribute filtering. Researchers may use individual record selection, rectangles, or polygons to identify geographically relevant subsets.

### Individual selection
Right-click an individual record marker to add it to the spatial selection. Right-click a selected marker again to remove it from the selection. Selected markers are distinguished visually by a darker marker outline.

### Rectangle selection
To select records within a rectangular geographic region:

1. Activate the rectangle drawing tool on the map.
2. Draw a rectangle encompassing the desired geographic area.
3. Review the selected-and-filtered record count.

### Polygon selection
To select records within an irregular geographic region:

1. Activate the polygon drawing tool on the map.
2. Place vertices around the desired geographic area.
3. Complete the polygon.
4. Review the selected-and-filtered record count.

A newly drawn rectangle or polygon replaces the previous drawn geometry and stored spatial selection.

### Relationship between selection and filtering

Spatial selection and attribute filtering are distinct operations. Drawing a geographic region establishes a stored selection of mappable records within that region. Only selected records that also satisfy the current filters contribute to the active selected-and-filtered count.

The displayed count therefore represents the intersection of:

- The stored spatial selection.
- The current filtered dataset.

For example, a user may spatially select 100 records and then apply a filter that retains only 40 of those records. Trait MMAP reports 40 selected-and-filtered records and identifies that additional selected records are excluded by current filters. The remaining 60 records may become eligible again if the relevant filters are cleared or modified. Selected-and-filtered exports contain only the records satisfying both spatial selection and current filtering criteria.

### Clearing selections and drawn geometry

Expand **Spatial selection** to access the following controls.

| Control | Behavior |
|---|---|
| Clear selection | Removes stored record selections |
| Clear drawn area | Removes the displayed rectangle or polygon |

These controls operate independently. Clearing the drawn area does not remove stored record selections. Clearing the selection does not remove the displayed drawing. To completely reset both aspects of spatial selection, use both controls.

## 10. Exporting records

Trait MMAP provides a consolidated export interface under **Export records**. Users independently choose which records to export and the desired file format.

### Choose the record scope

| Scope | Included records |
|---|---|
| All filtered records | All mappable records satisfying the current filters |
| Selected & filtered records | Records belonging to both the stored spatial selection and the current filtered dataset |

If no filters are active, the all-filtered scope includes the complete mappable dataset. Changing the map viewport does not limit the geographic extent of an export. To restrict an export geographically, use an appropriate geographic attribute filter or a spatial selection.

### Choose a file format

| Format | Recommended applications |
|---|---|
| CSV | Statistical software, tabular analysis, data preparation |
| GeoJSON | Geographic information systems, spatial analysis, web mapping |

After selecting the scope and format, select **Download records**. A selected-and-filtered export requires at least one selected record to satisfy the current filters. The export functions apply pending filter changes before constructing the exported dataset.

### CSV exports

CSV exports preserve:

- Validated source column names.
- Source column order.
- Parsed source attribute values.
- Original relative record order within the exported subset.

Trait MMAP does not automatically insert generated helper columns into CSV exports. CSV serialization may differ from the source file in quotation, line endings, and encoding markers.

### GeoJSON exports

GeoJSON exports use a FeatureCollection structure containing point features.

Each feature contains:

- Point geometry constructed from validated longitude and latitude coordinates.
- Properties containing the original parsed source attributes.

Application-generated export metadata is stored separately at the FeatureCollection level. This metadata includes information concerning the source filename, dataset record counts, exported record count, and active filtering criteria.

### CSV integrity and spreadsheet safety

Trait MMAP intentionally preserves parsed source values rather than automatically neutralizing values that spreadsheet applications might interpret as formulas. Spreadsheet applications may interpret values beginning with characters such as `=`, `+`, `-`, or `@` as formulas or expressions. CSV quotation alone does not guarantee protection against spreadsheet formula interpretation. Spreadsheet software may also alter identifiers, dates, leading zeros, and numeric values during import. Users should exercise caution when opening datasets from untrusted sources. For reproducible scientific workflows, consider importing CSV files using software and data types that preserve the intended interpretation of source attributes. Trait MMAP does not guarantee that exported CSV files are safe for direct opening in spreadsheet applications. Review the in-application **Export information and CSV safety** notice before downloading or using unfamiliar datasets.

## 11. Managing datasets

Expand **Dataset settings** to access dataset management controls and diagnostic information.

### Change field mappings or traits

Select **Change field mappings / traits** to return to the dataset configuration interface.

Researchers can:

- Correct field assignments.
- Change trait classifications.
- Add additional traits.
- Remove traits that are not relevant to the current workflow.

Select **Build interactive map** to apply the revised configuration. Rebuilding the map resets active filters, stored spatial selections, and drawn geometry. Export any subset that should be retained before rebuilding the map.

### Load a different dataset

Select **Load a different dataset** to replace the current dataset. Confirm the replacement when prompted. Trait MMAP clears the previous dataset and its associated mappings, filters, selections, and dataset-specific map layers. The upload interface becomes available for loading a new dataset.

### Validation and performance information

Dataset settings also provide information concerning:

- Coordinate validation.
- The current filtered dataset.
- Filter and map-rendering performance.

These diagnostics can help researchers understand the behavior of large datasets. Performance measurements depend on the user's device, browser, dataset, and current visualization settings.

### Session persistence

Trait MMAP does not automatically save research sessions. Uploaded data, mappings, filters, and spatial selections are maintained in browser-session memory. Refreshing or closing the application removes the current session. Researchers should export and appropriately document their results before leaving the application.

## 12. Example research workflow

The following example illustrates how Trait MMAP might be used to identify mammal specimens for further scientific investigation.

### Research objective

Identify white-footed mouse records from Kansas with comparable body mass measurements that were collected between 2000 and 2020 within a geographic region of interest.

### Step 1: Prepare biological data

Obtain a CSV dataset containing relevant attributes such as:

- Specimen identifier.
- Scientific name.
- State or province.
- Collection year.
- Body mass.
- Latitude.
- Longitude.

Verify that measurements are expressed in comparable units before loading the dataset.

### Step 2: Configure Trait MMAP

Upload the CSV file.

Map latitude, longitude, specimen identifier, scientific name, state, and collection year.

Select body mass as a numeric trait.

Select any additional traits relevant to the research objective.

Build the interactive map.

### Step 3: Apply research criteria

Under **Core filters**, select:

- Scientific name: Peromyscus leucopus.
- State / province: Kansas, or the equivalent source category.

Under **Collection year**, enter:

- Minimum year: 2000.
- Maximum year: 2020.

Uncheck **Include records with unknown year**.

Under the body mass trait filter, enter scientifically justified numeric criteria appropriate to the research question.

Leave missing numeric values excluded if interpretable body mass measurements are required.

### Step 4: Explore the resulting records

Review the active filter summary and visible record count.

Use the available map visualization options to examine geographic distributions.

Inspect individual records when necessary to evaluate relevant source attributes.

### Step 5: Define a spatial subset

Use the rectangle or polygon drawing tool to identify the geographic region relevant to the research objective.

Review the selected-and-filtered count.

### Step 6: Export the research subset

Under **Export records**, select:

- Selected & filtered records.
- CSV or GeoJSON.

Select **Download records**.

The resulting file contains records satisfying both the specified filtering criteria and the geographic selection.

### Step 7: Document the workflow

Retain the original dataset and document:

- Data provenance.
- Trait MMAP version.
- Field mappings.
- Trait classifications.
- Applied filtering criteria.
- Geographic selection procedure.
- Export scope and format.
- Any subsequent data transformations.

This information supports interpretation and reproducibility of downstream research.

The example is illustrative. Appropriate filtering criteria depend on the specific research question, dataset, biological context, and data availability.

## 13. Troubleshooting

### The CSV file is rejected

Possible causes include:

- Duplicate column names.
- Blank column names.
- Inconsistent field counts.
- Malformed quotation syntax.
- An empty file.
- A file containing headers but no data records.
- A file using a delimiter other than a comma.

Review the import error message and correct the source dataset before attempting to upload it again.

Changing a file extension to .csv does not convert a differently formatted file into a valid CSV.

### Records were loaded but cannot be mapped

Verify that:

- Latitude and longitude are assigned to the correct fields.
- Coordinates use signed decimal degrees.
- Latitude values fall between -90 and 90.
- Longitude values fall between -180 and 180.
- Coordinate values do not contain unsupported notation.

Review the coordinate validation information under Dataset settings when the map has been successfully built.

### Fewer records are visible than expected

Compare the input, mappable, and visible record counts. Review the active filter summary. Consider whether missing categorical values, unknown collection years, or unparseable numeric measurements are being excluded. Use **Clear filters** to determine whether filtering restrictions account for the difference.

### An expected numeric filter is unavailable
Verify that the source field is selected as a trait and classified as numeric. Inspect the original source values for ranges, multiple measurements, unsupported unit notation, qualifiers, or other ambiguous representations. Fields without interpretable numeric values provide a raw-value text search instead.

### Collection-year controls are unavailable
Verify that the Date / year field is mapped correctly. At least one mappable record must contain an interpretable year for collection-year filtering to become available.

### Searching a categorical menu does not change the map
The categorical search box only navigates to matching values. Check the desired categorical values to apply the filter.

### A selected export contains fewer records than the stored selection
Some selected records may be excluded by current filters. Review the selected-and-filtered count and the notice identifying additional excluded selections. Adjust or clear the appropriate filters if scientifically justified.

### Clearing a drawn rectangle or polygon does not clear selected records

Drawn geometry and stored record selection are managed independently. Select **Clear selection** to remove the stored selections.

### The map appears slow

Performance depends on dataset size, browser, hardware, available memory, selected traits, and visualization settings.

Possible approaches include:

- Enable marker clustering.
- Zoom into a smaller geographic region.
- Apply relevant biological or geographic filters.
- Disable the record-density heatmap when it is not needed.
- Disable the terrestrial ecoregion overlay when it is not needed.
- Limit the number of interactive traits when configuring very large datasets.
- Use a desktop computer with sufficient available memory.

### A basemap or geographic overlay is unavailable

Verify your internet connection. Geographic reference services may experience interruptions or impose usage restrictions. The application may display service availability notices when failures are detected. After successful application initialization, core filtering, spatial selection, and export should remain available during interruptions to optional geographic services.

## 14. Scientific interpretation

Trait MMAP is an exploratory research and data-subsetting application rather than a statistical inference platform.

Researchers remain responsible for evaluating:

- Taxonomic accuracy.
- Geographic coordinate accuracy.
- Georeferencing uncertainty.
- Measurement comparability.
- Record duplication.
- Missing data.
- Sampling bias.
- Unequal spatial or temporal sampling effort.
- Dataset provenance.
- Suitability of the dataset for the research question.

Mapped records represent available biological data rather than necessarily representing the complete distribution or abundance of organisms. Patterns visible in an interactive map may provide useful research hypotheses but do not independently establish ecological relationships or causal mechanisms. Exported datasets may be used in appropriate statistical software and geographic information systems for further investigation.

## 15. Reproducibility and responsible data use

Researchers should retain their authoritative source datasets and document the steps used to construct exported subsets.

When using Trait MMAP in scientific research, retain information concerning:

- Source database, collection, or research dataset.
- Dataset retrieval or acquisition date.
- Applicable dataset licenses.
- Trait MMAP software version.
- Field mappings and selected trait types.
- Active filters and missing-value inclusion choices.
- Spatial selection criteria or geographic region.
- Export scope and format.
- Subsequent analytical methods and data transformations.

GeoJSON exports include application-generated metadata that can assist with documenting the export workflow. This metadata does not replace independent documentation of all research decisions or geographic selection procedures. Trait MMAP does not automatically reconcile inconsistent biological attributes or modify ambiguous measurements. Researchers are responsible for documenting any scientific decisions used to standardize, interpret, or exclude source data. Users should also consider applicable institutional policies, conservation restrictions, data-sharing agreements, and confidentiality requirements before exploring or distributing sensitive biological data. When publishing research that uses Trait MMAP, cite the software version used and the authoritative sources of the underlying biological data.

See the [project README](../README.md#citation) and [citation metadata](../CITATION.cff) for citation information.
