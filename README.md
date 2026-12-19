# Resedium

ReSeDiUm: Satellite and Language Data for the Analysis of Usable Land Areas

ReSeDiUm is a research project developing AI-based methods to analyse satellite and language data for the identification and assessment of usable land areas. The project is supported by the European Regional Development Fund (ERDF) and the State of Saxony-Anhalt under the programme Saxony-Anhalt SCIENCE – Research and Innovation (ERDF) 2021–2027 (grant number ZS/2023/12/182669).

## Repository Contents

This repository contains code, notebooks, and map outputs developed within the ReSeDiUm project.

## Products

### 01. Land Cover Classification (LCLU)

**Annual land cover mapping | Saxony-Anhalt, Germany | 2020–2025**

![Land Cover Classification](products/land_cover/figures/lclu_overview.png)

**Data**
- Google AlphaEarth Satellite Embeddings.
- GeoBroker agricultural reference data.
- Additional land cover reference datasets.

**Method**
- Transfer learning from Brandenburg to Saxony-Anhalt.
- Random Forest classification.
- Custom Resediem processing library integrating Google Earth Engine and local geospatial data.
- Spatial post-processing.

**Results**
- Annual land cover classification maps for 2020–2025.
- Detailed classification of agricultural crops and other land cover types.
- GeoTIFF map products.

**Validation**
- In-situ reference data assessment for 2021.
- Classification metrics and confusion matrix.
- Polygon-level purity and spatial agreement analysis.
- Assessment of classification performance across reference polygon sizes.

[Explore methodology, maps and validation →](products/land_cover/README.md)

[Source code and notebooks →](products/land_cover/notebooks/)

---

### 02. Forest State Classification

**Annual forest condition mapping | Saxony-Anhalt, Germany**

![Forest State Classification](products/forest_state/figures/forest_state_overview.png)

**Data**
- Google AlphaEarth Satellite Embeddings.
- Global Forest Change dataset.
- FIRMS fire observations.
- Forest condition reference samples from Germany and Ukraine.

**Method**
- Temporal embedding change analysis using cosine distance.
- Fire history and time-since-fire indicators.
- Temporal change features.
- Random Forest classification.

**Results**
- Annual forest condition classification maps.
- Identification of healthy, burned, damaged, logged and recovering forest areas.
- Spatially explicit forest condition information.

**Validation**
- Validation results and accuracy assessment: to be added when available.

[Explore methodology and annual maps →](products/forest_state/README.md)

---

### 3. Rapid Forest Damage Detection

A Google Earth Engine method using Sentinel-2 imagery to detect forest damage through spectral band anomaly detection, demonstrated in the Harz Mountains.

### 4. Aboveground Biomass Mapping

Annual aboveground biomass maps from 2018 onwards at 25 m resolution, derived using Google AlphaEarth embeddings and GEDI data.

### 5. Agent-Based Framework for Biomass Scenario Forecasting

An AI-agent framework deployed with n8n to assess historical biomass changes and simulate future dynamics using biomass maps, ERA5-Land climate data, ecological reference datasets, and scenarios of climate and human impacts.


## Technology

- Google Earth Engine
- Google AlphaEarth Satellite Embeddings
- Python
- Machine Learning
- Geospatial data processing
- Raster and vector analysis

## Resediem Processing Library

Resediem uses a custom geospatial processing library designed to integrate Google Earth Engine workflows with local geospatial data processing.

The library supports reusable workflows for satellite feature extraction, model training, spatial prediction and post-processing.

[Explore the library →](library/README.md)

## Data, Code & Reproducibility

This repository provides:
- Product descriptions and methodologies.
- Processing scripts and Jupyter notebooks.
- Map visualisations and examples.
- Validation methods and results.
- Supporting documentation.

Large raster datasets and other data products may be distributed through external storage.

## Project Development

Resediem is an evolving research and development project. New products, datasets, methods and validation results will be added as the research progresses.

