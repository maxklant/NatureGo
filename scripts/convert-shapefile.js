/**
 * NatureGo — Shapefile Converter
 * Converts shapefiles/bomen_openbare_ruimte.shp (Dutch RD New, EPSG:28992)
 * to WGS84 (lat/lng) and writes assets/data/trees-geo.json.
 *
 * Run: node scripts/convert-shapefile.js
 */

const shapefile = require("shapefile");
const proj4 = require("proj4");
const fs = require("fs");
const path = require("path");

// EPSG:28992 — Dutch RD New projection
const RD_NEW =
  "+proj=sterea +lat_0=52.15616055555555 +lon_0=5.38763888888889 " +
  "+k=0.9999079 +x_0=155000 +y_0=463000 +ellps=bessel " +
  "+towgs84=565.417,50.3319,465.552,-0.398957,0.343988,-1.8774,4.0725 " +
  "+units=m +no_defs";
const WGS84 = "+proj=longlat +datum=WGS84 +no_defs";

const converter = proj4(RD_NEW, WGS84);

const SHP_PATH = path.join(
  __dirname,
  "..",
  "shapefiles",
  "bomen_openbare_ruimte.shp",
);
const DBF_PATH = path.join(
  __dirname,
  "..",
  "shapefiles",
  "bomen_openbare_ruimte.dbf",
);
const OUT_DIR = path.join(__dirname, "..", "assets", "data");
const OUT_PATH = path.join(OUT_DIR, "trees-geo.json");

/**
 * Tile key: two decimal places of lat/lng ≈ 1.1 km × 0.7 km cell in Netherlands.
 * This lets the app load only tiles within ~1 tile radius of the player.
 */
function tileKey(lat, lng) {
  return `${Math.floor(lat * 100)}_${Math.floor(lng * 100)}`;
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });

  // Build species dictionary to avoid repeating long strings
  const speciesDict = [];
  const speciesIndex = {};

  const tiles = {};
  let total = 0;
  let skipped = 0;

  const source = await shapefile.open(SHP_PATH, DBF_PATH, {
    encoding: "utf-8",
  });

  while (true) {
    const result = await source.read();
    if (result.done) break;

    const { geometry, properties } = result.value;
    total++;

    if (!geometry || geometry.type !== "Point") {
      skipped++;
      continue;
    }

    const [x, y] = geometry.coordinates;
    const [lng, lat] = converter.forward([x, y]);

    // Basic sanity check — Netherlands bounding box
    if (lat < 50.5 || lat > 53.7 || lng < 3.2 || lng > 7.3) {
      skipped++;
      continue;
    }

    // Species: use only the genus (first word of scientific name) to keep dict small
    const rawSpecies = (
      properties.boomsoort ||
      properties.BOOMSOORT ||
      ""
    ).trim();
    const genus = rawSpecies.split(" ")[0] || "Unknown";

    if (!(genus in speciesIndex)) {
      speciesIndex[genus] = speciesDict.length;
      speciesDict.push(genus);
    }
    const sIdx = speciesIndex[genus];

    // Store as compact [lat4dp, lng4dp, speciesIdx]
    const lat4 = parseFloat(lat.toFixed(4));
    const lng4 = parseFloat(lng.toFixed(4));

    const key = tileKey(lat4, lng4);
    if (!tiles[key]) tiles[key] = [];
    tiles[key].push([lat4, lng4, sIdx]);
  }

  const output = { tiles, species: speciesDict };
  fs.writeFileSync(OUT_PATH, JSON.stringify(output));

  const tileCount = Object.keys(tiles).length;
  const treesOut = Object.values(tiles).reduce((s, arr) => s + arr.length, 0);
  console.log(
    `✅  ${treesOut} trees in ${tileCount} tiles (${skipped} skipped) → ${OUT_PATH}`,
  );
  console.log(`    Species in dict: ${speciesDict.length}`);
  console.log(
    `    File size: ${(fs.statSync(OUT_PATH).size / 1024).toFixed(1)} KB`,
  );
  // Sample
  const firstKey = Object.keys(tiles)[0];
  console.log(
    `    Sample tile [${firstKey}]: ${JSON.stringify(tiles[firstKey][0])} → species: ${speciesDict[tiles[firstKey][0][2]]}`,
  );
}

main().catch((err) => {
  console.error("❌  Conversion failed:", err);
  process.exit(1);
});
