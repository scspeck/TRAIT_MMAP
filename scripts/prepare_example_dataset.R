# ============================================================
# Trait MMAP - Example Dataset Preparation
# ============================================================
#
# Project:
#   Trait MMAP: Mapper for Mammals and Parasites
#
# Dataset:
#   Museum of Southwestern Biology, Division of Mammals
#   Collection: MSB:Mamm
#   Source: Arctos (https://arctos.database.museum/)
#   Download date: 2026-12-21
#   File name: ArctosData284745A64ED34FD98FD291422C3938F3
#
# Original Arctos search criteria:
#   Collection: MSB:Mamm
#   Related Items Identifier References: parasite of
#
# Purpose:
#   Generate a reproducible example dataset for Trait MMAP
#   by extracting documented host-parasite relationships
#   from an Arctos mammal collection export.
#
# Input:
#   Original Arctos CSV export containing the
#   RELATED_RECORD_SUMMARY field.
#
# Output:
#   example_msb_host_parasite.csv
#
# Methodological reference:
#   Ooms, J. (2014). The jsonlite Package: A Practical and
#   Consistent Mapping Between JSON Data and R Objects.
#   arXiv:1403.2805.
#   https://arxiv.org/abs/1403.2805
#   R Core Team (2024). _R: A Language and Environment for Statistical Computing_. R Foundation for
#   Statistical Computing, Vienna, Austria. <https://www.R-project.org/>.
#   "R version 4.4.1 (2024-06-14 ucrt)"
# The dataset-specific extraction and aggregation workflow
# was developed for Trait MMAP. JSON validation and parsing
# are performed using the jsonlite R package.
#
# Important key assumptions for the underlying dataset:
#   - Each row represents a mammal catalog record, not
#     necessarily a unique biological individual.
#   - Only explicit "host of parasite" relationships
#     contribute to the derived parasite fields.
#   - Parasite catalog record counts do not represent
#     infection intensity or individual parasite abundance.
#   - Taxonomic identification counts do not necessarily
#     represent biological species richness.
#   - Missing relationships do not establish parasite absence.
#   - Original specimen records and source attributes
#     are preserved without modification.
#
# Dependencies:
#   Base R
#   jsonlite
#
# This script is used for external dataset preparation.
# jsonlite is not a runtime dependency of Trait MMAP.
#
# ============================================================


# 1. Load required package -----------------------------------

# jsonlite converts nested JSON arrays and objects into R
# structures that can be inspected and summarized.

if (!requireNamespace("jsonlite", quietly = TRUE)) {
  install.packages("jsonlite")
}

library(jsonlite)

# 2. Import original Arctos dataset --------------------------

# Import all source fields as character values to prevent
# automatic numeric or categorical type conversion.
#
# In particular, ambiguous morphological measurements are
# preserved as supplied rather than converted or corrected.

input_file <- file.choose()

msb_Arctos <- read.csv(
  input_file,
  colClasses = "character",
  check.names = FALSE,
  na.strings = character(0)
)

dim(msb_Arctos)
names(msb_Arctos)

# 3. Validate relationship summaries -------------------------

# Arctos stores related-record information as nested JSON
# within the RELATED_RECORD_SUMMARY field.
#
# Blank summaries and recognized missing-value placeholders
# are excluded from JSON validation.

summaries <- msb_Arctos$RELATED_RECORD_SUMMARY

has_summary <- !is.na(summaries) &
  !trimws(summaries) %in% c("", "NA", "null")

valid_json <- vapply(
  summaries[has_summary],
  jsonlite::validate,
  logical(1)
)

table(has_summary)
table(valid_json)

# Stop processing if any nonempty summary contains
# malformed JSON. Do not silently discard records.

stopifnot(all(valid_json))


# 4. Parse relationship summaries ----------------------------

# Convert each JSON summary into a list of relationship
# entries while preserving the original row correspondence.
#
# simplifyVector = FALSE retains the nested list structure
# and allows individual relationship fields to be extracted.

parsed_relationships <- lapply(
  seq_along(summaries),
  function(i) {

    if (!has_summary[i]) {
      return(list())
    }

    jsonlite::fromJSON(
      summaries[i],
      simplifyVector = FALSE
    )
  }
)


# 5. Isolate host-parasite relationships ---------------------

# Related-record summaries can contain several relationship
# types, including parent-offspring relationships and
# references to the same biological individual.
#
# Restrict derived parasite information to relationships
# explicitly designated as "host of parasite".

parasite_relationships <- lapply(
  parsed_relationships,
  function(records) {

    Filter(
      function(record) {
        identical(
          record$relationship,
          "host of parasite"
        )
      },
      records
    )
  }
)

# Count relationship entries for each mammal catalog record.
# These counts are not necessarily counts of distinct
# parasite catalog records.

parasite_relationship_counts <- lengths(
  parasite_relationships
)

sum(parasite_relationship_counts)
summary(parasite_relationship_counts)


# 6. Define helper functions ---------------------------------


# 6A. Extract a specified field
#
# Individual relationship entries may lack an identification,
# family assignment, or record identifier.
#
# Missing fields are represented as NA rather than inferred
# or replaced with externally sourced information.

extract_field <- function(records, field) {

  vapply(
    records,
    function(record) {

      value <- record[[field]]

      if (is.null(value) || length(value) == 0) {
        return(NA_character_)
      }

      as.character(value)[1]
    },
    character(1)
  )
}


# 6B. Extract an Arctos-style record GUID
#
# Record identifiers may be represented as URLs containing
# an institution, collection, and catalog number.
#
# Example:
#   https://arctos.database.museum/guid/MSB:Para:19711
#
# Extracted identifier:
#   MSB:Para:19711
#
# Institutional catalog numbers and GenBank accessions that
# do not match this format return NA.
#
# This is format-based extraction, not independent
# verification that each extracted identifier resolves
# to an existing catalog record.

extract_guid <- function(x) {

  if (is.na(x)) {
    return(NA_character_)
  }

  match <- regexpr(
    "[A-Za-z0-9_.-]+:[A-Za-z0-9_.-]+:[A-Za-z0-9_.-]+",
    x
  )

  if (match[1] == -1) {
    return(NA_character_)
  }

  regmatches(x, match)
}


# 6C. Identify distinct available values
#
# Remove missing entries, surrounding whitespace, empty
# strings, and exact duplicates from derived values.
#
# Original source fields are not modified, and taxonomic
# names are not standardized or reconciled.

unique_values <- function(x) {

  x <- trimws(x[!is.na(x)])

  unique(x[nzchar(x)])
}


# 6D. Combine distinct values into a single text field
#
# Semicolon-separated text allows multiple parasite
# identifications, families, or GUIDs to remain associated
# with one mammal catalog record.
#
# Values are sorted to provide consistent output ordering.

collapse_values <- function(x) {

  x <- unique_values(x)

  if (length(x) == 0) {
    return(NA_character_)
  }

  paste(sort(x), collapse = "; ")
}


# 7. Extract parasite information ----------------------------

# Extract parasite identifiers from the record field.
#
# Relationships referencing non-Arctos identifiers remain
# in the original relationship summary but are excluded
# from extracted GUID lists.

parasite_guids <- lapply(
  parasite_relationships,
  function(records) {

    identifiers <- extract_field(records, "record")

    vapply(
      identifiers,
      extract_guid,
      character(1),
      USE.NAMES = FALSE
    )
  }
)


# Extract available parasite taxonomic identifications.
#
# Identifications may represent species, genera, families,
# or other taxonomic ranks.

parasite_taxa <- lapply(
  parasite_relationships,
  function(records) {
    extract_field(records, "identification")
  }
)


# Extract parasite family assignments as supplied by Arctos.
# Missing families are not inferred from identification names.

parasite_families <- lapply(
  parasite_relationships,
  function(records) {
    extract_field(records, "family")
  }
)


# 8. Construct the example dataset ---------------------------

# Copy the original dataset before appending derived fields.
# This preserves the original records and source attributes.

example_data <- msb_Arctos


# 8A. PARASITE_LINK_COUNT
#
# Number of explicit host-parasite relationship entries,
# including relationships referencing alternative identifiers.

example_data$PARASITE_LINK_COUNT <-
  parasite_relationship_counts


# 8B. PARASITE_RECORD_COUNT
#
# Number of distinct successfully extracted parasite GUIDs.
#
# Repeated GUIDs within a mammal record are counted once.
# Non-GUID identifiers are excluded.
#
# A value of zero does not establish parasite absence.

example_data$PARASITE_RECORD_COUNT <- vapply(
  parasite_guids,
  function(x) {
    length(unique_values(x))
  },
  integer(1)
)


# 8C. PARASITE_TAXON_COUNT
#
# Number of distinct available parasite identification labels.
#
# This is not necessarily species richness because recorded
# identifications may represent different taxonomic ranks.
#
# If relationships exist but all identifications are missing,
# return NA rather than zero.

example_data$PARASITE_TAXON_COUNT <- vapply(
  seq_along(parasite_taxa),
  function(i) {

    x <- unique_values(parasite_taxa[[i]])

    if (parasite_relationship_counts[i] > 0 &&
        length(x) == 0) {
      return(NA_integer_)
    }

    length(x)
  },
  integer(1)
)


# 8D. PARASITE_TAXA
#
# Semicolon-separated distinct parasite identification labels.

example_data$PARASITE_TAXA <- vapply(
  parasite_taxa,
  collapse_values,
  character(1)
)


# 8E. PARASITE_FAMILIES
#
# Semicolon-separated distinct available family assignments.

example_data$PARASITE_FAMILIES <- vapply(
  parasite_families,
  collapse_values,
  character(1)
)


# 8F. PARASITE_GUIDS
#
# Semicolon-separated distinct extracted Arctos GUIDs.
#
# Alternative identifiers remain accessible through the
# original RELATED_RECORD_SUMMARY field.

example_data$PARASITE_GUIDS <- vapply(
  parasite_guids,
  collapse_values,
  character(1)
)


# 9. Handle missing relationship summaries --------------------

# Missing relationship information must not be treated as
# a documented absence of parasite relationships.
#
# Assign missing values to derived count fields when the
# original relationship summary is unavailable.

count_fields <- c(
  "PARASITE_LINK_COUNT",
  "PARASITE_RECORD_COUNT",
  "PARASITE_TAXON_COUNT"
)

example_data[!has_summary, count_fields] <- NA


# 10. Validate the derived dataset ---------------------------

# Confirm that all original source fields are unchanged.

stopifnot(
  identical(
    example_data[names(msb_Arctos)],
    msb_Arctos
  )
)


# Confirm that no mammal catalog records were removed.

stopifnot(
  nrow(example_data) == nrow(msb_Arctos)
)


# Confirm that exactly six derived fields were appended.

stopifnot(
  ncol(example_data) == ncol(msb_Arctos) + 6
)


# Confirm that all extracted host-parasite relationship
# entries are represented in the derived relationship count.

stopifnot(
  sum(
    example_data$PARASITE_LINK_COUNT,
    na.rm = TRUE
  ) == sum(parasite_relationship_counts)
)

cat("\nDataset integrity checks passed.\n")


# 11. Summarize final dataset --------------------------------

# Print dataset characteristics for comparison with the
# documented example dataset.

cat("\nDataset dimensions:\n")
print(dim(example_data))

cat("\nDerived fields:\n")
print(tail(names(example_data), 6))

cat("\nParasite link counts:\n")
print(summary(example_data$PARASITE_LINK_COUNT))

cat("\nParasite record counts:\n")
print(summary(example_data$PARASITE_RECORD_COUNT))

cat("\nParasite taxon counts:\n")
print(summary(example_data$PARASITE_TAXON_COUNT))

cat("\nTotal parasite relationships:\n")
print(sum(example_data$PARASITE_LINK_COUNT, na.rm = TRUE))

cat("\nDistinct parasite GUIDs:\n")
print(length(unique_values(unlist(parasite_guids))))

cat("\nDistinct parasite identifications:\n")
print(length(unique_values(unlist(parasite_taxa))))

cat("\nDistinct parasite families:\n")
print(length(unique_values(unlist(parasite_families))))


# 12. Export the final dataset -------------------------------

# Save the derived CSV in the same directory as the original
# input file.
#
# Missing derived values are represented by empty CSV fields.
# UTF-8 encoding supports consistent text representation.
#
# An existing example dataset with the same output filename
# will be overwritten.

output_file <- file.path(
  dirname(input_file),
  "example_msb_host_parasite.csv"
)

write.csv(
  example_data,
  file = output_file,
  row.names = FALSE,
  na = "",
  fileEncoding = "UTF-8"
)

cat("\nDataset saved to:\n")
cat(output_file, "\n")


# 13. Verify exported CSV ------------------------------------

# Reimport the exported file to confirm that the CSV can be
# read successfully and that its dimensions, column names,
# and original source fields remain unchanged.

exported_data <- read.csv(
  output_file,
  colClasses = "character",
  check.names = FALSE,
  na.strings = character(0),
  fileEncoding = "UTF-8"
)

stopifnot(
  identical(dim(exported_data), dim(example_data))
)

stopifnot(
  identical(names(exported_data), names(example_data))
)

stopifnot(
  identical(
    exported_data[names(msb_Arctos)],
    msb_Arctos
  )
)

cat("\nExported CSV validation passed.\n")


# 14. Record software environment ----------------------------

# R version 4.4.1 (2024-06-14 ucrt)
# Platform: x86_64-w64-mingw32/x64
# Running under: Windows 11 x64 (build 26300)

# Matrix products: default


# locale:
# [1] LC_COLLATE=English_United States.utf8  LC_CTYPE=English_United States.utf8   
# [3] LC_MONETARY=English_United States.utf8 LC_NUMERIC=C                          
# [5] LC_TIME=English_United States.utf8    

# time zone: America/Chicago
# tzcode source: internal

# attached base packages:
# [1] stats     graphics  grDevices utils     datasets  methods   base     

# other attached packages:
# [1] jsonlite_2.0.0

# loaded via a namespace (and not attached):
# [1] compiler_4.4.1    tools_4.4.1       rstudioapi_0.16.0

sessionInfo()

