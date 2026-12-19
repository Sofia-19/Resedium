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

<p align="center">
  <img src="figures/01_lclu_overview.png" width="70%" alt="Land Cover Classification">
</p>


#### Overview & Methodology
Annual Land Cover / Land Use (LCLU) maps for Saxony-Anhalt are generated starting from **2020** (with a 1-year processing lag) using **Google AlphaEarth Satellite Embeddings** and annual agricultural parcel declaration data from farmers in Brandenburg, obtained via the **[GeoBroker Brandenburg](https://geobroker.geobasis-bb.de/gbss.php?MODE=GetProductInformation&PRODUCTID=996f8fd1-c662-4975-b680-3b611fcb5d1f)** portal. 

* **Classification & Post-Processing:** Supervised classification is performed using our custom Python library (`resedium`), which integrates Google Earth Engine (GEE) cloud workflows with local spatial processing. Following the initial pixel-wise classification, the resulting maps are smoothed using a **3×3 pixel majority filter** (implemented in the `resedium` library) to reduce salt-and-pepper noise.
* **Training Dataset:** The primary agricultural reference dataset from Brandenburg was augmented with manually digitized reference polygons derived through visual interpretation of **Sentinel-2** imagery to cover non-agricultural classes (*Artificial*, *Forest*, *Damaged Forest*, and *Water*).

**Reproducibility & Code Links:**
* 📦 **[Training & Reference Dataset](datasets/land_cover_classification/train_samples)**
* 🛠️ **[Training Data Preparation Notebook](notebooks/01_prepare_lclu_samples.ipynb)**
* 🌍 **[Alternative LCLU Classification Script (GEE Code Editor)](gee_scripts/01_land_cover/lclu_classification.js)
* 💻 **[LCLU Classification & Post-Processing Notebook](notebooks/02_lclu_classification_residium.ipynb)**
* 📊 **[In-Situ Validation & Accuracy Assessment Notebook](notebooks/validate_lclu_insitu_2021.ipynb)**

---

#### Classification Scheme (20 Classes)

| ID | Class Name | Color | ID | Class Name | Color |
| :-: | :--- | :--- | :-: | :--- | :--- |
| **1** | Artificial | `#ff0900` | **11** | Potato | `#8326c1` |
| **2** | Wheat | `#acff00` | **12** | Legumes | `#cc8e46` |
| **3** | Rapeseed | `#b03434` | **13** | Forage mixtures | `#6e7c00` |
| **4** | Maize | `#86572b` | **14** | Other crops | `#63ffba` |
| **5** | Sugar beet | `#35e7ff` | **15** | Grassland | `#a8d878` |
| **6** | Sunflower | `#ffaccc` | **16** | Trees | `#228b22` |
| **7** | Oats | `#ffff00` | **17** | Forest | `#006400` |
| **8** | Barley | `#ecc900` | **18** | Damaged Forest | `#808080` |
| **9** | Rye | `#ff9600` | **19** | Bareland | `#000000` |
| **10** | Triticale | `#686d8d` | **20** | Water | `#004cff` |

---

#### Validation

The Saxony-Anhalt LCLU map was validated against an artificially balanced random sample of **459 in-situ agricultural polygons** for **2021**, provided by the Ministry of Agriculture of Saxony-Anhalt (*Ministerium für Wirtschaft, Tourismus, Landwirtschaft und Forsten des Landes Sachsen-Anhalt* / MLU). Because the reference dataset focuses on arable farming, validation was conducted specifically across **crop classes** (excluding non-agricultural land cover).

##### 1. Crop Classification Accuracy (Detailed vs. Merged Cereals)
Evaluating all individual crop classes yields an overall accuracy of **0.54** (`weighted F1 = 0.53`), primarily due to spectral and phenological overlap among different cereal species. When individual cereals (*Wheat, Barley, Oats, Rye, Triticale*) are aggregated into a single **Cereals** class, overall accuracy rises to **0.80** (`weighted F1 = 0.80`), demonstrating strong separability among major crop groups (*Rapeseed: F1 = 0.92, Maize: F1 = 0.92, Cereals: F1 = 0.93*).

| Crop Class | Support ($n$) | Precision (Full) | Recall (Full) | F1-score (Full) | Precision (Merged) | Recall (Merged) | F1-score (Merged) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Rapeseed** | 23 | 0.88 | 0.96 | **0.92** | 0.88 | 0.96 | **0.92** |
| **Maize** | 59 | 0.89 | 0.95 | **0.92** | 0.89 | 0.95 | **0.92** |
| **Sugar beet** | 20 | 0.62 | 0.90 | **0.73** | 0.62 | 0.90 | **0.73** |
| **Potato** | 60 | 0.77 | 0.68 | **0.73** | 0.77 | 0.68 | **0.73** |
| **Sunflower** | 20 | 0.37 | 0.65 | **0.47** | 0.37 | 0.65 | **0.47** |
| **Forage mixtures** | 20 | 0.33 | 0.10 | **0.15** | 0.33 | 0.10 | **0.15** |
| **Legumes** | 20 | 0.00 | 0.00 | **0.00** | 0.00 | 0.00 | **0.00** |
| *— Wheat* | *79* | *0.67* | *0.52* | *0.59* | — | — | — |
| *— Barley* | *40* | *0.44* | *0.53* | *0.48* | — | — | — |
| *— Oats* | *40* | *0.25* | *0.50* | *0.33* | — | — | — |
| *— Rye* | *40* | *0.39* | *0.17* | *0.24* | — | — | — |
| *— Triticale* | *36* | *0.29* | *0.17* | *0.21* | — | — | — |
| **Cereals (Merged)** | **235** | — | — | — | **0.94** | **0.91** | **0.93** |
| **Overall Accuracy** | **457** | — | — | **0.54** | — | — | **0.80** |
| **Weighted Avg** | **457** | **0.55** | **0.54** | **0.53** | **0.80** | **0.80** | **0.80** |

*(Note: 2 polygons were excluded due to missing/unmatched spatial overlap during raster extraction, resulting in $n = 457$ evaluated parcels).*

<table>
  <tr>
    <td align="center">
      <img src="figures/01_lclu_confusion_matrix.png" width="420" alt="Full Crop Classes Confusion Matrix">
      <br>
      <sub><b>(a)</b> Full Crop Classification (OA = 0.54)</sub>
    </td>
    <td align="center">
      <img src="figures/02_lclu_confusion_matrix.png" width="420" alt="Merged Cereals Confusion Matrix">
      <br>
      <sub><b>(b)</b> Merged Cereals Classification (OA = 0.80)</sub>
    </td>
  </tr>
</table>

---

##### 2. Accuracy by Original Sub-Crop Categories (`code_bez`)
Disaggregating validation results by the original German agricultural declaration codes (`code_bez`) reveals a clear distinction between **winter** and **summer** cultivars: winter crops (*Winterraps: 100%, Wintergerste: 95%, Winterweichweizen: 90%*) achieve high accuracy, whereas summer cereals (*Sommerweichweizen: 16%, Sommergerste: 10%, Sommertriticale: 6%*) are frequently confused with oats (*Sommerhafer: 90%*).

| ID | Target Class | Original German Code (`code_bez`) | Total ($n$) | Correct | Accuracy | Top Predicted Class |
| :-: | :--- | :--- | :---: | :---: | :---: | :--- |
| **2** | Wheat | Winterweichweizen | 20 | 18 | 🟢 **90%** | 🟢 Wheat |
| **2** | Wheat | Winterhartweizen / Durum | 20 | 15 | 🟢 **75%** | 🟢 Wheat |
| **2** | Wheat | Sommerhartweizen / Durum | 20 | 5 | 🔴 **25%** | 🔴 Oats |
| **2** | Wheat | Sommerweichweizen | 19 | 3 | 🔴 **16%** | 🔴 Oats |
| **3** | Rapeseed | Winterraps | 20 | 20 | 🟢 **100%** | 🟢 Rapeseed |
| **3** | Rapeseed | Sommerraps | 3 | 2 | 🟡 **67%** | 🟢 Rapeseed |
| **4** | Maize | Mais (Biogas) | 19 | 19 | 🟢 **100%** | 🟢 Maize |
| **4** | Maize | Mais (ohne Silomais NC 411) | 20 | 19 | 🟢 **95%** | 🟢 Maize |
| **4** | Maize | Silomais (als Hauptfutter) | 20 | 18 | 🟢 **90%** | 🟢 Maize |
| **5** | Sugar beet | Zuckerrüben | 20 | 18 | 🟢 **90%** | 🟢 Sugar beet |
| **6** | Sunflower | Sonnenblumen | 20 | 13 | 🟡 **65%** | 🟢 Sunflower |
| **7** | Oats | Sommerhafer | 20 | 18 | 🟢 **90%** | 🟢 Oats |
| **7** | Oats | Winterhafer | 20 | 2 | 🔴 **10%** | 🔴 Triticale |
| **8** | Barley | Wintergerste | 20 | 19 | 🟢 **95%** | 🟢 Barley |
| **8** | Barley | Sommergerste | 20 | 2 | 🔴 **10%** | 🔴 Oats |
| **9** | Rye | Winterroggen, Winter-Waldstaudenroggen | 20 | 6 | 🔴 **30%** | 🔴 Barley |
| **9** | Rye | Sommerroggen, Sommer-Waldstaudenroggen | 20 | 1 | 🔴 **5%** | 🔴 Oats |
| **10** | Triticale | Wintertriticale | 20 | 5 | 🔴 **25%** | 🔴 Barley |
| **10** | Triticale | Sommertriticale | 16 | 1 | 🔴 **6%** | 🔴 Oats |
| **11** | Potato | Pflanzkartoffeln | 20 | 17 | 🟢 **85%** | 🟢 Potato |
| **11** | Potato | Kartoffeln (Speise) | 20 | 14 | 🟡 **70%** | 🟢 Potato |
| **11** | Potato | Stärkekartoffeln | 20 | 10 | 🟡 **50%** | 🟢 Potato |
| **12** | Legumes | Sojabohnen | 20 | 0 | 🔴 **0%** | 🔴 Sunflower |
| **13** | Forage mixtures | Gemenge Leguminosen / Getreide | 20 | 2 | 🔴 **10%** | 🔴 Oats |

##### 3. Within-Polygon Purity & Spatial Consistency
To evaluate spatial homogeneity beyond majority-vote parcel accuracy, pixel-level purity metrics were computed inside each reference polygon. Major crops (*Barley, Rapeseed, Wheat, Maize, Oats, Sugar beet*) exhibit high spatial consistency, with **median polygon purity exceeding 94%–96%** and low internal pixel noise.

![Distribution of Polygon Purity by Class](figures/01_lclu_polygon_purity.png) 

<details>
<summary><b>Click to expand within-polygon purity metrics table</b></summary>
<br>

| Crop Class | Polygons ($n$) | Mean Purity (%) | Median Purity (%) | Mean Noise (%) | Mean Diversity | Mode Agreement (%) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Barley** | 40 | 92.00 | 95.70 | 8.00 | 0.20 | 97.50 |
| **Rapeseed** | 23 | 91.10 | 96.22 | 8.90 | 0.08 | 95.65 |
| **Wheat** | 80 | 89.81 | 96.37 | 10.19 | 0.17 | 93.75 |
| **Maize** | 60 | 89.45 | 96.98 | 10.55 | 0.06 | 93.33 |
| **Oats** | 40 | 88.85 | 94.99 | 11.15 | 0.20 | 97.50 |
| **Sugar beet** | 20 | 86.16 | 96.55 | 13.84 | 0.06 | 90.00 |
| **Triticale** | 36 | 82.83 | 93.88 | 17.17 | 0.24 | 86.11 |
| **Rye** | 40 | 72.24 | 91.92 | 27.76 | 0.26 | 77.50 |
| **Potato** | 60 | 60.27 | 74.98 | 39.73 | 0.19 | 68.33 |
| **Sunflower** | 20 | 57.13 | 67.03 | 42.87 | 0.24 | 65.00 |
| **Forage mixtures** | 20 | 6.54 | 0.00 | 93.46 | 0.25 | 10.00 |
| **Legumes** | 20 | 1.73 | 0.00 | 98.27 | 0.25 | 0.00 |

</details>


