// https://code.earthengine.google.com/fbdba1da5ca0590716bf6dc5d0bd3bec

var roi = ee.FeatureCollection('WM/geoLab/geoBoundaries/600/ADM1')
  .filterBounds(geometry);

var target = 'agbd';
var scale = 25;
var seed = 7;

var training = table.merge(table2).merge(table3)
  .filter(ee.Filter.lte('agbd', 500));

var validation = table4
  .filter(ee.Filter.lte('agbd', 500));

print('Training samples:', training.size());
print('Validation samples:', validation.size());

Map.addLayer(training, {}, 'Training samples');

var years = [
  '2018', '2019', '2020', '2021',
  '2022', '2023', '2024', '2025'
];

// --------------------------------------------------
// 1. Prepare predictors and train the model ONCE
// --------------------------------------------------

var embeddings = ee.ImageCollection('GOOGLE/SATELLITE_EMBEDDING/V1/ANNUAL');

var firstYearImage = embeddings
  .filterDate('2022-01-01', '2023-01-01')
  .filterBounds(roi)
  .mosaic();

var predictors = firstYearImage.bandNames();

var model = ee.Classifier.smileRandomForest({
  numberOfTrees: 100,
  seed: seed
})
  .setOutputMode('REGRESSION')
  .train({
    features: training,
    classProperty: target,
    inputProperties: predictors
  });

// --------------------------------------------------
// 2. Validation and RMSE (once)
// --------------------------------------------------

var predicted = validation.classify({
  classifier: model,
  outputName: 'agbd_predicted'
});

var calculateRmse = function(input) {
  var observed = ee.Array(input.aggregate_array('agbd'));
  var predictedValues = ee.Array(input.aggregate_array('agbd_predicted'));

  return observed.subtract(predictedValues)
    .pow(2)
    .reduce('mean', [0])
    .sqrt()
    .get([0]);
};

var rmse = calculateRmse(predicted);
print('Validation RMSE:', rmse);

var chart = ui.Chart.feature.byFeature({
  features: predicted.select(['agbd', 'agbd_predicted']),
  xProperty: 'agbd',
  yProperties: ['agbd_predicted']
})
.setChartType('ScatterChart')
.setOptions({
  title: 'Aboveground Biomass Density (Mg/Ha)',
  dataOpacity: 0.8,
  hAxis: {title: 'Observed'},
  vAxis: {title: 'Predicted'},
  legend: {position: 'right'},
  series: {
    0: {
      visibleInLegend: false,
      color: '#525252',
      pointSize: 3,
      pointShape: 'triangle'
    }
  },
  trendlines: {
    0: {
      type: 'linear',
      color: 'black',
      lineWidth: 1,
      pointSize: 0,
      labelInLegend: 'Linear Fit',
      visibleInLegend: true,
      showR2: true
    }
  },
  chartArea: {left: 50, bottom: 50, width: '50%'}
});

print(chart);

// --------------------------------------------------
// 3. Predict for each year and create export tasks
// --------------------------------------------------

var gediVis = {
  min: 0,
  max: 200,
  palette: [
    '#edf8fb',
    '#b2e2e2',
    '#66c2a4',
    '#2ca25f',
    '#006d2c'
  ],
  bands: ['agbd']
};

for (var i = 0; i < years.length; i++) {

  var year = years[i];

  var startDate = ee.Date(year + '-01-01');
  var endDate = startDate.advance(1, 'year');

  var embeddingsFiltered = embeddings
    .filterDate(startDate, endDate)
    .filterBounds(roi);

  var embeddingsProjection = ee.Image(
    embeddingsFiltered.first()
  ).select(0).projection();

  var embeddingsImage = embeddingsFiltered
    .mosaic()
    .setDefaultProjection(embeddingsProjection);

  // Predict using the already trained model
  var predictedImage = embeddingsImage.classify({
    classifier: model,
    outputName: 'agbd'
  });

  // Add map layer (hidden by default)
  Map.addLayer(
    predictedImage,
    gediVis,
    'Predicted AGBD ' + year,
    false
  );

  // Export
  Export.image.toDrive({
    image: predictedImage.clip(roi),
    description: target + year + '_emb_germany',
    folder: 'gedi_germany',
    region: roi.geometry(),
    scale: scale,
    maxPixels: 3867061106,
    formatOptions: {
      cloudOptimized: true,
      noData: 0
    }
  });

}
