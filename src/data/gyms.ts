// ==========================================
// Nature GO — Gym Locations
// Real Dutch public buildings as gym battlegrounds
// ==========================================

export interface Gym {
  id: string;
  name: string;
  type:
    | "library"
    | "station"
    | "museum"
    | "townhall"
    | "school"
    | "hospital"
    | "church"
    | "sport"
    | "mall";
  lat: number;
  lng: number;
  level: number; // 1-10, affects difficulty
}

const GYM_EMOJI: Record<Gym["type"], string> = {
  library: "📚",
  station: "🚉",
  museum: "🏛️",
  townhall: "🏫",
  school: "🎒",
  hospital: "🏥",
  church: "⛪",
  sport: "⚽",
  mall: "🛒",
};

export function getGymEmoji(type: Gym["type"]): string {
  return GYM_EMOJI[type] ?? "🏢";
}

// 30 gyms spread across Dutch cities — real public building coordinates
export const GYMS: Gym[] = [
  // — Apeldoorn —
  {
    id: "gym_apl_1",
    name: "CODA Museum",
    type: "museum",
    lat: 52.2108,
    lng: 5.9593,
    level: 5,
  },
  {
    id: "gym_apl_2",
    name: "Bibliotheek Apeldoorn",
    type: "library",
    lat: 52.2119,
    lng: 5.9606,
    level: 3,
  },
  {
    id: "gym_apl_3",
    name: "Stadhuis Apeldoorn",
    type: "townhall",
    lat: 52.2126,
    lng: 5.9648,
    level: 7,
  },
  {
    id: "gym_apl_4",
    name: "Omnisport Apeldoorn",
    type: "sport",
    lat: 52.2023,
    lng: 5.9553,
    level: 6,
  },
  {
    id: "gym_apl_5",
    name: "Station Apeldoorn",
    type: "station",
    lat: 52.2099,
    lng: 5.9685,
    level: 4,
  },
  // — Apeldoorn Extra —
  {
    id: "gym_apl_6",
    name: "Grote Kerk Apeldoorn",
    type: "church",
    lat: 52.2115,
    lng: 5.9629,
    level: 5,
  },
  {
    id: "gym_apl_7",
    name: "Paleis Het Loo",
    type: "museum",
    lat: 52.234,
    lng: 5.9453,
    level: 9,
  },
  {
    id: "gym_apl_8",
    name: "Park Berg en Bos",
    type: "sport",
    lat: 52.2178,
    lng: 5.9381,
    level: 6,
  },
  {
    id: "gym_apl_9",
    name: "Gelre Ziekenhuizen",
    type: "hospital",
    lat: 52.2077,
    lng: 5.9731,
    level: 4,
  },
  {
    id: "gym_apl_10",
    name: "Markthof Apeldoorn",
    type: "mall",
    lat: 52.2128,
    lng: 5.9585,
    level: 3,
  },
  {
    id: "gym_apl_11",
    name: "De Vlieger School",
    type: "school",
    lat: 52.2165,
    lng: 5.9707,
    level: 2,
  },
  {
    id: "gym_apl_12",
    name: "Apenheul",
    type: "sport",
    lat: 52.2135,
    lng: 5.9295,
    level: 8,
  },
  {
    id: "gym_apl_13",
    name: "Orpheus Theater",
    type: "museum",
    lat: 52.2105,
    lng: 5.965,
    level: 5,
  },
  {
    id: "gym_apl_14",
    name: "Station Ossenveld",
    type: "station",
    lat: 52.1985,
    lng: 5.9842,
    level: 3,
  },

  // — Amsterdam —
  {
    id: "gym_ams_1",
    name: "Rijksmuseum",
    type: "museum",
    lat: 52.36,
    lng: 4.8852,
    level: 10,
  },
  {
    id: "gym_ams_2",
    name: "Amsterdam Centraal",
    type: "station",
    lat: 52.3791,
    lng: 4.9003,
    level: 8,
  },
  {
    id: "gym_ams_3",
    name: "OBA Oosterdok",
    type: "library",
    lat: 52.3764,
    lng: 4.9078,
    level: 5,
  },
  {
    id: "gym_ams_4",
    name: "Vondelpark Pavilion",
    type: "sport",
    lat: 52.358,
    lng: 4.8688,
    level: 4,
  },

  // — Utrecht —
  {
    id: "gym_utr_1",
    name: "Domtoren",
    type: "church",
    lat: 52.0907,
    lng: 5.1214,
    level: 9,
  },
  {
    id: "gym_utr_2",
    name: "Utrecht Centraal",
    type: "station",
    lat: 52.0894,
    lng: 5.1101,
    level: 7,
  },
  {
    id: "gym_utr_3",
    name: "Bibliotheek Utrecht",
    type: "library",
    lat: 52.0884,
    lng: 5.1135,
    level: 4,
  },
  {
    id: "gym_utr_4",
    name: "TivoliVredenburg",
    type: "museum",
    lat: 52.092,
    lng: 5.1131,
    level: 6,
  },

  // — Rotterdam —
  {
    id: "gym_rot_1",
    name: "Markthal Rotterdam",
    type: "mall",
    lat: 51.92,
    lng: 4.4868,
    level: 8,
  },
  {
    id: "gym_rot_2",
    name: "Museum Boijmans",
    type: "museum",
    lat: 51.9142,
    lng: 4.4722,
    level: 7,
  },
  {
    id: "gym_rot_3",
    name: "Rotterdam Centraal",
    type: "station",
    lat: 51.9244,
    lng: 4.469,
    level: 6,
  },
  {
    id: "gym_rot_4",
    name: "Erasmus MC",
    type: "hospital",
    lat: 51.9108,
    lng: 4.4688,
    level: 5,
  },

  // — Den Haag —
  {
    id: "gym_dh_1",
    name: "Binnenhof",
    type: "townhall",
    lat: 52.0796,
    lng: 4.3133,
    level: 10,
  },
  {
    id: "gym_dh_2",
    name: "Mauritshuis",
    type: "museum",
    lat: 52.0804,
    lng: 4.3142,
    level: 8,
  },
  {
    id: "gym_dh_3",
    name: "Den Haag Centraal",
    type: "station",
    lat: 52.081,
    lng: 4.3249,
    level: 5,
  },

  // — Arnhem —
  {
    id: "gym_arn_1",
    name: "Openluchtmuseum",
    type: "museum",
    lat: 52.002,
    lng: 5.9177,
    level: 7,
  },
  {
    id: "gym_arn_2",
    name: "Station Arnhem",
    type: "station",
    lat: 51.9845,
    lng: 5.9014,
    level: 6,
  },
  {
    id: "gym_arn_3",
    name: "Gelredome",
    type: "sport",
    lat: 51.9631,
    lng: 5.8936,
    level: 8,
  },

  // — Zwolle —
  {
    id: "gym_zwo_1",
    name: "Museum de Fundatie",
    type: "museum",
    lat: 52.5107,
    lng: 6.0956,
    level: 6,
  },
  {
    id: "gym_zwo_2",
    name: "Station Zwolle",
    type: "station",
    lat: 52.5063,
    lng: 6.0914,
    level: 5,
  },

  // — Deventer —
  {
    id: "gym_dev_1",
    name: "Speelgoedmuseum",
    type: "museum",
    lat: 52.2542,
    lng: 6.1561,
    level: 4,
  },
  {
    id: "gym_dev_2",
    name: "Lebuïnuskerk",
    type: "church",
    lat: 52.2538,
    lng: 6.1602,
    level: 6,
  },

  // — Amersfoort —
  {
    id: "gym_amf_1",
    name: "Koppelpoort",
    type: "museum",
    lat: 52.1552,
    lng: 5.384,
    level: 7,
  },
  {
    id: "gym_amf_2",
    name: "Station Amersfoort",
    type: "station",
    lat: 52.1534,
    lng: 5.3753,
    level: 5,
  },
  {
    id: "gym_amf_3",
    name: "De Flint",
    type: "sport",
    lat: 52.156,
    lng: 5.3911,
    level: 4,
  },
];

// ---- Haversine distance (meters) ----
function haversineM(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/**
 * Return gyms within `radiusM` meters of the user's location.
 */
export function getGymsNear(
  lat: number,
  lng: number,
  radiusM: number = 2000,
): Gym[] {
  return GYMS.filter((g) => haversineM(lat, lng, g.lat, g.lng) <= radiusM);
}
