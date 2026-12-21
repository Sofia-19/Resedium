// https://code.earthengine.google.com/745941dc731a58905405ab8af7503602
// ------------------------------------------------------------
// 1. USER SETTINGS
// ------------------------------------------------------------

// ROI for classification
var region = ee.FeatureCollection('WM/geoLab/geoBoundaries/600/ADM1')
  .filter(ee.Filter.eq('shapeName', 'Sachsen-Anhalt'));

var sample  = ee.FeatureCollection(
  'projects/forest-damage-2/assets/GeoBroker_training_data_2020_2025_samples'
);

// Reference data properties.
var classProperty = 'class_id';
var classNameProperty = 'class_name';
var yearProperty = 'year';
var foldProperty = 'fold';
var blockProperty = 'block_id';

// Select one spatial fold for validation.
var validationFold = 2;

// Select ONE year for classification.
var targetYear = 2025;

// Random Forest settings.
var numberOfTrees = 200;

// Output settings.
var outputScale = 10;
var outputCRS = 'EPSG:3035';

// AlphaEarth embedding collection.
var embeddingCollection = ee.ImageCollection(
  'GOOGLE/SATELLITE_EMBEDDING/V1/ANNUAL'
);


// ============================================================
// 2. ALPHAEARTH BANDS
// ============================================================

var embeddingBands = [];

for (var i = 0; i < 64; i++) {
  embeddingBands.push('A' + ('0' + i).slice(-2));
}

print('AlphaEarth bands:', embeddingBands);


// ============================================================
// 3. STUDY AREA
// ============================================================

var studyArea = region.geometry();

Map.centerObject(region, 8);

Map.addLayer(
  region.style({
    color: 'ffffff',
    fillColor: '00000000',
    width: 2
  }),
  {},
  'Saxony-Anhalt boundary'
);


// ============================================================
// 4. CHECK INPUT DATA
// ============================================================

print('Reference polygons:', sample.size());

print(
  'Polygons by year:',
  sample.aggregate_histogram(yearProperty)
);

print(
  'Polygons by class:',
  sample.aggregate_histogram(classProperty)
);

print(
  'Polygons by fold:',
  sample.aggregate_histogram(foldProperty)
);

print('Example reference feature:', sample.first());



// ============================================================
// 5. GET ALPHAEARTH IMAGE FOR A GIVEN YEAR
// ============================================================

function getAlphaEarth(year) {

  var startDate = ee.Date.fromYMD(year, 1, 1);

  var endDate = startDate.advance(1, 'year');

  var annualCollection = embeddingCollection
    .filterDate(startDate, endDate)
    .filterBounds(studyArea);

  var annualImage = annualCollection
    .select(embeddingBands)
    .mosaic();

  return annualImage;
}

// ============================================================
// 6. SAMPLE ALPHAEARTH — ONE POINT PER REFERENCE POLYGON
// ============================================================

var years = ee.List(
  sample.aggregate_array('year')
).distinct().sort().getInfo();

var sampledCollections = [];

years.forEach(function(year) {

  var yearlyPolygons = sample.filter(
    ee.Filter.eq('year', year)
  );

  // Convert each polygon into one representative point.
  // Keep all original properties, including class_id,
  // class_name, year, fold and block_id.

  var yearlyPoints = yearlyPolygons.map(function(feature) {

    var point = feature.geometry().centroid(1);

    return ee.Feature(point)
      .copyProperties(feature);

  });

  // Load AlphaEarth embeddings for the corresponding year.
  var annualImage = getAlphaEarth(year);

  // Extract exactly one pixel per reference point.
  var yearlySamples = annualImage
    .select(embeddingBands)
    .sampleRegions({
      collection: yearlyPoints,
      properties: [
        'class_id',
        'class_name',
        'year',
        'fold',
        'block_id'
      ],
      projection:"EPSG:4326",
      scale: 10,
      geometries: false,
      tileScale: 16
    });

  // Remove samples with missing values.
  yearlySamples = yearlySamples.filter(
    ee.Filter.notNull(
      embeddingBands.concat([
        'class_id',
        'year',
        'fold',
        'block_id'
      ])
    )
  );


  sampledCollections.push(yearlySamples);

});


// Merge all years.
var allSamples = ee.FeatureCollection(
  sampledCollections
).flatten();

// ============================================================
// 7. TRAIN / VALIDATION SPLIT BY EXISTING SPATIAL FOLD
// ============================================================

// One entire spatial fold is reserved for validation.
// All other folds are used for training.
//
// No random split is performed.
// No new fold or block IDs are generated.

var trainingSamples = allSamples.filter(
  ee.Filter.neq(foldProperty, validationFold)
);

var validationSamples = allSamples.filter(
  ee.Filter.eq(foldProperty, validationFold)
);

print('Validation fold:', validationFold);

print('Training samples:', trainingSamples.size());

print('Validation samples:', validationSamples.size());


// ============================================================
// 8. TRAIN RANDOM FOREST CLASSIFIER
// ============================================================

// Only the 64 AlphaEarth bands are used as predictors.
// class_id is the target variable.
// year, fold and block_id are metadata, not predictors.

var classifier = ee.Classifier.smileRandomForest({

  numberOfTrees: numberOfTrees,
  minLeafPopulation: 1,
  bagFraction: 0.7,
  seed: 42
}).train({
  features: trainingSamples,
  classProperty: classProperty,
  inputProperties: embeddingBands
});


// ============================================================
// 9. VALIDATE CLASSIFICATION
// ============================================================

var validatedSamples = validationSamples.classify(
  classifier,
  'prediction'
);

var confusionMatrix = validatedSamples.errorMatrix(
  classProperty,
  'prediction'
);

print('Confusion matrix:', confusionMatrix);

print(
  'Overall accuracy:',
  confusionMatrix.accuracy()
);

print(
  'Kappa:',
  confusionMatrix.kappa()
);

print(
  'Producer accuracy:',
  confusionMatrix.producersAccuracy()
);

print(
  'Consumer accuracy:',
  confusionMatrix.consumersAccuracy()
);


// ============================================================
// 10. CLASSIFY ONE TARGET YEAR
// ============================================================

// Only the selected target year is classified.

var targetEmbedding = getAlphaEarth(targetYear);

var rawClassification = targetEmbedding
  .select(embeddingBands)
  .classify(classifier)
  .rename('LCLU')
  .clip(studyArea);

print('Classification target year:', targetYear);


// ============================================================
// 11. CLASS COLOURS
// ============================================================

// IMPORTANT:
// Replace class IDs and palette with the actual class legend
// used in the reference data.

var classIds = [
  1, 2, 3, 4, 5,
  6, 7, 8, 9, 10,
  11, 12, 13, 14, 15,
  16, 17, 18, 19, 20
];

var classPalette = [
  'ff0900',
  'acff00',
  'b03434',
  '86572b',
  '35e7ff',
  'ffaccc',
  'ffff00',
  'ecc900',
  'ff9600',
  '686d8d',
  '8326c1',
  'cc8e46',
  '6e7c00',
  '63ffba',
  'a8d878',
  '228b22',
  '006400',
  '808080',
  '000000',
  '004cff'
];

var classificationVis = {
  min: 1,
  max: 20,
  palette: classPalette
};


// ============================================================
// 12. SALT-AND-PEPPER FILTERING
// ============================================================
// ============================================================
// SALT-AND-PEPPER FILTERING
// ReSeDiUm postprocessing.py implementation
// ============================================================


// Global filtering settings.
var filterRadius = 1;
var filterIterations = 1;


// Class-specific filtering rules.
var CLASS_RULES = {

  2:  {radius: 2, iterations: 3},  // Wheat
  3:  {radius: 2, iterations: 3},  // Rapeseed
  4:  {radius: 2, iterations: 3},  // Maize
  5:  {radius: 2, iterations: 3},  // Sugar beet
  6:  {radius: 3, iterations: 3},  // Sunflower
  7:  {radius: 2, iterations: 3},  // Oats
  8:  {radius: 2, iterations: 3},  // Barley
  9:  {radius: 2, iterations: 3},  // Rye
  10: {radius: 2, iterations: 3},  // Triticale
  11: {radius: 3, iterations: 3},  // Potato
  12: {radius: 2, iterations: 3},  // Legumes
  13: {radius: 2, iterations: 3},  // Forage mixtures
  14: {radius: 2, iterations: 3},  // Other crops

  1:  {radius: 1, iterations: 1},  // Artificial
  15: {radius: 1, iterations: 1},  // Grassland
  16: {radius: 1, iterations: 1},  // Trees
  17: {radius: 1, iterations: 1},  // Forest
  18: {radius: 1, iterations: 1},  // Damaged Forest
  19: {radius: 1, iterations: 1},  // Bareland
  20: {radius: 1, iterations: 1}   // Water

};


// ------------------------------------------------------------
// 1. GLOBAL FILTER
// ------------------------------------------------------------

// Apply the default 3x3 majority filter.
var predictionFiltered = rawClassification;

for (var i = 0; i < filterIterations; i++) {

  predictionFiltered = predictionFiltered.focalMode({
    radius: filterRadius,
    kernelType: 'square',
    units: 'pixels',
    iterations: 1

  });

}


// ------------------------------------------------------------
// 2. CLASS-SPECIFIC FILTERING
// ------------------------------------------------------------

// For each class:
// - Start from the ORIGINAL classification.
// - Apply the class-specific majority filter.
// - Replace only pixels belonging to that original class.
//
// This reproduces the Earth Engine branch of
// residium.postprocessing.filter_salt_pepper().

Object.keys(CLASS_RULES).forEach(function(classId) {

  var rule = CLASS_RULES[classId];

  var radius = rule.radius;

  var iterations = rule.iterations;

  var candidate = rawClassification;

  // Classes with radius=0 or iterations=0 are preserved.
  if (radius > 0 && iterations > 0) {

    for (var j = 0; j < iterations; j++) {

      candidate = candidate.focalMode({

        radius: radius,

        kernelType: 'square',

        units: 'pixels',

        iterations: 1

      });

    }

  }

  // Replace only pixels belonging to the original class.
  predictionFiltered = predictionFiltered.where(

    rawClassification.eq(Number(classId)),

    candidate

  );

});


// ------------------------------------------------------------
// 3. PRESERVE ORIGINAL MASK
// ------------------------------------------------------------

predictionFiltered = predictionFiltered
  .updateMask(rawClassification.mask())
  .rename('LCLU');


// ------------------------------------------------------------
// 4. KEEP ONLY VALID CLASSES
// ------------------------------------------------------------

var validClasses = [];

for (var c = 1; c <= 20; c++) {
  validClasses.push(c);
}

var validMask = predictionFiltered.remap(

  validClasses,

  validClasses.map(function() {
    return 1;
  }),

  0

);

predictionFiltered = predictionFiltered
  .updateMask(validMask);


// ------------------------------------------------------------
// 5. DISPLAY RESULTS
// ------------------------------------------------------------

Map.addLayer(
  rawClassification,
  classificationVis,
  'LCLU raw ' + targetYear,
  false
);

Map.addLayer(
  predictionFiltered,
  classificationVis,
  'LCLU filtered ' + targetYear,
  true
);


// ============================================================
// 13. EXPORT CLASSIFICATION
// ============================================================

Export.image.toDrive({

  image: predictionFiltered.toInt16(),
  description: 'LCLU_SaxonyAnhalt_' + targetYear,
  folder: 'ReSeDiUm_LCLU',
  fileNamePrefix: 'LCLU_SaxonyAnhalt_' + targetYear,
  region: studyArea,
  scale: outputScale,
  crs: outputCRS,
  maxPixels: 1e13,
  fileFormat: 'GeoTIFF',
  formatOptions: {
    cloudOptimized: true
  }

});


// ============================================================
// 14. EXPORT VALIDATION RESULTS
// ============================================================

Export.table.toDrive({
  collection: validatedSamples,
  description: 'LCLU_Validation_' + targetYear,
  folder: 'ReSeDiUm_LCLU',
  fileNamePrefix: 'LCLU_Validation_' + targetYear,
  fileFormat: 'CSV'
});
