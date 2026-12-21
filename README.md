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
<!--├── library/-->           # Custom Python library bridging GEE and local geospatial workflows
├── figures/           # Overview maps, workflow diagrams, and validation plots
├── products/          # Geospatial maps developed 
└── README.md          # Complete project documentation and product catalogue
```

---

## 📑 Table of Contents
- [Data, Code & Reproducibility](#data-code--reproducibility)
- [Geospatial Products](#geospatial-products)
  - [01. Land Cover Classification (LCLU)](#01-land-cover-classification-lclu)
  - [02. Forest State Classification](#02-forest-state-classification)
  - [03. Rapid Forest Damage Detection](#03-rapid-forest-damage-detection)
  - [04. Aboveground Biomass Mapping](#04-aboveground-biomass-mapping)
  <!-- - [05. Agent-Based Framework for Biomass Scenario Forecasting](#05-agent-based-framework-for-biomass-scenario-forecasting) -->
- [ReSeDiUm Processing Library](#resedium-processing-library)
- [Technology Stack](#technology-stack)
- [Related Publications](#related-publications)

## 📊 Data, Code & Reproducibility

To ensure full transparency and reproducibility, all workflows in this repository are organized into modular components connecting cloud-based Earth Observation processing with local Python analysis:

* **Reference & Validation Datasets (`datasets/`):** Contains training polygons, ground-truth reference samples, and validation accuracy tables in vector/tabular formats (`.geojson`, `.gpkg`, `.csv`).
* **Google Earth Engine Scripts (`gee_scripts/`):** Ready-to-run JavaScript scripts for the GEE Code Editor covering feature extraction (AlphaEarth embeddings, Sentinel-2, GEDI, FIRMS), anomaly detection, and large-scale spatial inference.
* **Jupyter Notebooks (`notebooks/`):** End-to-end Python workflows for reference data preparation, model training, post-processing, and statistical accuracy assessment.
<!--* **Custom Processing Library (`library/`):** A reusable Python package (`resedium`) bridging GEE exports with local raster/vector operations (e.g., spatial majority filtering, polygon purity metrics).-->

<!--### Quick Start
1. **Local Python Environment:** Clone the repository and install dependencies (`pip install -r requirements.txt`), then authenticate your Google Earth Engine account (`earthengine authenticate`).
2. **Cloud Execution (GEE):** Open any script from `gee_scripts/` in the [Google Earth Engine Code Editor](https://google.com)—all public datasets and shared reference assets are pre-linked within the scripts.
-->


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
* 🌍 **[Alternative LCLU Classification Script (GEE Code Editor)](gee_scripts/01_lclu_classification/lclu_classification.js)**
* 💻 **[LCLU Classification & Post-Processing Notebook](notebooks/02_lclu_classification_residium.ipynb)**
* 📊 **[In-Situ Validation & Accuracy Assessment Notebook](notebooks/03_validate_lclu_insitu_2021.ipynb)**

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

### Validation

The Saxony-Anhalt LCLU map was validated against an artificially balanced random sample of **457 in-situ agricultural polygons** for **2021**, provided by the Ministry of Agriculture of Saxony-Anhalt (*Ministerium für Wirtschaft, Tourismus, Landwirtschaft und Forsten des Landes Sachsen-Anhalt* / MLU). Because the reference dataset focuses on arable farming, validation was conducted specifically across **crop classes** (excluding non-agricultural land cover).

#### 1. Crop Classification Accuracy (Detailed vs. Merged Cereals)
Evaluating all individual crop classes yields an overall accuracy of **0.54** (`weighted F1 = 0.53`), primarily due to spectral and phenological overlap among different cereal species. When individual cereals (*Wheat, Barley, Oats, Rye, Triticale*) are aggregated into a single **Cereals** class, overall accuracy rises to **0.80** (`weighted F1 = 0.80`), demonstrating strong separability among major crop groups (*Rapeseed: F1 = 0.92, Maize: F1 = 0.92, Cereals: F1 = 0.93*).

| Metric | Rapeseed | Maize | Sugar beet | Potato | Sunflower | Forage mix. | Legumes | *Wheat* | *Barley* | *Oats* | *Rye* | *Triticale* | **Cereals** *(Merged)* | **Overall / Weighted** *(Full → Merged)* |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Support ($n$)** | 23 | 59 | 20 | 60 | 20 | 20 | 20 | *79* | *40* | *40* | *40* | *36* | **235** | **457** |
| **Precision** | 0.88 | 0.89 | 0.62 | 0.77 | 0.37 | 0.33 | 0.00 | *0.67* | *0.44* | *0.25* | *0.39* | *0.29* | **0.94** | **0.55 → 0.80** |
| **Recall** | 0.96 | 0.95 | 0.90 | 0.68 | 0.65 | 0.10 | 0.00 | *0.52* | *0.53* | *0.50* | *0.17* | *0.17* | **0.91** | **0.54 → 0.80** |
| **F1-score** | **0.92** | **0.92** | **0.73** | **0.73** | **0.47** | **0.15** | **0.00** | *0.59* | *0.48* | *0.33* | *0.24* | *0.21* | **0.93** | **0.53 → 0.80** |
| **Accuracy** | — | — | — | — | — | — | — | — | — | — | — | — | — | **0.54 → 0.80** |

<table>
  <tr>
    <td align="center">
      <img src="figures/01_lclu_confusion_matrix.png" width="450" alt="Full Crop Classes Confusion Matrix">
      <br>
      <sub><b>(a)</b> Full Crop Classification (OA = 0.54)</sub>
    </td>
    <td align="center">
      <img src="figures/02_lclu_confusion_matrix.png" width="450" alt="Merged Cereals Confusion Matrix">
      <br>
      <sub><b>(b)</b> Merged Cereals Classification (OA = 0.80)</sub>
    </td>
  </tr>
</table>

---

#### 2. Accuracy by Original Sub-Crop Categories (`code_bez`)
Disaggregating validation results by the original German agricultural declaration codes (`code_bez`) reveals a clear distinction between **winter** and **summer** cultivars: winter crops (*Winterraps: 100%, Wintergerste: 95%, Winterweichweizen: 90%*) achieve high accuracy, whereas summer cereals (*Sommerweichweizen: 16%, Sommergerste: 10%, Sommertriticale: 6%*) are frequently confused with oats (*Sommerhafer: 90%*).

![Accuracy by Original Sub-Crop Categories](figures/accuracy_by_crops.png)

#### 3. Within-Polygon Purity & Spatial Consistency
To evaluate spatial homogeneity beyond majority-vote parcel accuracy, pixel-level purity metrics were computed inside each reference polygon. Major crops (*Barley, Rapeseed, Wheat, Maize, Oats, Sugar beet*) exhibit high spatial consistency, with **median polygon purity exceeding 94%–96%** and low internal pixel noise.

![Distribution of Polygon Purity by Class](figures/01_lclu_polygon_purity.png) 

<details>
<summary><b>Click to expand within-polygon purity metrics table</b></summary>
<br>

| Crop Class | Polygons (n) | Mean Purity (%) | Median Purity (%) | Mean Noise (%) | Mean Diversity | Mode Agreement (%) |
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

#### 4. Feature Comparison: AlphaEarth Embeddings vs. Sentinel-1/2
To evaluate the effectiveness of foundation model representations, we compared LCLU classification performance across three input configurations: **AlphaEarth Embeddings only**, **Embeddings + Sentinel-1**, and a traditional multi-sensor baseline (**Sentinel-2 + Sentinel-1**). 

While the **Sentinel-2 + Sentinel-1** baseline achieves slightly higher overall metrics (`weighted F1 = 0.74` vs. `0.70` for *Embeddings only*), **AlphaEarth Embeddings** demonstrate superior spatial coherence and significantly reduced salt-and-pepper noise across urban/artificial areas (*a*), agricultural parcels (*b*), and forest-agriculture transitions (*c*), without requiring complex cloud-masking or multi-temporal compositing pipelines.

<p align="center">
  <img src="figures/fig4.jpg" width="85%" alt="Classification metrics comparison across feature sets">
  <br>
  <sub><b>(a)</b> Precision, Recall, and F1-score comparison across <i>Embeddings only</i>, <i>Embeddings + S1</i>, and <i>S1 + S2</i>.</sub>
</p>

<p align="center">
  <img src="figures/fig6.jpg" width="85%" alt="Spatial comparison of classification maps">
  <br>
  <sub><b>(b)</b> Visual comparison of predicted LCLU maps across urban (<i>a</i>), agricultural (<i>b</i>), and forested (<i>c</i>) landscapes.</sub>
</p>

📄 **Related Publication:** For full experimental details, see our paper:  
Drozd, S., Kussul, N., & Shelestov, A. (2025). *Assessing the Potential of Sentinel-2 Embeddings for Improved Land Use Mapping*. Springer Nature — 15th Conference on DEpendable Systems, SERvices and Technologies (DESSERT 2025), December 19–21, 2025, Athens, Greece *(in print)* — **[Preprint PDF](preprints/Springer_classification_camera.pdf)**.


### 02. Forest State Classification
**Annual forest condition and disturbance mapping (10 m resolution) | Saxony-Anhalt, Germany | 2018–Present**

<p align="center">
  <img src="figures/forest_state_overview.png" width="80%" alt="Forest State Classification Overview">
</p>

### Overview & Methodology
Annual forest state maps are generated from **2018 onwards** at **10-meter spatial resolution** using **Google AlphaEarth Satellite Embeddings**, **NASA FIRMS** active fire detections, and derived temporal change indicators. Unlike standard binary forest/non-forest masks, this product captures both the **current structural state** of forest stands and the **underlying disturbance drivers** (e.g., bark beetle outbreaks, wildfires, logging, and post-disturbance regeneration).

**Reproducibility & Code Links:**
* 📦 **[Training Dataset (Saxony-Anhalt Samples)](datasets/forest_state_classification/Sample_dam_forest_with_cos_sim_SachsenAnhalt.csv)**
* 🛠️ **[Training Data Collection Script](gee_scripts/02_forest_state/forest_state_classification_collect_data.js)**
* 💻 **[Forest State Mapping Script (GEE)](gee_scripts/02_forest_state/forest_state_classification.js)**

---

### Classification Scheme & Training Sample Distribution
Training data were collected via visual interpretation of **Sentinel-2** summer imagery (**2020** and **2025**) across Saxony-Anhalt and augmented with additional samples from Ukraine (**2025**) to ensure robust representation of fire-affected and harvested stands.

| Map Class ID | Model Index (`ID - 1`) | Class Name | Description / Disturbance Driver | Saxony-Anhalt ($n$) | Ukraine ($n$) | Total ($n$) |
| :---: | :---: | :--- | :--- | :---: | :---: | :---: |
| **1** | `0` | **Healthy Forest** | Undisturbed, dense forest canopy | 506 *(480 in 2020; 26 in 2025)* | 1,100 | **1,606** |
| **2** | `1` | **Burned Forest** | Stands damaged or killed by wildfires | — | 433 | **433** |
| **3** | `2` | **Bare Ground (Pest-Induced)** | Exposed soil resulting from bark beetle infestations and salvage clearing | 282 *(177 in 2020; 105 in 2025)* | — | **282** |
| **4** | `3` | **Deadwood / Standing Dead Trees** | Snags and dead standing timber caused by insect outbreaks and drought | 172 *(2020)* | — | **172** |
| **5** | `4` | **Logging / Thinning** | Forest areas cleared via timber harvesting or silvicultural thinning | — | 443 | **443** |
| **7** | `6` | **Regenerating Forest / Woodland** | Young regrowth, shrubland, and sparse woodland recovering after disturbance | 200 *(2025)* | 418 | **618** |

*(Note: Map class ID `6` is reserved/unused in the current legend; the Ukrainian reference samples are directly accessible as an Earth Engine asset within the mapping script).*

---

### Input Features & Temporal Indicators
To capture both instantaneous spectral properties and multi-year disturbance trajectories, the classifier uses **70 input features** combining current-year embeddings with temporal distance and fire-history metrics referenced against a **2017 baseline**:

| Variable Name | Feature Title | Description |
| :--- | :--- | :--- |
| `A00`–`A63` | **AlphaEarth Embeddings** | 64-dimensional satellite embedding vector representing the current target year. |
| `Dbase` | **Baseline Cosine Distance** | Cosine distance between the current year's embedding and the 2017 baseline embedding. |
| `Delta_D` | **Annual Cosine Distance Change** | Year-over-year change in cosine distance compared to the preceding year. |
| `max_change` | **Maximum Cumulative Spectral Change** | Maximum cosine distance relative to 2017 recorded from the baseline up to the current year. |
| `years_since_max` | **Years Since Maximum Change** | Number of years elapsed since the peak cosine distance (`max_change`) was observed. |
| `fire_history` | **Historical Fire Intensity** | Maximum brightness temperature (`FIRMS T21`) recorded between 2017 and the current year. |
| `years_since_fire` | **Years Since Last Fire** | Number of years elapsed since the last detected fire event (`-1` indicates no fire recorded). |

---

### Validation

The classification model was evaluated using a random **70:30 train/validation split** across the reference sample dataset ($n = 1,106$ validation points).

* **Overall Accuracy (OA):** `94.67%`
* **Cohen's Kappa:** `0.928`

#### 1. Per-Class Accuracy Metrics

| Class | Validation Samples ($n$) | Producer's Accuracy | User's Accuracy *(Consumer's)* |
| :--- | :---: | :---: | :---: |
| **Healthy Forest** | 472 | **97.88%** | **98.09%** |
| **Burned Forest** | 147 | **91.84%** | **97.12%** |
| **Bareland *(Pest-Induced)*** | 101 | **87.13%** | **95.65%** |
| **Dead Trees *(Pest-Induced)*** | 41 | **87.80%** | **97.30%** |
| **Logging / Thinning** | 177 | **94.35%** | **90.76%** |
| **Recovering Forest** | 168 | **94.64%** | **86.89%** |

#### 2. Validation Confusion Matrix
*(Rows represent reference labels; columns represent predicted classes).*

| Reference \ Predicted | Healthy | Burned | Bareland *(Pest)* | Dead Trees *(Pest)* | Logging / Thinning | Recovering | Total |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Healthy Forest** | **462** | 2 | 0 | 1 | 2 | 5 | **472** |
| **Burned Forest** | 4 | **135** | 0 | 0 | 7 | 1 | **147** |
| **Bareland *(Pest-Induced)*** | 2 | 0 | **88** | 0 | 1 | 10 | **101** |
| **Dead Trees *(Pest-Induced)*** | 1 | 0 | 4 | **36** | 0 | 0 | **41** |
| **Logging / Thinning** | 0 | 2 | 0 | 0 | **167** | 8 | **177** |
| **Recovering Forest** | 2 | 0 | 0 | 0 | 7 | **159** | **168** |
| **Total** | **471** | **139** | **92** | **37** | **184** | **183** | **1,106** |

---
### Forest Condition Dynamics (2018–2025)

Multi-year area statistics across Saxony-Anhalt reveal a distinct **post-disturbance recovery trajectory**. Following severe drought and bark beetle outbreaks—which peaked in **2020** for standing deadwood and in **2022** for pest-induced bareland—damaged stands have progressively transitioned into regenerating forest. By **2025**, the **Recovering** class expanded substantially, while active deadwood and bareland areas declined sharply.

<p align="center">
  <img src="figures/forest_state_area_chart.png" width="85%" alt="Annual Forest State Area Dynamics Chart (ha)">
  <br>
  <sub><b>(a)</b> Multi-year area trajectories of forest condition classes across Saxony-Anhalt (2018–2025).</sub>
</p>

<p align="center">
  <img src="figures/forest_state_area_table.png" width="85%" alt="Annual Forest State Area Dynamics Heatmap Table (ha)">
  <br>
  <sub><b>(b)</b> Annual area breakdown (in hectares) across forest condition categories (2018–2025).</sub>
</p>

<details>
<summary><b>Click to expand copyable area statistics table (ha)</b></summary>
<br>

| Year | Healthy (ha) | Burned (ha) | Bareland *(Pest-Induced)* (ha) | Dead trees *(Pest-Induced)* (ha) | Logging / Thinning (ha) | Recovering (ha) |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **2018** | 477,270.0 | 647.5 | 227.2 | 345.9 | 5,523.6 | 599.7 |
| **2019** | 473,532.1 | 316.2 | 1,167.2 | 2,079.7 | 5,556.1 | 1,962.5 |
| **2020** | 456,137.4 | 95.7 | 6,555.8 | 9,417.1 | 8,667.3 | 3,740.6 |
| **2021** | 448,310.7 | 63.3 | 10,192.7 | 5,894.3 | 4,396.1 | 15,756.8 |
| **2022** | 438,629.0 | 224.3 | 15,045.2 | 4,771.3 | 9,374.9 | 16,569.2 |
| **2023** | 438,278.0 | 54.5 | 14,119.5 | 3,097.9 | 5,070.3 | 23,993.6 |
| **2024** | 437,316.1 | 157.2 | 5,950.5 | 1,278.9 | 4,122.2 | 35,788.9 |
| **2025** | 437,050.3 | 128.2 | 3,135.1 | 160.9 | 3,632.6 | 40,506.7 |

</details>

### 03. Rapid Forest Damage Detection
**Near-real-time spectral anomaly monitoring | Case study in Harz Mountains, Germany | 2020–2024**

<table>
  <tr>
    <td align="center" valign="middle" width="30%">
      <img src="figures/rapid_forest_damage_airbus.png" width="200" alt="Airbus reference image and detected forest damage mask">
      <br>
      <sub><b>(a–b)</b> High-resolution Airbus imagery (04.06.2023) vs. detected damage mask.</sub>
    </td>
    <td align="center" valign="middle" width="70%">
      <img src="figures/rapid_forest_damage_detection_harz.png" width="640" alt="Detected damaged forests in the Harz Mountains, 2020–2024">
      <br>
      <sub><b>(c)</b> Multi-year detected damaged forests across the Harz Mountains (2020–2024).</sub>
    </td>
  </tr>
</table>


### Overview & Methodology
This product provides a fast, lightweight workflow for **rapid preliminary assessment of forest damage and disease** using spectral anomaly analysis on **Sentinel-2** multispectral imagery. Demonstrated over the **Harz Mountains**, the method identifies acute canopy degradation by detecting pixels that deviate significantly from local healthy forest baselines—requiring no complex supervised model training.

**Reproducibility & Code Links:**
* 🌍 **[Rapid Forest Damage Detection Script (GEE)](gee_scripts/03_rapid_forest_damage_detection/rapid_forest_damage_detection.js)**

---

#### 1. Spectral Sensitivity Analysis
To identify the most informative Sentinel-2 features, we compared mean reflectance values and vegetation indices between healthy ($\text{Mean}_h$) and damaged ($\text{Mean}_d$) forest reference pixels (identified via high-resolution Google Earth Pro imagery from June 26, 2023) using relative difference:

$$\text{RelDiff} = \frac{\text{Mean}_h - \text{Mean}_d}{\text{Mean}_h}$$

* **Spectral Bands:** Bands **B5** (Red Edge 1, `-49.7%` difference) and **B3** (Green, `-40.0%` difference) showed the highest sensitivity and sharpest visual separability between healthy and degrading canopies.
* **Vegetation Indices:** Although **GCI** (`47.0%`) and **PSSRa** (`21.4%`) exhibited notable numerical differences, visual inspection revealed lower spatial separability compared to raw spectral bands. Consequently, the detection pipeline focuses exclusively on **Bands B3 and B5**.

<table>
  <tr>
    <td align="center">
      <img src="figures/bands_hist.png" width="420" alt="Sentinel-2 Spectral Band Sensitivity">
      <br>
      <sub><b>(a)</b> Mean reflectance and relative difference across Sentinel-2 spectral bands (B3 and B5 highlighted).</sub>
    </td>
    <td align="center">
      <img src="figures/index_hist.png" width="420" alt="Vegetation Index Sensitivity">
      <br>
      <sub><b>(b)</b> Mean values and relative difference across tested vegetation indices (NDVI, NDMI, GCI, PSSRa).</sub>
    </td>
  </tr>
</table>

---

#### 2. Anomaly Detection Workflow
Once sensitive bands are selected, forest damage mapping proceeds in four automated steps within Google Earth Engine:

1. **Defining Reference Areas:** Randomly sample $n$ reference points within undisturbed, healthy forest stands to establish local baseline spectral characteristics.
2. **Sampling & Averaging:** Extract pixel values at the reference points and compute the mean healthy baseline reflectance ($V_{h_i}$) for each target band $i \in \{\text{B3}, \text{B5}\}$.
3. **Detecting Anomalous Pixels:** Flag individual pixels ($V_{p_i}$) whose reflectance deviates from the healthy forest baseline by more than a threshold coefficient $k = 10\%$ ($0.10$):

$$\text{Anomaly}_i = \begin{cases} 1, & \text{if } |V_{p_i} - V_{h_i}| > k \cdot V_{h_i} \\ 0, & \text{otherwise} \end{cases}$$

4. **Combining Multi-Band Anomalies:** To suppress false positives, intersect the binary anomaly masks across both sensitive bands so that only pixels exceeding the threshold in **B3 and B5 simultaneously** are classified as damaged forest:

$$\text{Forest}_{\text{damage}} = \prod_{i} \text{Anomaly}_i$$

---

📄 **Related Publication:** For full experimental details, see our paper:  
Drozd, S., Kussul, N., & Yailymova, H. (2025). *A Novel Approach for Rapid Detection of Forest Degradation and Diseases Through Anomaly Analysis of Sentinel-2 Spectral Data*. Proceedings of the 13th International Conference on Applied Innovations in IT (ICAIIT), April 2025. http://dx.doi.org/10.25673/119219

### 04. Aboveground Biomass Mapping
**Annual aboveground biomass density (AGBD) mapping (25 m resolution) | Saxony-Anhalt, Germany | 2018–2025**

<p align="center">
  <img src="figures/AGBD.png" width="90%" alt="Total Aboveground Biomass trajectory and spatial AGBD change (2018–2025)">
  <br>
  <sub>Total forest aboveground biomass trajectory in Saxony-Anhalt (left) and spatial AGBD comparison between 2018 and 2025 highlighting severe biomass loss in the Harz region (right).</sub>
</p>

### Overview & Methodology
Annual wall-to-wall maps of forest **Aboveground Biomass Density (AGBD, $\text{Mg/ha}$)** are generated for **2018–2025** at **25-meter spatial resolution** by combining spaceborne LiDAR measurements from **NASA GEDI** with **Google AlphaEarth Satellite Embeddings**.

* **Reference Data Collection:** High-quality GEDI L4A biomass footprints were collected across **2020–2024** spanning three adjacent German federal states—**Lower Saxony (*Niedersachsen*)**, **Saxony-Anhalt (*Sachsen-Anhalt*)**, and **Thuringia (*Thüringen*)**—to capture diverse forest structures and elevation gradients.
* **Model Training & Inference:** The regression model was trained on multi-year AlphaEarth embeddings using GEDI observations from **2020–2023**, partitioned into **5,985 training samples** and **1,999 testing samples** (~75:25 split), while **2024** observations were held out for independent temporal validation. The trained model was applied wall-to-wall across **2018–2025**, revealing a net loss of approximately **8.56 Mt** of forest biomass in Saxony-Anhalt (driven primarily by drought and bark beetle disturbances between 2018 and 2022, followed by gradual stabilization).

**Reproducibility & Code Links:**
* 🌍 **[GEDI Reference Data Collection Script (GEE)](gee_scripts/04_aboveground_biomass/01_collect_gedi_samples.js)** *(заміни на точний шлях)*
* 💻 **[AGBD Model Training & Mapping Script (GEE)](gee_scripts/04_aboveground_biomass/02_train_and_map_agbd.js)** *(заміни на точний шлях)*

---

### Validation
Model generalization across unseen years was evaluated against the independent **2024 GEDI hold-out dataset**:

* **Validation RMSE:** `43.35 Mg/ha`
* **Coefficient of Determination ($R^2$):** `0.69`

<p align="center">
  <img src="figures/agbd_validation_scatter.png" width="100%" alt="GEDI vs Predicted AGBD Validation Scatter Plot">
  <br>
  <sub>Validation scatter plot comparing GEDI reference AGBD against model-predicted AGBD for the 2024 hold-out dataset ($R^2 = 0.69$, $\text{RMSE} = 43.35\text{ Mg/ha}$).</sub>
</p>


## 📚 Related Publications

If you use the datasets, code, or geospatial products from this repository in your research, please cite our related publications:

* **Land Cover Classification (LCLU):** Drozd, S., Kussul, N., & Shelestov, A. (2025). *Assessing the Potential of Sentinel-2 Embeddings for Improved Land Use Mapping*. Springer Nature, 15th Conference on DEpendable Systems, SERvices and Technologies (DESSERT 2025), December 19–21, 2025, Athens, Greece *(in print)*. **[Preprint PDF](preprints/Springer_classification_camera.pdf)**
* **Rapid Forest Damage Detection:** Drozd, S., Kussul, N., & Yailymova, H. (2025). *A Novel Approach for Rapid Detection of Forest Degradation and Diseases Through Anomaly Analysis of Sentinel-2 Spectral Data*. Proceedings of the 13th International Conference on Applied Innovations in IT (ICAIIT), April 2025. https://doi.org
* **Forest Disturbance & Protected Areas Analysis:** Drozd, S., Kussul, N., & Shelestov, A. (2025). *Satellite-Based Analysis of Forest Damage in Ukraine’s Protected Areas*. 2025 IEEE 13th International Conference on Intelligent Data Acquisition and Advanced Computing Systems: Technology and Applications (IDAACS), Gliwice, Poland, pp. 56–60. https://doi.org
* **AGBD Recovery & Multi-Agent Modeling:** Drozd, S., Kussul, N., Shelestov, A., & Skakun, S. (2027). *Multi-Agent Explainable AI Framework for Forest Disturbance Analysis and Biomass Recovery Modeling*. In: Nalepa, J., et al. Explainable AI in Space (EASi 2026), Communications in Computer and Information Science, vol. 3107, Springer, Cham. https://doi.org/10.1007/978-3-032-36806-5_5

> *Note on Funding & Acknowledgments: Several of the publications listed above were conducted in collaboration with and supported by additional research grants and initiatives alongside ReSeDiUm. Please refer to the **Acknowledgments** section within each individual publication for complete funding details.*



