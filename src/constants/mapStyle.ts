// ==========================================
// Nature GO — Simplified Terrain Map Styling
// Uses Google Maps terrain + custom styling
// Green grass, dark green forests, blue water, gray buildings
// ALL labels hidden for clean game look
// ==========================================

export const MAP_STYLE_NATUREGO = [
  // ---- Landscape: bright vivid green (grass/fields) ----
  {
    featureType: "landscape.natural",
    elementType: "geometry.fill",
    stylers: [{ color: "#4CAF50" }], // bright grass green
  },
  {
    featureType: "landscape.natural.terrain",
    elementType: "geometry.fill",
    stylers: [{ color: "#388E3C" }], // darker green for terrain/elevation
  },
  {
    featureType: "landscape.natural.landcover",
    elementType: "geometry.fill",
    stylers: [{ color: "#2E7D32" }], // dark green for forests & dense vegetation
  },
  {
    featureType: "landscape.man_made",
    elementType: "geometry.fill",
    stylers: [{ color: "#546E7A" }], // blue-gray for man-made areas
  },

  // ---- Water: vivid blue ----
  {
    featureType: "water",
    elementType: "geometry.fill",
    stylers: [{ color: "#2196F3" }], // bright blue
  },
  {
    featureType: "water",
    elementType: "labels",
    stylers: [{ visibility: "off" }],
  },

  // ---- Parks: lighter green to stand out from base ----
  {
    featureType: "poi.park",
    elementType: "geometry.fill",
    stylers: [{ color: "#66BB6A" }], // light fresh green
  },
  {
    featureType: "poi.park",
    elementType: "labels",
    stylers: [{ visibility: "off" }],
  },

  // ---- Hide ALL POI ----
  {
    featureType: "poi",
    elementType: "labels",
    stylers: [{ visibility: "off" }],
  },
  {
    featureType: "poi.business",
    stylers: [{ visibility: "off" }],
  },
  {
    featureType: "poi.attraction",
    stylers: [{ visibility: "off" }],
  },
  {
    featureType: "poi.medical",
    stylers: [{ visibility: "off" }],
  },
  {
    featureType: "poi.place_of_worship",
    stylers: [{ visibility: "off" }],
  },
  {
    featureType: "poi.school",
    stylers: [{ visibility: "off" }],
  },
  {
    featureType: "poi.sports_complex",
    stylers: [{ visibility: "off" }],
  },
  {
    featureType: "poi.government",
    stylers: [{ visibility: "off" }],
  },

  // ---- Roads: subtle gray, no labels ----
  {
    featureType: "road.highway",
    elementType: "geometry.fill",
    stylers: [{ color: "#BDBDBD" }], // light gray
  },
  {
    featureType: "road.highway",
    elementType: "geometry.stroke",
    stylers: [{ color: "#9E9E9E" }],
  },
  {
    featureType: "road.arterial",
    elementType: "geometry.fill",
    stylers: [{ color: "#CFD8DC" }],
  },
  {
    featureType: "road.arterial",
    elementType: "geometry.stroke",
    stylers: [{ color: "#B0BEC5" }],
  },
  {
    featureType: "road.local",
    elementType: "geometry.fill",
    stylers: [{ color: "#E0E0E0" }], // very light gray
  },
  {
    featureType: "road.local",
    elementType: "geometry.stroke",
    stylers: [{ color: "#BDBDBD" }],
  },
  // Hide ALL road labels (street names)
  {
    featureType: "road",
    elementType: "labels",
    stylers: [{ visibility: "off" }],
  },

  // ---- Buildings: medium gray blocks ----
  {
    featureType: "building",
    elementType: "geometry.fill",
    stylers: [{ color: "#9E9E9E" }], // medium gray
  },
  {
    featureType: "building",
    elementType: "geometry.stroke",
    stylers: [{ color: "#757575" }], // darker outline
  },

  // ---- Transit: hidden ----
  {
    featureType: "transit",
    stylers: [{ visibility: "off" }],
  },

  // ---- Administrative & all other labels: hidden ----
  {
    featureType: "administrative",
    elementType: "labels",
    stylers: [{ visibility: "off" }],
  },
  {
    featureType: "administrative",
    elementType: "geometry",
    stylers: [{ visibility: "off" }],
  },
];
