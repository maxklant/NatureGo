// ==========================================
// Nature GO — PlantNet API Service
// ==========================================
// PlantNet API docs: https://my.plantnet.org/doc

const PLANTNET_API_URL = "https://my-api.plantnet.org/v2";
const API_KEY = process.env.EXPO_PUBLIC_PLANTNET_API_KEY ?? "";

// ---- Types ----

export interface PlantNetIdentification {
  score: number;
  species: {
    scientificNameWithoutAuthor: string;
    scientificNameAuthorship: string;
    scientificName: string;
    genus: {
      scientificNameWithoutAuthor: string;
      scientificName: string;
    };
    family: {
      scientificNameWithoutAuthor: string;
      scientificName: string;
    };
    commonNames: string[];
  };
  gbif?: {
    id: string;
  };
  images?: Array<{
    url: { o: string; m: string; s: string };
    citation: string;
    organ: string;
  }>;
}

export interface PlantNetResult {
  query: {
    project: string;
    images: string[];
    organs: string[];
  };
  language: string;
  preferedReferential: string;
  bestMatch: string;
  results: PlantNetIdentification[];
  remainingIdentificationRequests: number;
}

export interface PlantInfo {
  scientificName: string;
  commonNames: string[];
  family: string;
  genus: string;
  imageUrl: string | null;
  confidence: number;
}

// ---- API Functions ----

/**
 * Identify a plant from an image URI using PlantNet API.
 * @param imageUri - Local image URI (e.g. from camera)
 * @param organs - Plant organ in the image: 'leaf', 'flower', 'fruit', 'bark', 'auto'
 */
export async function identifyPlant(
  imageUri: string,
  organs: string = "auto",
): Promise<PlantInfo | null> {
  if (!API_KEY || API_KEY === "YOUR_PLANTNET_API_KEY_HERE") {
    console.warn(
      "[PlantNet] No API key configured. Set EXPO_PUBLIC_PLANTNET_API_KEY in .env",
    );
    return null;
  }

  try {
    const formData = new FormData();
    const filename = imageUri.split("/").pop() ?? "photo.jpg";
    const match = /\.(\w+)$/.exec(filename);
    const type = match ? `image/${match[1]}` : "image/jpeg";

    formData.append("images", {
      uri: imageUri,
      name: filename,
      type,
    } as any);
    formData.append("organs", organs);

    const url = `${PLANTNET_API_URL}/identify/all?include-related-images=true&no-reject=false&nb-results=5&lang=en&type=kt&api-key=${API_KEY}`;

    const response = await fetch(url, {
      method: "POST",
      body: formData,
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.warn("[PlantNet] API error:", response.status, errorText);
      return null;
    }

    const data: PlantNetResult = await response.json();

    if (data.results.length === 0) {
      return null;
    }

    const best = data.results[0];
    return {
      scientificName: best.species.scientificNameWithoutAuthor,
      commonNames: best.species.commonNames,
      family: best.species.family.scientificNameWithoutAuthor,
      genus: best.species.genus.scientificNameWithoutAuthor,
      imageUrl: best.images?.[0]?.url?.m ?? null,
      confidence: best.score,
    };
  } catch (error) {
    console.warn("[PlantNet] Network error:", error);
    return null;
  }
}

/**
 * Search PlantNet for a species by name and return enriched info.
 * Uses the PlantNet species search endpoint.
 */
export async function searchPlantByName(
  name: string,
): Promise<PlantInfo | null> {
  if (!API_KEY || API_KEY === "YOUR_PLANTNET_API_KEY_HERE") {
    console.warn("[PlantNet] No API key configured.");
    return null;
  }

  try {
    const url = `${PLANTNET_API_URL}/species?lang=en&type=kt&api-key=${API_KEY}&q=${encodeURIComponent(name)}`;

    const response = await fetch(url);

    if (!response.ok) {
      // Species search may not be available on all plans, fallback gracefully
      console.warn("[PlantNet] Species search error:", response.status);
      return null;
    }

    const data = await response.json();

    if (!data || !Array.isArray(data) || data.length === 0) {
      return null;
    }

    const best = data[0];
    return {
      scientificName: best.scientificNameWithoutAuthor ?? name,
      commonNames: best.commonNames ?? [],
      family: best.family?.scientificNameWithoutAuthor ?? "Unknown",
      genus: best.genus?.scientificNameWithoutAuthor ?? "Unknown",
      imageUrl: best.images?.[0]?.url?.m ?? null,
      confidence: 1.0,
    };
  } catch (error) {
    console.warn("[PlantNet] Search error:", error);
    return null;
  }
}

/**
 * Get PlantNet enriched data for a specimen by matching its name.
 * Caches results in memory to avoid repeated API calls.
 */
const plantInfoCache = new Map<string, PlantInfo | null>();

export async function getPlantInfoForSpecimen(
  specimenName: string,
): Promise<PlantInfo | null> {
  // Strip growth-stage prefixes for better matching
  const cleanName = specimenName
    .replace(/^(Baby |Young |Giant |Ancient |Wild |Sacred |Star |Lucky )/i, "")
    .replace(
      / (Sapling|Seedling|Sprout|Shoot|Cutting|Seed|Bud|Bulb|Fry|Kit|Pup|Cub|Chick|Hatchling|Owlet|Nymph|Juvenile|Fiddlehead|Clock|Polyp)$/i,
      "",
    )
    .trim();

  if (plantInfoCache.has(cleanName)) {
    return plantInfoCache.get(cleanName) ?? null;
  }

  const info = await searchPlantByName(cleanName);
  plantInfoCache.set(cleanName, info);
  return info;
}

/**
 * Check if the PlantNet API key is configured and working.
 */
export function isPlantNetConfigured(): boolean {
  return !!API_KEY && API_KEY !== "YOUR_PLANTNET_API_KEY_HERE";
}
