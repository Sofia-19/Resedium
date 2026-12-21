//https://code.earthengine.google.com/fa1b4c96a58a7c258898dad4be68c9d2
var roi = ee.FeatureCollection('WM/geoLab/geoBoundaries/600/ADM1')
  .filter(ee.Filter.eq('shapeName', 'Sachsen-Anhalt'));

var dataset = ee.Image('UMD/hansen/global_forest_change_2025_v1_13');
var treeCover2000 = dataset.select('treecover2000');

var lossYear = dataset.select('lossyear');
var lostUpTo2017_1 = lossYear.unmask(0).eq(0)//.add(lossYear.gt(17))
var lostUpTo2017_2 = lossYear.gt(17).eq(1)

var lostUpTo2017 = ee.ImageCollection([lostUpTo2017_1,lostUpTo2017_2]).mosaic()

var forestMask = ee.Image("projects/ee-sofidrozd13/assets/sachsen_anhalt_class_maps_emb/Sachsen_Anhalt_classmap_emb_2017new1").eq(18).and(lostUpTo2017)//treeCover2000.updateMask(lostUpTo2017).clip(roi);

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


// Fire detection for one year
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

// 2017 = baseline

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
// FUNCTION: TEMPORAL FEATURES UP TO CURRENT YEAR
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

  // -1 = no fire
  //  0 = fire in current year
  //  1 = fire 1 year ago
  //  2 = fire 2 years ago
  // etc.

  var yearsSinceFire = ee.Image(-1);

  var seenFire = ee.Image(0);

  for (var k = 0; k <= yearIndex; k++) {

    var fire = ee.Image(fireList[k]);

    yearsSinceFire = yearsSinceFire
      .add(1)
      .where(
        seenFire.eq(0),
        -1
      );

    yearsSinceFire = yearsSinceFire
      .where(
        fire.gte(1),
        0
      );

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
// 6. FUNCTION TO CREATE YEAR-SPECIFIC STACK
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
// YEAR-SPECIFIC STACKS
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


var features_ukr = ee.FeatureCollection("projects/forest-damage-2/assets/Sample_ukr_with_Q")

features_ukr = features_ukr.map(function(feature) {
    var damaged = ee.Number(feature.get('Damaged'));
    var newDamaged = ee.Algorithms.If(
        damaged.eq(2),
        4,//logged
        ee.Algorithms.If(
          damaged.eq(3),
          6,//recovering
          damaged
        )
      );
      return feature.set('Damaged', newDamaged);
    });


var features_de = ee.FeatureCollection("projects/forest-damage-2/assets/Sample_dam_forest_with_cos_sim_SachsenAnhalt")//.filter(ee.Filter.neq("Damaged",5))



var predictors =  [
  'A00', 'A01', 'A02', 'A03', 'A04', 'A05', 'A06', 'A07',
  'A08', 'A09', 'A10', 'A11', 'A12', 'A13', 'A14', 'A15',
  'A16', 'A17', 'A18', 'A19', 'A20', 'A21', 'A22', 'A23',
  'A24', 'A25', 'A26', 'A27', 'A28', 'A29', 'A30', 'A31',
  'A32', 'A33', 'A34', 'A35', 'A36', 'A37', 'A38', 'A39',
  'A40', 'A41', 'A42', 'A43', 'A44', 'A45', 'A46', 'A47',
  'A48', 'A49', 'A50', 'A51', 'A52', 'A53', 'A54', 'A55',
  'A56', 'A57', 'A58', 'A59', 'A60', 'A61', 'A62', 'A63',

 // 'year',
  'Dbase',
  'Delta_D',
  'max_change',
  'years_since_max',
 // "fire_current",
    "fire_history",
    "years_since_fire"
];
var target = 'Damaged'

var features = features_de.merge(features_ukr)

features=features.map(function(feature) {
  return feature.set(
    'Damaged',
    ee.Number(feature.get('Damaged')).add(1)
  );
});

// ---------Validation------------//

var classNames = ["Healthy", "Burned", "Bareland (pest- induced)", "Dead trees (pest- induced)", "Logging/ Thinning", "Recovering"]

features = features.randomColumn("random")
var train = features.filter(ee.Filter.lte("random",0.7))
var validation = features.filter(ee.Filter.gt("random",0.7))

Map.addLayer(validation)

print('Train by classes:', train.aggregate_histogram(target));
print('Validation by classes:', validation.aggregate_histogram(target));


var model_for_val = ee.Classifier.smileRandomForest(100).train({
  features: train,
  classProperty: target,
  inputProperties: predictors
});

var validated = validation.classify(model_for_val);
var valMatrix = validated.errorMatrix(target, 'classification',[1,2,3,4,5,7]);
print('Val matrix:', valMatrix);
print('Val OA:', valMatrix.accuracy());
print('Val Kappa:', valMatrix.kappa());
print('Producers accuracy:', valMatrix.producersAccuracy());
print('Consumers accuracy:', valMatrix.consumersAccuracy());

var chart = ui.Chart.array.values({
  array: valMatrix.array(),
  axis: 0,
  xLabels: classNames // Predicted
})
.setSeriesNames(classNames) // (Actual
.setChartType('Table')
.setOptions({
  title: 'Confusion Matrix (Rows: Actual, Cols: Predicted)'
});

print(chart)

//-----------------------------//

// Train model
var model = ee.Classifier.smileRandomForest(100).train({
  features: features,
  classProperty: target,
  inputProperties: predictors
});


print("Importance", model.explain().get("importance"));

// 1 - Healthy, 2 - Burned, 3 - Bareland (bark beetle), 4 - Dead trees (bark beetle), 5 - Logged, 7 - Recovering
var vis = {
  palette: ['green', 'red', 'orange', 'blue', 'yellow', 'grey', 'pink'],
  min: 1,
  max: 7
};

// Створюємо карти для кожного року й кожної моделі
function addModelMaps(stack, year) {
  var image = stack.updateMask(forestMask).clip(roi);

  var map_base = image.classify(model);

  Map.addLayer(map_base, vis, 'Forest state ' + year, false);
  
  Export.image.toDrive({
      image: map_base
        .clip(roi)
        .toByte(),
      description: 'ForestState_SachsenAnhalt_' + year,
      folder: 'ForestState_Classification_SachsenAnhalt_'+year,
      fileNamePrefix:
        'ForestState_SachsenAnhalt_' + year,
      region: roi,
      scale: 10,
      maxPixels: 1e9,
      skipEmptyTiles: true, 
      fileFormat: 'GeoTIFF',
      crs: "EPSG:25832",
        formatOptions:{
  noData:0
  }
      
    });
}

// Years
// addModelMaps(stack18, 2018);
// addModelMaps(stack20, 2020);
// addModelMaps(stack21, 2021);
// addModelMaps(stack22, 2022);
// addModelMaps(stack23, 2023);
// addModelMaps(stack24, 2024);
addModelMaps(stack25, 2025);
