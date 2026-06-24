import { Habitat } from "../constants/types";

export const HABITATS: Habitat[] = [
  { id: 1, name: "Forest", color: "#2E7D32" },
  { id: 2, name: "Meadow", color: "#8BC34A" },
  { id: 3, name: "Mountain", color: "#795548" },
  { id: 4, name: "Wetland", color: "#00838F" },
  { id: 5, name: "Desert", color: "#F9A825" },
  { id: 6, name: "Urban", color: "#607D8B" },
  { id: 7, name: "Coastal", color: "#0288D1" },
  { id: 8, name: "Tropical", color: "#FF7043" },
  { id: 9, name: "Arctic", color: "#B3E5FC" },
  { id: 10, name: "Freshwater", color: "#4FC3F7" },
  { id: 11, name: "Grassland", color: "#AED581" },
  { id: 12, name: "Cave", color: "#424242" },
];

export const HABITATS_MAP: Record<number, Habitat> = Object.fromEntries(
  HABITATS.map((h) => [h.id, h]),
);
