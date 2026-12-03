export const INCIDENTS_URL =
  "https://services9.arcgis.com/RHVPKKiFTONKtxq3/arcgis/rest/services/USA_Wildfires_v1/FeatureServer/0/query?where=1%3D1&outFields=*&f=geojson";

export const PERIMETERS_SERVICE_URL =
  "https://services3.arcgis.com/T4QMspbfLg3qTGWY/arcgis/rest/services/WFIGS_Interagency_Perimeters_YearToDate/FeatureServer/0";

export async function getPerimetersForExtent(bounds) {
  const south = bounds.getSouth();
  const west = bounds.getWest();
  const north = bounds.getNorth();
  const east = bounds.getEast();

  const geometry = `${west},${south},${east},${north}`;

  const url =
    `${PERIMETERS_SERVICE_URL}/query` +
    `?geometry=${geometry}` +
    "&geometryType=esriGeometryEnvelope" +
    "&inSR=4326" +
    "&spatialRel=esriSpatialRelIntersects" +
    "&returnGeometry=true" +
    "&outFields=*" +
    "&f=json";

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(
      `Perimeter request failed: ${response.status}`
    );
  }

  return await response.json();
}