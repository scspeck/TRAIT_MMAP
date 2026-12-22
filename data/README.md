# Trait MMAP Example Dataset

## Overview

The example dataset is derived from mammal specimen records maintained by the Museum of Southwestern Biology (MSB), University of New Mexico, and accessed through Arctos. It demonstrates the exploratory mapping, filtering, selection, and data export capabilities of Trait MMAP using natural history collection data.

## Data Source
- **Collection:** MSB:Mamm
- **Database:** [Arctos](https://arctos.database.museum/)
- **Download date:** December 21, 2026
- **Source CSV:**: `ArctosData284745A64ED34FD98FD2_8b6c3dcdcb814bca8ac7a7a5cbc815c5.csv`
- **Search filters:**
  - Collection: MSB:Mamm
  - Related Items Identifier References: parasite of

Associated parasite records reference collections including MSB:Para, NMU:Para, HWML:Para, USNPC:Para, and OWU:Para. Additional relationships reference institutional catalog numbers and NCBI GenBank sequence identifiers.

## Dataset Characteristics

| Characteristic | Value |
|---|---:|
| Mammal catalog records | 17,189 |
| Records with coordinates within valid numeric ranges | 15,657 |
| Distinct country labels | 16 |
| Collection year range | 1905–2025 |
| Host–parasite relationship entries | 28,130 |
| Distinct extracted parasite GUIDs | 28,101 |
| Original fields | 35 |
| Derived fields | 6 |

## Data Preparation

The original Arctos export was processed in R using the `jsonlite` package (Ooms, 2014). The `RELATED_RECORD_SUMMARY` field was parsed to extract relationships explicitly designated as `host of parasite`.

Six derived fields summarize the available parasite relationship information. All original specimen records and source fields were retained. Missing taxonomic information was not inferred, and original trait measurements and geographic coordinates were not corrected or modified.
The reproducible data preparation workflow is available in [`scripts/prepare_example_dataset.R`](../scripts/prepare_example_dataset.R).

## Derived Fields

| Field | Description |
|---|---|
| `PARASITE_LINK_COUNT` | Number of documented host–parasite relationship entries. |
| `PARASITE_RECORD_COUNT` | Number of distinct successfully extracted parasite Arctos GUIDs. |
| `PARASITE_TAXON_COUNT` | Number of distinct available parasite identification labels. |
| `PARASITE_TAXA` | Semicolon-separated parasite identifications. |
| `PARASITE_FAMILIES` | Semicolon-separated available parasite families. |
| `PARASITE_GUIDS` | Semicolon-separated distinct parasite Arctos GUIDs. |

Relationships referencing alternative identifiers are included in relationship counts but excluded from GUID-based parasite record counts.

## Limitations
The dataset represents a selected subset of natural history collection records rather than a standardized biological survey. Catalog records do not necessarily represent unique biological individuals, and documented parasite associations do not necessarily represent complete parasite inventories. Missing relationships should not be interpreted as parasite absence. Parasite record counts do not represent infection intensity, and taxonomic identification counts do not necessarily represent species richness.
The example dataset is intended for software demonstration and exploratory use. Independent scientific analyses require additional assessment of data suitability.

## Licensing and Attribution

The underlying data are attributed to the Museum of Southwestern Biology, Arctos, and the contributing collections.

Refer to [LICENSE.md](LICENSE.md) for dataset licensing information. The repository's MIT software license does not extend to third-party collection data.

## Reference

Ooms, J. (2014). The jsonlite Package: A Practical and Consistent Mapping Between JSON Data and R Objects. *arXiv:1403.2805*. https://doi.org/10.48550/arXiv.1403.2805
