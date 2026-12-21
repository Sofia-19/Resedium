// https://code.earthengine.google.com/a3800eba29ee6014d4a38db6e1777878 
// ============================================================
// ReSeDiUm — Rapid Forest Damage Detection
// Harz Case Study
//
// Main method: Sentinel-2 B3 + B5
// Original workflow preserved.
// ============================================================


// ============================================================
// 1. STUDY AREA AND REFERENCE POINTS
// ============================================================

var harz = ee.FeatureCollection(
  'projects/ee-sofidrozd13/assets/harz'
);

var roi = harz.geometry();

// Healthy forest reference points.
var healthyForest = ee.FeatureCollection(
  'projects/ee-sofidrozd13/assets/forest'
).merge(ee.FeatureCollection(geometry10));

// Damaged forest reference points.
var damagedForest = ee.FeatureCollection(
  'projects/ee-sofidrozd13/assets/deforestation'
);

print('Healthy forest points:', healthyForest.size());
print('Damaged forest points:', damagedForest.size());

//Map.centerObject(roi, 10);

Map.addLayer(
  healthyForest,
  {color: '00AA00'},
  'Healthy forest points',
  false
);

Map.addLayer(
  damagedForest,
  {color: 'FF0000'},
  'Damaged forest points',
  false
);


// ============================================================
// 2. PARAMETERS
// ============================================================

var year = 2023;

var START = year + '-05-01';
var END = year + '-07-01';

// Original threshold: mean + 10%.
var thresholdMultiplier = 1.10;

// IMPORTANT:
// Original sampling scale was 1 m.
// Keep it here to reproduce the original calculation.
var samplingScale = 1;


// ============================================================
// 3. ORIGINAL FOREST MASK
// ============================================================

// Original JRC forest mask.
var forestMask = ee.ImageCollection('JRC/GFC2020/V2')
  .mosaic()
  .select('Map')
  .eq(1)
  .clip(roi);

// If using the LCLU classification instead,
// replace the mask above with:
//
// var forestMap = ee.Image(
//   'projects/ee-sofidrozd13/assets/sachsen_anhalt_class_maps_emb/LCLU_SachsenAnhalt_2020'
// );
//
// var forestMask = forestMap.eq(17)
//   .or(forestMap.eq(18))
//   .clip(roi);
//
// NOTE: JRC and LCLU masks are not equivalent.


// ============================================================
// 4. SENTINEL-2 CLOUD MASKING
// ============================================================

// Preserve the original Sentinel-2 collection.
var s2SR = ee.ImageCollection('COPERNICUS/S2_HARMONIZED')
  .filterDate(START, END)
  .filterBounds(harz);


// Original QA60 cloud masking.
function maskS2clouds(image) {

  var qa = image.select('QA60');

  var cloudBitMask = 1 << 10;
  var cirrusBitMask = 1 << 11;

  var mask = qa.bitwiseAnd(cloudBitMask).eq(0)
    .and(qa.bitwiseAnd(cirrusBitMask).eq(0));

  return image
    .updateMask(mask)
    .divide(10000)
    .copyProperties(image, ['system:time_start']);
}


// Original edge masking.
function maskEdges(image) {

  return image.updateMask(
    image.select('B8A').mask()
      .updateMask(image.select('B9').mask())
  );

}


// Original cloud probability masking.
function maskClouds(image) {

  var clouds = ee.Image(
    image.get('cloud_mask')
  ).select('probability');

  var isNotCloud = clouds.lt(20);

  return image.updateMask(isNotCloud);

}


// Apply original QA60 and edge masks.
var s2Masked = s2SR
  .map(maskS2clouds)
  .map(maskEdges);


// Load cloud probability collection.
var s2Clouds = ee.ImageCollection(
  'COPERNICUS/S2_CLOUD_PROBABILITY'
)
  .filterDate(START, END)
  .filterBounds(harz);


// Join original Sentinel-2 images with cloud probability.
var s2SrWithCloudMask = ee.Join.saveFirst('cloud_mask').apply({

  primary: s2Masked,

  secondary: s2Clouds,

  condition: ee.Filter.equals({
    leftField: 'system:index',
    rightField: 'system:index'
  })

});


// Create the original median composite.
var s2 = ee.ImageCollection(s2SrWithCloudMask)
  .map(maskClouds)
  .median();

print('Sentinel-2 composite:', s2);


// ============================================================
// 5. SAMPLE HEALTHY FOREST POINTS
// ============================================================

// Keep the original sampling procedure:
// B3 and B5 are sampled separately, at scale 1,
// without explicitly setting a projection.

var B3Values = s2.select('B3').sampleRegions({

  collection: healthyForest,

  scale: samplingScale,

  geometries: true

});


var B5Values = s2.select('B5').sampleRegions({

  collection: healthyForest,

  scale: samplingScale,

  geometries: true

});


// ============================================================
// 6. CALCULATE ORIGINAL MEAN VALUES
// ============================================================

var meanB3 = B3Values.reduceColumns({

  reducer: ee.Reducer.mean(),

  selectors: ['B3']

}).get('mean');


var meanB5 = B5Values.reduceColumns({

  reducer: ee.Reducer.mean(),

  selectors: ['B5']

}).get('mean');


print('Original mean B3:', meanB3);
print('Original mean B5:', meanB5);


// ============================================================
// 7. CALCULATE ORIGINAL THRESHOLDS
// ============================================================

var meanB3Image = ee.Image.constant(
  ee.Number(meanB3).multiply(thresholdMultiplier)
);

var meanB5Image = ee.Image.constant(
  ee.Number(meanB5).multiply(thresholdMultiplier)
);


print(
  'B3 threshold:',
  ee.Number(meanB3).multiply(thresholdMultiplier)
);

print(
  'B5 threshold:',
  ee.Number(meanB5).multiply(thresholdMultiplier)
);


// ============================================================
// 8. B3 AND B5 ANOMALIES
// ============================================================

// Original thresholding procedure.
var filteredB3 = s2.select('B3')
  .updateMask(s2.select('B3').gt(meanB3Image));

var filteredB5 = s2.select('B5')
  .updateMask(s2.select('B5').gt(meanB5Image));


// ============================================================
// 9. COMBINE B3 AND B5
// ============================================================

// Original combination:
// multiply B3 and B5, then apply forest mask.

var combo = filteredB3
  .multiply(filteredB5)
  .updateMask(forestMask)
  .rename('anomaly_score');


// ============================================================
// 10. DISPLAY ANOMALY MAPS
// ============================================================

// B3 anomalies.
Map.addLayer(
  filteredB3,
  {
    min: 0,
    max: 0.15,
    palette: ['FFFFCC', 'FD8D3C', '800026']
  },
  'B3 anomalies',
  false
);


// B5 anomalies.
Map.addLayer(
  filteredB5,
  {
    min: 0,
    max: 0.10,
    palette: ['FFFFCC', 'FD8D3C', '800026']
  },
  'B5 anomalies',
  false
);


// Combined B3 x B5.
Map.addLayer(
  combo,
  {
    min: 0.007,
    max: 0.012,
    palette: ["ffbe00","ff0000","9b1717"]
  },
  'Combined B3 x B5',
  true
);


// ============================================================
// 11. CREATE BINARY EXPORT
// ============================================================

// Original binary conversion.
var binaryImage = combo
  .gt(0)
  .unmask(0);


// ============================================================
// 12. COUNT ANOMALIES
// ============================================================

// Original counting scale and CRS.
var sumDef = binaryImage.reduceRegion({
  reducer: ee.Reducer.sum(),
  geometry: roi,
  scale: 100,
  crs: 'EPSG:4326',
  tileScale: 16,
  maxPixels: 1e9,
  bestEffort: true
});

print('Detected anomaly pixels:', sumDef);


// ============================================================
// 13. EXPORT BINARY MAP
// ============================================================

// Original export region and scale are preserved.
Export.image.toDrive({
  image: binaryImage.toByte().clip(geometry8),
  description: 'forest_b' + year,
  region: geometry8,
  scale: 10,
  maxPixels: 1e13

});


// ============================================================
// END OF MAIN WORKFLOW
// ============================================================


/// ======================================================
// OPTIONAL: SENSITIVITY ANALYSIS FOR OTHER SPECTRAL BANDS
// This block is commented out and does not affect the main analysis.
// To activate it, remove /* at the beginning and */ at the end.
// ======================================================



// Additional Sentinel-2 spectral bands
var otherBands = ['B2', 'B4', 'B6', 'B7', 'B8', 'B8A', 'B11', 'B12'];

// For each band:
// 1. Extract values at healthy forest sample points.
// 2. Calculate the mean value.
// 3. Define the threshold as mean + 10%.
// 4. Display pixels exceeding the threshold.

otherBands.forEach(function(band) {

  var bandValues = s2.select(band).sampleRegions({
    collection: healthyForest,
    scale: 1,
    geometries: true
  });

  var bandMean = bandValues.reduceColumns({
    reducer: ee.Reducer.mean(),
    selectors: [band]
  }).get('mean');

  var bandThreshold = ee.Number(bandMean).multiply(1.1);

  var thresholdImage = ee.Image.constant(bandThreshold);

  var filteredBand = s2.select(band)
    .updateMask(s2.select(band).gt(thresholdImage));

  print('Mean ' + band, bandMean);
  print('Threshold ' + band, bandThreshold);

  Map.addLayer(
    filteredBand,
    {
      min: 0,
      max: 0.3,
      palette: ['yellow', 'orange', 'red']
    },
    'Anomalies ' + band,
    false
  );

});



// ======================================================
// END OF OPTIONAL SENSITIVITY ANALYSIS
// ======================================================
