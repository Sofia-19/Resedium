// https://code.earthengine.google.com/e6daf73239765f0130a3d96fb2944f46
// 0 - Undamaged, 1 - Burned, 2 - bareland (insecten), 3 - Dead trees (insecten), 4 - Logged, 5 - other (n\a), 6 - Recovering


var roi = ee.FeatureCollection('WM/geoLab/geoBoundaries/600/ADM1').filter(ee.Filter.eq("shapeName", "Sachsen-Anhalt"));

var dataset = ee.Image('UMD/hansen/global_forest_change_2025_v1_13');

// 2. Select the baseline tree-cover layer (tree cover in 2000).
var treeCover2000 = dataset.select('treecover2000');

// 3. Select the forest-loss year layer. Pixel values encode the year of loss: 1 = 2001, ..., 17 = 2017, etc.
var lossYear = dataset.select('lossyear');
// 4. Create a forest-loss mask for areas where loss occurred from 2001 through 2017 (inclusive; values <= 17).
// .and(lossYear.gt(0)) ensures that only pixels with an actual recorded loss are included.
var lostUpTo2017_1 = lossYear.unmask(0).eq(0)//.add(lossYear.gt(17))
var lostUpTo2017_2 = lossYear.gt(17).eq(1)

var lostUpTo2017 = ee.ImageCollection([lostUpTo2017_1,lostUpTo2017_2]).mosaic()

var resedium_class_map_2017 = ee.Image("projects/ee-sofidrozd13/assets/sachsen_anhalt_class_maps_emb/Sachsen_Anhalt_classmap_emb_2017new1")

// 5. Update the baseline forest mask by excluding areas where forest loss occurred up to and including 2017.
var forestMask = resedium_class_map_2017.eq(18).and(lostUpTo2017)//treeCover2000.updateMask(lostUpTo2017).clip(roi);

// SENTINEL-2

function maskS2clouds(image) {
  var qa = image.select('QA60');

  // Bits 10 and 11 are clouds and cirrus, respectively.
  var cloudBitMask = 1 << 10;
  var cirrusBitMask = 1 << 11;

  // Both flags should be set to zero, indicating clear conditions.
  var mask = qa.bitwiseAnd(cloudBitMask).eq(0)
      .and(qa.bitwiseAnd(cirrusBitMask).eq(0));

  return image.updateMask(mask).divide(10000);
}

var vis = {
  min: 0.0,
  max: 0.1,
  bands: ['B4', 'B3', 'B2'],
};

function getS2(year) {
  return ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED')
    .filterDate(
      year + '-05-01',
      year + '-07-30'
    )
    .filterBounds(roi)
    .filter(
      ee.Filter.lte('CLOUDY_PIXEL_PERCENTAGE', 20)
    )
    .map(maskS2clouds).select(["B2", "B3", "B4"])
    .median()
    .clip(roi);
}


// =====================================================
// Sentinel-2 composites for the selected years.
// =====================================================
var s2_17 = getS2(2017);
var s2_20 = getS2(2020);
var s2_21 = getS2(2018);
var s2_22 = getS2(2019);
var s2_23 = getS2(2023);
var s2_24 = getS2(2024);
var s2_25 = getS2(2025);
Map.addLayer( s2_17.updateMask(forestMask), vis, 'S2 2017', false);
Map.addLayer( s2_20.updateMask(forestMask), vis, 'S2 2020', false);
Map.addLayer( s2_21.updateMask(forestMask), vis, 'S2 2018', false);
Map.addLayer( s2_22.updateMask(forestMask), vis, 'S2 2019', false);
Map.addLayer( s2_23.updateMask(forestMask), vis, 'S2 2023', false);
Map.addLayer( s2_24.updateMask(forestMask), vis, 'S2 2024', false);
Map.addLayer( s2_25.updateMask(forestMask), vis, 'S2 2025', false);

var firms = ee.ImageCollection('FIRMS')
  .filterBounds(roi)    .filterDate(
      "2018-01-01",
      "2021-01-01"
    )
    .select('T21')
    .max().clip(roi);


Map.addLayer( firms,null,'fire',0)

var sample2020 = Undamaged
  .merge(bareland_insecten)
  .merge(dead_trees_insecten)
  .merge(Logged)

var sample2025 = Recovering.merge(Undamaged25).merge(bareland_insecten_2025)


// =====================================================
// 2. ALPHAEARTH EMBEDDINGS
// =====================================================

function getEmbedding(year) {
  return ee.ImageCollection(
    'GOOGLE/SATELLITE_EMBEDDING/V1/ANNUAL'
  )
    .filter(ee.Filter.date(
      year + '-01-01',
      (year + 1) + '-01-01'
    ))
    .filter(ee.Filter.bounds(roi))
    .median()
    .clip(roi);
}
var emb17 = getEmbedding(2017);
var emb18 = getEmbedding(2018);
var emb19 = getEmbedding(2019);
var emb20 = getEmbedding(2020);
var emb21 = getEmbedding(2021);
var emb22 = getEmbedding(2022);
var emb23 = getEmbedding(2023);
var emb24 = getEmbedding(2024);
var emb25 = getEmbedding(2025);


// =====================================================
// 3. COSINE DISTANCE FROM 2017 BASELINE
// =====================================================

function cosineDistance(img1, img2, name) {

  var dotProduct = img1
    .multiply(img2)
    .reduce(ee.Reducer.sum());

  var magnitude1 = img1
    .pow(2)
    .reduce(ee.Reducer.sum())
    .sqrt();

  var magnitude2 = img2
    .pow(2)
    .reduce(ee.Reducer.sum())
    .sqrt();

  return ee.Image(1)
    .subtract(
      dotProduct.divide(
        magnitude1.multiply(magnitude2)
      )
    )
    .rename(name);
}

var Dbase_17 = ee.Image(0).rename('Dbase_17');

var Dbase_18 = cosineDistance(
  emb17, emb18, 'Dbase_18'
);

var Dbase_19 = cosineDistance(
  emb17, emb19, 'Dbase_19'
);

var Dbase_20 = cosineDistance(
  emb17, emb20, 'Dbase_20'
);

var Dbase_21 = cosineDistance(
  emb17, emb21, 'Dbase_21'
);

var Dbase_22 = cosineDistance(
  emb17, emb22, 'Dbase_22'
);

var Dbase_23 = cosineDistance(
  emb17, emb23, 'Dbase_23'
);

var Dbase_24 = cosineDistance(
  emb17, emb24, 'Dbase_24'
);

var Dbase_25 = cosineDistance(
  emb17, emb25, 'Dbase_25'
);


// =====================================================
// 4. FIRMS FIRE DATA
// =====================================================

var firms = ee.ImageCollection('FIRMS')
  .filterBounds(roi);


// Retrieve the fire-detection layer for a given year.
function getFireYear(year) {

  var fire = firms
    .filterDate(
      year + '-01-01',
      (year + 1) + '-01-01'
    )
    .select('T21')
    .max();

  return fire
  //  .gt(0)
    .rename('fire_' + year)
    .unmask(0)
    .clip(roi);
}

var fire17 = getFireYear(2017);
var fire18 = getFireYear(2018);
var fire19 = getFireYear(2019);
var fire20 = getFireYear(2020);
var fire21 = getFireYear(2021);
var fire22 = getFireYear(2022);
var fire23 = getFireYear(2023);
var fire24 = getFireYear(2024);
var fire25 = getFireYear(2025);


// =====================================================
// 5. TEMPORAL FEATURES 2017–2025
// =====================================================

// 2017 is used as the baseline year.

var dbaseList = [
  Dbase_17,
  Dbase_18,
  Dbase_19,
  Dbase_20,
  Dbase_21,
  Dbase_22,
  Dbase_23,
  Dbase_24,
  Dbase_25
];

var fireList = [
  fire17,
  fire18,
  fire19,
  fire20,
  fire21,
  fire22,
  fire23,
  fire24,
  fire25
];


// =====================================================
// FUNCTION: CALCULATE TEMPORAL FEATURES UP TO THE TARGET YEAR
// =====================================================

function getTemporalFeatures(yearIndex) {

  // ---------------------------------
  // Dbase
  // ---------------------------------

  var currentD = ee.Image(dbaseList[yearIndex]);

  // Delta_D
  var deltaD;

  if (yearIndex === 0) {
    deltaD = ee.Image(0);
  } else {
    deltaD = currentD
      .subtract(dbaseList[yearIndex - 1]);
  }

  deltaD = deltaD.rename('Delta_D');


  // ---------------------------------
  // max_change
  // ---------------------------------

  var maxChange = ee.Image(dbaseList[0]);

  // ---------------------------------
  // years_since_max
  // ---------------------------------

  // 0 = the maximum occurs in the current year.
  // 1 = the maximum occurred one year ago.
  // 2 = the maximum occurred two years ago.
  //
  // If the maximum value occurs in multiple years,
  // the most recent year is selected.

  var yearsSinceMax = ee.Image(0);

  for (var i = 1; i <= yearIndex; i++) {

    var d = ee.Image(dbaseList[i]);

    yearsSinceMax = yearsSinceMax
      .add(1)
      .where(
        d.gte(maxChange),
        0
      );

    maxChange = maxChange.max(d);
  }

  maxChange = maxChange.rename('max_change');
  yearsSinceMax = yearsSinceMax.rename('years_since_max');


  // ---------------------------------
  // fire_history
  // ---------------------------------

  // Maximum T21 value from 2017
  // through the current year.

  var fireHistory = ee.Image(fireList[0]);

  for (var j = 1; j <= yearIndex; j++) {

    fireHistory = fireHistory.max(
      fireList[j]
    );
  }

  fireHistory = fireHistory.rename(
    'fire_history'
  );


  // ---------------------------------
  // years_since_fire
  // ---------------------------------

  // -1 = no fire detected.
  //  0 = fire detected in the current year.
  //  1 = fire detected one year ago.
  //  2 = fire detected two years ago.
  // etc.

  var yearsSinceFire = ee.Image(-1);

  var seenFire = ee.Image(0);

  for (var k = 0; k <= yearIndex; k++) {

    var fire = ee.Image(fireList[k]);

    // If a fire was detected in an earlier year,
    // increase the elapsed time by one year.
    yearsSinceFire = yearsSinceFire
      .add(1)
      .where(
        seenFire.eq(0),
        -1
      );

    // If a fire is detected in the current year,
    // age = 0
    yearsSinceFire = yearsSinceFire
      .where(
        fire.gte(1),
        0
      );

    // Record that a fire has occurred.
    seenFire = seenFire
      .or(fire.gte(1));
  }

  yearsSinceFire = yearsSinceFire.rename(
    'years_since_fire'
  );


  // ---------------------------------
  // Return
  // ---------------------------------

  return ee.Image.cat([
    deltaD,
    maxChange,
    yearsSinceMax,
    fireHistory,
    yearsSinceFire
  ]);
}


// =====================================================
// 6. TEMPORAL FEATURES FOR EACH YEAR
// =====================================================

var temporal17 = getTemporalFeatures(0);
var temporal18 = getTemporalFeatures(1);
var temporal19 = getTemporalFeatures(2);
var temporal20 = getTemporalFeatures(3);
var temporal21 = getTemporalFeatures(4);
var temporal22 = getTemporalFeatures(5);
var temporal23 = getTemporalFeatures(6);
var temporal24 = getTemporalFeatures(7);
var temporal25 = getTemporalFeatures(8);


// =====================================================
// 7. OPTIONAL CHECK
// =====================================================

// print('Temporal 2017:', temporal17);
// print('Temporal 2021:', temporal21);
// print('Temporal 2025:', temporal25);


// =====================================================
// 7. FUNCTION TO CREATE A YEAR-SPECIFIC STACK
// =====================================================

function makeStack(year, embedding, Dbase, temporal) {

  var yearBand = ee.Image.constant(year)
    .rename('year');

  return embedding
    .addBands(yearBand)
    .addBands(Dbase.rename('Dbase'))
    .addBands(temporal);
}


// =====================================================
// CREATE YEAR-SPECIFIC STACKS
// =====================================================

var stack17 = makeStack(2017, emb17, Dbase_17, temporal17);
var stack18 = makeStack(2018, emb18, Dbase_18, temporal18);
var stack19 = makeStack(2019, emb19, Dbase_19, temporal19);
var stack20 = makeStack(2020, emb20, Dbase_20, temporal20);
var stack21 = makeStack(2021, emb21, Dbase_21, temporal21);
var stack22 = makeStack(2022, emb22, Dbase_22, temporal22);
var stack23 = makeStack(2023, emb23, Dbase_23, temporal23);
var stack24 = makeStack(2024, emb24, Dbase_24, temporal24);
var stack25 = makeStack(2025, emb25, Dbase_25, temporal25);

// =====================================================
// 8. GENERATE TRAINING FEATURES
// =====================================================

var features2020 = stack20.sampleRegions({
    collection: sample2020,
    geometries: true,
    scale:10,
    projection:"EPSG:25832",
    properties: [
      'Damaged'    ]
  });

var features2025 = stack25.sampleRegions({
    collection: sample2025,
    geometries: true,
    scale:10,
    projection:"EPSG:25832",
    properties: [
      'Damaged'    ]
  });

var features = features2020.merge(features2025)
// ==================================================
// CHECK
// ==================================================

print('First feature:', features.first());
print('Number of samples:', features.size());
Export.table.toAsset({
  collection:features,
  description:"Sample_dam_forest_with_cos_sim_SachsenAnhalt",
  assetId: "Sample_dam_forest_with_cos_sim_SachsenAnhalt"
})

Map.addLayer(sample2020, null, "sample 2020")
Map.addLayer(features, null, "features")
