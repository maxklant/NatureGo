// ==========================================
// NatureGo — Botanical Genus → SeedFamily mapping
// Used to match real tree shapefile species to in-game specimens
// ==========================================

/**
 * Maps a botanical genus name (first word of scientific name)
 * to an in-game SeedFamily id (see seedFamilies.ts).
 * Genus names that aren't present here default to Oak (1).
 */
export const GENUS_TO_SEED_FAMILY: Record<string, number> = {
  // ── Trees ──────────────────────────────────────────────
  Quercus: 1, // Oak
  Betula: 2, // Birch
  Alnus: 2, // Alder → Birch family
  Pinus: 3, // Pine
  Picea: 3, // Spruce → Pine
  Larix: 3, // Larch → Pine
  Prunus: 4, // Cherry / Plum
  Sorbus: 4, // Rowan / Whitebeam → Cherry
  Salix: 5, // Willow
  Populus: 5, // Poplar → Willow
  Acer: 6, // Maple
  Platanus: 6, // London Plane → Maple (common city tree)
  Liquidambar: 6, // Sweetgum → Maple
  Sequoia: 7, // Redwood
  Sequoiadendron: 7, // Giant Sequoia → Redwood
  Taxodium: 7, // Bald Cypress → Redwood
  Ulmus: 11, // Elm
  Zelkova: 11, // Zelkova → Elm
  Fraxinus: 12, // Ash
  Robinia: 12, // False Acacia → Ash
  Gleditsia: 12, // Honey Locust → Ash
  Fagus: 13, // Beech
  Carpinus: 13, // Hornbeam → Beech
  Ostrya: 13, // Hop Hornbeam → Beech
  Celtis: 13, // Hackberry → Beech
  Cedrus: 14, // Cedar
  Abies: 14, // Fir → Cedar
  Cupressus: 15, // Cypress
  Chamaecyparis: 15, // False Cypress → Cypress
  Thuja: 15, // Thuja → Cypress
  Cryptomeria: 15, // Japanese Cedar → Cypress
  Taxus: 15, // Yew → Cypress
  Juniperus: 15, // Juniper → Cypress
  Metasequoia: 15, // Dawn Redwood → Cypress
  Magnolia: 16, // Magnolia
  Liriodendron: 16, // Tulip Tree → Magnolia
  Malus: 17, // Apple
  Pyrus: 17, // Pear → Apple
  Amelanchier: 17, // Serviceberry → Apple
  Ficus: 18, // Fig
  Olea: 19, // Olive
  Eucalyptus: 20, // Eucalyptus

  // ── Common Dutch street trees without direct match ─────
  Tilia: 1, // Linden/Lime → Oak (very common NL street tree)
  Aesculus: 1, // Horse Chestnut → Oak
  Ginkgo: 1, // Ginkgo → Oak (ancient tree, rare)
  Catalpa: 1, // Catalpa → Oak
  Paulownia: 16, // Empress Tree → Magnolia
  Cercis: 4, // Redbud → Cherry
  Koelreuteria: 6, // Golden-rain Tree → Maple
  Nyssa: 13, // Tupelo → Beech
  Laurus: 19, // Bay Laurel → Olive
  Morus: 18, // Mulberry → Fig
  Ailanthus: 12, // Tree of Heaven → Ash
  Gymnocladus: 12, // Kentucky Coffee Tree → Ash
  Juglans: 1, // Walnut → Oak (nut tree)
  Castanea: 1, // Sweet Chestnut → Oak (nut tree)
  Corylus: 13, // Hazel → Beech
};

export const DEFAULT_SEED_FAMILY_ID = 1; // Oak fallback
