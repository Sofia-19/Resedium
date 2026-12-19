# ReSeDiUm
**Satellite and speech data for usable land assessment**

**ReSeDiUm** is a research project developing AI-based methods to analyse satellite imagery and language data for the identification and assessment of usable land areas.

**This repository focuses specifically on the geospatial component of the project**, providing open access to satellite-derived land cover, forest condition, and biomass products, along with the underlying datasets, Google Earth Engine (GEE) scripts, and Python processing workflows.

> *This project is supported by the European Regional Development Fund (ERDF) and the State of Saxony-Anhalt under the programme **Saxony-Anhalt SCIENCE – Research and Innovation (ERDF) 2021–2027** (Grant No. `ZS/2023/12/182669`).*

---

## 🌐 Interactive Geoportal

Explore our interactive maps, spatial layers, and geospatial products directly in your browser without downloading large raster files:

👉 **[Launch the ReSeDiUm Geoportal](https://sofia-19.github.io/Resedium-Geoportal/)**
![ReSeDiUm Geoportal](figures/00_geoportal_overview.png)
---

## 📂 Repository Overview

This repository provides full access to the project's datasets, Google Earth Engine (GEE) scripts, Jupyter notebooks, custom processing library, and product documentation:

```text
ReSeDiUm/
├── datasets/          # Reference samples, validation tables, and links to full-resolution GeoTIFFs
├── gee_scripts/       # Google Earth Engine scripts for feature extraction and classification
├── notebooks/         # Jupyter notebooks for model training, spatial analysis, and validation
├── library/           # Custom Python library bridging GEE and local geospatial workflows
├── figures/           # Overview maps, workflow diagrams, and validation plots
└── README.md          # Complete project documentation and product catalogue
```

---

## 📑 Table of Contents
- [Geospatial Products](#geospatial-products)
  - [01. Land Cover Classification (LCLU)](#01-land-cover-classification-lclu)
  - [02. Forest State Classification](#02-forest-state-classification)
  - [03. Rapid Forest Damage Detection](#03-rapid-forest-damage-detection)
  - [04. Aboveground Biomass Mapping](#04-aboveground-biomass-mapping)
  - [05. Agent-Based Framework for Biomass Scenario Forecasting](#05-agent-based-framework-for-biomass-scenario-forecasting)
- [ReSeDiUm Processing Library](#resedium-processing-library)
- [Technology Stack](#technology-stack)
- [Data, Code & Reproducibility](#data-code--reproducibility)

---

## 🛰️ Geospatial Products

### 01. Land Cover Classification (LCLU)
**Annual land cover and crop mapping | Saxony-Anhalt, Germany | 2020–2025**

![Land Cover Classification](figures/01_lclu_overview.png)

#### Overview & Methodology
Annual Land Cover / Land Use (LCLU) maps for Saxony-Anhalt are generated starting from **2020** (with a 1-year processing lag) using **Google AlphaEarth Satellite Embeddings** and annual agricultural parcel declaration data from farmers in Brandenburg, obtained via the **[GeoBroker Brandenburg](https://geobroker.geobasis-bb.de/gbss.php?MODE=GetProductInformation&PRODUCTID=996f8fd1-c662-4975-b680-3b611fcb5d1f)** portal. 

* **Classification & Post-Processing:** Supervised classification is performed using our custom Python library (`resedium`), which integrates Google Earth Engine (GEE) cloud workflows with local spatial processing. Following the initial pixel-wise classification, the resulting maps are smoothed using a **3×3 pixel majority filter** (implemented in the `resedium` library) to reduce salt-and-pepper noise.
* **Training Dataset:** The primary agricultural reference dataset from Brandenburg was augmented with manually digitized reference polygons derived through visual interpretation of **Sentinel-2** imagery to cover non-agricultural classes (*Artificial*, *Forest*, *Damaged Forest*, and *Water*).

**Reproducibility & Code Links:**
* 📦 **[Training & Reference Dataset](datasets/01_land_cover/)** *(заміни на точний шлях до файлу)*
* 🛠️ **[Training Data Preparation Notebook](notebooks/01_land_cover/data_preparation.ipynb)** *(заміни на точну назву файлу)*
* 💻 **[LCLU Classification & Post-Processing Notebook](notebooks/01_land_cover/lclu_classification.ipynb)** *(заміни на точну назву файлу)*

---

#### Classification Scheme (20 Classes)

| ID | Class Name | Color | HEX |
| :-: | :--- | :---: | :--- |
| **1** | Artificial | ![#ff0900](https://shields.io) | `#ff0900` |
| **2** | Wheat | ![#acff00](https://shields.io) | `#acff00` |
| **3** | Rapeseed | ![#b03434](https://shields.io) | `#b03434` |
| **4** | Maize | ![#86572b](https://shields.io) | `#86572b` |
| **5** | Sugar beet | ![#35e7ff](https://shields.io) | `#35e7ff` |
| **6** | Sunflower | ![#ffaccc](https://shields.io) | `#ffaccc` |
| **7** | Oats | ![#ffff00](https://shields.io) | `#ffff00` |
| **8** | Barley | ![#ecc900](https://shields.io) | `#ecc900` |
| **9** | Rye | ![#ff9600](https://shields.io) | `#ff9600` |
| **10** | Triticale | ![#686d8d](https://shields.io) | `#686d8d` |
| **11** | Potato | ![#8326c1](https://shields.io) | `#8326c1` |
| **12** | Legumes | ![#cc8e46](https://shields.io) | `#cc8e46` |
| **13** | Forage mixtures | ![#6e7c00](https://shields.io) | `#6e7c00` |
| **14** | Other crops | ![#63ffba](https://shields.io) | `#63ffba` |
| **15** | Grassland | ![#a8d878](https://shields.io) | `#a8d878` |
| **16** | Trees | ![#228b22](https://shields.io) | `#228b22` |
| **17** | Forest | ![#006400](https://shields.io) | `#006400` |
| **18** | Damaged Forest | ![#808080](https://shields.io) | `#808080` |
| **19** | Bareland | ![#000000](https://shields.io) | `#000000` |
| **20** | Water | ![#004cff](https://shields.io) | `#004cff` |

---

#### Validation
The Saxony-Anhalt LCLU map was validated against an independent random sample of in-situ agricultural reference data for **2021**, provided by the Ministry of Agriculture of Saxony-Anhalt (*Ministerium für Wirtschaft, Tourismus, Landwirtschaft und Forsten des Landes Sachsen-Anhalt* / MLU).

