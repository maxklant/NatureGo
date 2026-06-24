import { Specimen } from "../constants/types";

// ================================================
// NatureGO — Plant & Tree Specimens (no animals)
// Growth chains: base → stage2 → stage3 (via evolvesTo)
// ================================================

export const SPECIMENS: Specimen[] = [
  // ============ TREES (1–45) ============
  // Oak family (id:1) — 3-stage
  {
    id: 1,
    name: "Oak Acorn",
    kingdom: "Tree",
    rarity: "C",
    description:
      "A tiny acorn that can grow into a mighty oak tree over 1000 years old.",
    habitats: [1, 2],
    seedFamilyId: 1,
    evolvesTo: 2,
  },
  {
    id: 2,
    name: "Young Oak",
    kingdom: "Tree",
    rarity: "U",
    description:
      "A growing oak sapling reaching for sunlight through the forest canopy.",
    habitats: [1, 2],
    seedFamilyId: 1,
    evolvesTo: 3,
  },
  {
    id: 3,
    name: "English Oak",
    kingdom: "Tree",
    rarity: "R",
    description:
      "The mighty English Oak can live for over 1000 years and support 2300 species.",
    habitats: [1, 2],
    seedFamilyId: 1,
    evolvesTo: null,
  },

  // Birch family (id:2) — 2-stage
  {
    id: 4,
    name: "Silver Birch Sapling",
    kingdom: "Tree",
    rarity: "C",
    description:
      "Silver birch is one of the first trees to colonise new land after fire.",
    habitats: [1, 3],
    seedFamilyId: 2,
    evolvesTo: 5,
  },
  {
    id: 5,
    name: "Silver Birch",
    kingdom: "Tree",
    rarity: "U",
    description:
      "Its distinctive white bark peels in papery strips and was used to make canoes.",
    habitats: [1, 3],
    seedFamilyId: 2,
    evolvesTo: null,
  },

  // Pine family (id:3) — 3-stage
  {
    id: 6,
    name: "Pine Seedling",
    kingdom: "Tree",
    rarity: "C",
    description:
      "Pine seedlings can survive in very poor soil where other trees cannot.",
    habitats: [1, 3],
    seedFamilyId: 3,
    evolvesTo: 7,
  },
  {
    id: 7,
    name: "Young Pine",
    kingdom: "Tree",
    rarity: "U",
    description:
      "Young pines grow in a distinctive conical shape to shed snow efficiently.",
    habitats: [1, 3],
    seedFamilyId: 3,
    evolvesTo: 8,
  },
  {
    id: 8,
    name: "Scots Pine",
    kingdom: "Tree",
    rarity: "R",
    description:
      "Scots Pine is the only truly native pine to the UK, living up to 700 years.",
    habitats: [1, 3],
    seedFamilyId: 3,
    evolvesTo: null,
  },

  // Cherry family (id:4) — 2-stage
  {
    id: 9,
    name: "Cherry Blossom Sapling",
    kingdom: "Tree",
    rarity: "C",
    description: "Cherry blossoms bloom for only about two weeks each spring.",
    habitats: [1, 6],
    seedFamilyId: 4,
    evolvesTo: 10,
  },
  {
    id: 10,
    name: "Japanese Cherry",
    kingdom: "Tree",
    rarity: "U",
    description:
      "Hanami, the tradition of viewing cherry blossoms, has been practiced for over 1000 years.",
    habitats: [1, 6],
    seedFamilyId: 4,
    evolvesTo: null,
  },

  // Willow family (id:5) — 2-stage
  {
    id: 11,
    name: "Willow Cutting",
    kingdom: "Tree",
    rarity: "C",
    description:
      "Willows can grow from a single branch pushed into moist ground.",
    habitats: [4, 10],
    seedFamilyId: 5,
    evolvesTo: 12,
  },
  {
    id: 12,
    name: "Weeping Willow",
    kingdom: "Tree",
    rarity: "U",
    description:
      "Weeping willows can drink up to 100 gallons of water per day.",
    habitats: [4, 10],
    seedFamilyId: 5,
    evolvesTo: null,
  },

  // Maple family (id:6) — 2-stage
  {
    id: 13,
    name: "Maple Seedling",
    kingdom: "Tree",
    rarity: "C",
    description:
      "Maple seeds spin like helicopters to travel far from the parent tree.",
    habitats: [1, 3],
    seedFamilyId: 6,
    evolvesTo: 14,
  },
  {
    id: 14,
    name: "Sugar Maple",
    kingdom: "Tree",
    rarity: "U",
    description:
      "It takes 40 gallons of maple sap to make just 1 gallon of maple syrup.",
    habitats: [1, 3],
    seedFamilyId: 6,
    evolvesTo: null,
  },

  // Redwood family (id:7) — 3-stage
  {
    id: 15,
    name: "Redwood Sprout",
    kingdom: "Tree",
    rarity: "U",
    description:
      "Coast redwood seeds are incredibly tiny — 120,000 weigh just one pound.",
    habitats: [7, 1],
    seedFamilyId: 7,
    evolvesTo: 16,
  },
  {
    id: 16,
    name: "Young Redwood",
    kingdom: "Tree",
    rarity: "R",
    description:
      "Young redwoods can grow over 6 feet per year in ideal conditions.",
    habitats: [7, 1],
    seedFamilyId: 7,
    evolvesTo: 17,
  },
  {
    id: 17,
    name: "Coast Redwood",
    kingdom: "Tree",
    rarity: "L",
    description:
      "Coast redwoods are the tallest living things on Earth, reaching 380 feet.",
    habitats: [7, 1],
    seedFamilyId: 7,
    evolvesTo: null,
  },

  // Palm (id:8) — single
  {
    id: 18,
    name: "Coconut Palm",
    kingdom: "Tree",
    rarity: "U",
    description: "Coconut palms can produce fruit for up to 80 years.",
    habitats: [8, 7],
    seedFamilyId: 8,
    evolvesTo: null,
  },

  // Bamboo (id:9) — 2-stage
  {
    id: 19,
    name: "Bamboo Shoot",
    kingdom: "Tree",
    rarity: "C",
    description:
      "Some bamboo species can grow up to 35 inches in a single day.",
    habitats: [8, 1],
    seedFamilyId: 9,
    evolvesTo: 20,
  },
  {
    id: 20,
    name: "Giant Bamboo",
    kingdom: "Tree",
    rarity: "R",
    description:
      "Giant bamboo is actually the largest member of the grass family.",
    habitats: [8, 1],
    seedFamilyId: 9,
    evolvesTo: null,
  },

  // Baobab (id:10) — 2-stage
  {
    id: 21,
    name: "Baobab Seedling",
    kingdom: "Tree",
    rarity: "R",
    description:
      "Baobab seeds must pass through an animal's digestive system to germinate.",
    habitats: [5, 11],
    seedFamilyId: 10,
    evolvesTo: 22,
  },
  {
    id: 22,
    name: "Baobab",
    kingdom: "Tree",
    rarity: "L",
    description:
      "Baobab trees can store up to 32,000 gallons of water in their trunk.",
    habitats: [5, 11],
    seedFamilyId: 10,
    evolvesTo: null,
  },

  // Single trees (no evolution)
  {
    id: 23,
    name: "Elm",
    kingdom: "Tree",
    rarity: "C",
    description:
      "Elm trees once lined most European streets before Dutch elm disease struck.",
    habitats: [1, 6],
    seedFamilyId: 11,
    evolvesTo: null,
  },
  {
    id: 24,
    name: "Ash",
    kingdom: "Tree",
    rarity: "C",
    description:
      "In Norse mythology, the world tree Yggdrasil was a giant ash.",
    habitats: [1, 2],
    seedFamilyId: 12,
    evolvesTo: null,
  },
  {
    id: 25,
    name: "Beech",
    kingdom: "Tree",
    rarity: "C",
    description:
      'The word "book" comes from the Germanic word for beech, as early texts were carved into beech wood.',
    habitats: [1, 3],
    seedFamilyId: 13,
    evolvesTo: null,
  },
  {
    id: 26,
    name: "Atlas Cedar",
    kingdom: "Tree",
    rarity: "U",
    description:
      "Cedar wood is naturally resistant to rot and insects, making it prized for building.",
    habitats: [3, 1],
    seedFamilyId: 14,
    evolvesTo: null,
  },
  {
    id: 27,
    name: "Italian Cypress",
    kingdom: "Tree",
    rarity: "U",
    description:
      "The cypress is a symbol of mourning and eternity in many Mediterranean cultures.",
    habitats: [6, 2],
    seedFamilyId: 15,
    evolvesTo: null,
  },
  {
    id: 28,
    name: "Magnolia",
    kingdom: "Tree",
    rarity: "U",
    description:
      "Magnolias are among the oldest flowering plants — fossils date back 95 million years.",
    habitats: [1, 6],
    seedFamilyId: 16,
    evolvesTo: null,
  },
  {
    id: 29,
    name: "Apple Tree",
    kingdom: "Tree",
    rarity: "C",
    description: "There are over 7,500 varieties of apples grown worldwide.",
    habitats: [2, 6],
    seedFamilyId: 17,
    evolvesTo: null,
  },
  {
    id: 30,
    name: "Fig Tree",
    kingdom: "Tree",
    rarity: "U",
    description: "Figs are not technically fruits — they are inverted flowers.",
    habitats: [8, 6],
    seedFamilyId: 18,
    evolvesTo: null,
  },
  {
    id: 31,
    name: "Olive Tree",
    kingdom: "Tree",
    rarity: "U",
    description:
      "Some olive trees in the Mediterranean are over 2000 years old and still producing.",
    habitats: [2, 7],
    seedFamilyId: 19,
    evolvesTo: null,
  },
  {
    id: 32,
    name: "Eucalyptus",
    kingdom: "Tree",
    rarity: "U",
    description:
      "Eucalyptus oil is flammable — these trees literally fuel bushfires.",
    habitats: [1, 5],
    seedFamilyId: 20,
    evolvesTo: null,
  },

  // Bonsai (id:78) — single, rare
  {
    id: 33,
    name: "Bonsai",
    kingdom: "Tree",
    rarity: "R",
    description: "The oldest known bonsai tree is over 1000 years old.",
    habitats: [6, 1],
    seedFamilyId: 78,
    evolvesTo: null,
  },

  // ============ PLANTS (97–151) ============
  // Sunflower family (id:50) — 3-stage
  {
    id: 97,
    name: "Sunflower Seed",
    kingdom: "Plant",
    rarity: "C",
    description: "A single sunflower head can contain up to 2000 seeds.",
    habitats: [2, 11],
    seedFamilyId: 50,
    evolvesTo: 98,
  },
  {
    id: 98,
    name: "Sunflower Sprout",
    kingdom: "Plant",
    rarity: "C",
    description:
      "Young sunflowers exhibit heliotropism — they track the sun across the sky.",
    habitats: [2, 11],
    seedFamilyId: 50,
    evolvesTo: 99,
  },
  {
    id: 99,
    name: "Giant Sunflower",
    kingdom: "Plant",
    rarity: "U",
    description:
      "The tallest sunflower ever recorded reached 30 feet 1 inch tall.",
    habitats: [2, 11],
    seedFamilyId: 50,
    evolvesTo: null,
  },

  // Lavender (id:51) — 2-stage
  {
    id: 100,
    name: "Lavender Seedling",
    kingdom: "Plant",
    rarity: "C",
    description:
      "Lavender has been used for over 2500 years as a fragrance and medicine.",
    habitats: [2, 5],
    seedFamilyId: 51,
    evolvesTo: 101,
  },
  {
    id: 101,
    name: "Lavender Bush",
    kingdom: "Plant",
    rarity: "U",
    description:
      "Just smelling lavender can reduce stress hormones and lower heart rate.",
    habitats: [2, 5],
    seedFamilyId: 51,
    evolvesTo: null,
  },

  // Rose family (id:52) — 2-stage
  {
    id: 102,
    name: "Rose Bud",
    kingdom: "Plant",
    rarity: "C",
    description:
      "Roses are related to apples, raspberries, cherries, and almonds.",
    habitats: [6, 2],
    seedFamilyId: 52,
    evolvesTo: 103,
  },
  {
    id: 103,
    name: "Wild Rose",
    kingdom: "Plant",
    rarity: "U",
    description:
      "The oldest living rose is 1000 years old and grows on the wall of a German cathedral.",
    habitats: [6, 2],
    seedFamilyId: 52,
    evolvesTo: null,
  },

  // Fern family (id:53) — 2-stage
  {
    id: 104,
    name: "Fiddlehead Fern",
    kingdom: "Plant",
    rarity: "C",
    description:
      "Fern fiddleheads are tightly coiled fronds that unfurl as they grow.",
    habitats: [1, 4],
    seedFamilyId: 53,
    evolvesTo: 105,
  },
  {
    id: 105,
    name: "Royal Fern",
    kingdom: "Plant",
    rarity: "U",
    description:
      "Ferns are among the oldest plants on Earth — they predate dinosaurs by 200 million years.",
    habitats: [1, 4],
    seedFamilyId: 53,
    evolvesTo: null,
  },

  // Orchid family (id:54) — 2-stage
  {
    id: 106,
    name: "Orchid Seedling",
    kingdom: "Plant",
    rarity: "U",
    description:
      "Orchid seeds are the smallest of any flowering plant — like fine dust.",
    habitats: [8, 1],
    seedFamilyId: 54,
    evolvesTo: 107,
  },
  {
    id: 107,
    name: "Wild Orchid",
    kingdom: "Plant",
    rarity: "R",
    description:
      "Some orchids mimic the appearance and scent of female insects to attract pollinators.",
    habitats: [8, 1],
    seedFamilyId: 54,
    evolvesTo: null,
  },

  // Daisy (id:55) — single
  {
    id: 108,
    name: "Daisy",
    kingdom: "Plant",
    rarity: "C",
    description:
      "Daisies are actually two flowers in one — the petals and the center are separate flowers.",
    habitats: [2, 11],
    seedFamilyId: 55,
    evolvesTo: null,
  },

  // Tulip (id:56) — 2-stage
  {
    id: 109,
    name: "Tulip Bulb",
    kingdom: "Plant",
    rarity: "C",
    description:
      "In 1637, tulip bulbs were worth more than gold in the Netherlands.",
    habitats: [2, 6],
    seedFamilyId: 56,
    evolvesTo: 110,
  },
  {
    id: 110,
    name: "Parrot Tulip",
    kingdom: "Plant",
    rarity: "U",
    description:
      "Tulip petals are edible and were used as food during WWII in the Netherlands.",
    habitats: [2, 6],
    seedFamilyId: 56,
    evolvesTo: null,
  },

  // Lily (id:57) — 2-stage
  {
    id: 111,
    name: "Lily Sprout",
    kingdom: "Plant",
    rarity: "C",
    description:
      "Water lilies close their flowers at night and reopen them in the morning.",
    habitats: [10, 4],
    seedFamilyId: 57,
    evolvesTo: 112,
  },
  {
    id: 112,
    name: "Water Lily",
    kingdom: "Plant",
    rarity: "U",
    description:
      "Giant Amazon water lilies have leaves so large that a child can sit on them.",
    habitats: [10, 4],
    seedFamilyId: 57,
    evolvesTo: null,
  },

  // Cactus family (id:58) — 2-stage
  {
    id: 113,
    name: "Baby Cactus",
    kingdom: "Plant",
    rarity: "C",
    description:
      'Baby cacti are called "pups" and grow at the base of the parent plant.',
    habitats: [5, 6],
    seedFamilyId: 58,
    evolvesTo: 114,
  },
  {
    id: 114,
    name: "Saguaro Cactus",
    kingdom: "Plant",
    rarity: "R",
    description:
      "Saguaro cacti can live over 200 years and don't grow their first arm until age 75.",
    habitats: [5],
    seedFamilyId: 58,
    evolvesTo: null,
  },

  // Venus Flytrap (id:59) — single
  {
    id: 115,
    name: "Venus Flytrap",
    kingdom: "Plant",
    rarity: "R",
    description:
      "Venus flytraps can count — they only close after sensing at least 2 touches in 20 seconds.",
    habitats: [4, 8],
    seedFamilyId: 59,
    evolvesTo: null,
  },

  // Ivy (id:60) — single
  {
    id: 116,
    name: "English Ivy",
    kingdom: "Plant",
    rarity: "C",
    description:
      "Ivy is one of very few plants that can climb vertically using tiny root hairs.",
    habitats: [1, 6],
    seedFamilyId: 60,
    evolvesTo: null,
  },

  // Moss (id:61) — single
  {
    id: 117,
    name: "Sphagnum Moss",
    kingdom: "Plant",
    rarity: "C",
    description:
      "Sphagnum moss can hold 20 times its weight in water and was used as wound dressing in WWI.",
    habitats: [4, 1],
    seedFamilyId: 61,
    evolvesTo: null,
  },

  // Dandelion (id:62) — 2-stage
  {
    id: 118,
    name: "Dandelion",
    kingdom: "Plant",
    rarity: "C",
    description:
      "Every part of a dandelion is edible — roots, leaves, and flowers.",
    habitats: [2, 6],
    seedFamilyId: 62,
    evolvesTo: 119,
  },
  {
    id: 119,
    name: "Dandelion Clock",
    kingdom: "Plant",
    rarity: "C",
    description: "A dandelion seed can travel up to 5 miles on the wind.",
    habitats: [2, 6],
    seedFamilyId: 62,
    evolvesTo: null,
  },

  // Clover (id:63) — single
  {
    id: 120,
    name: "Four-Leaf Clover",
    kingdom: "Plant",
    rarity: "R",
    description:
      "The odds of finding a four-leaf clover are about 1 in 10,000.",
    habitats: [2, 11],
    seedFamilyId: 63,
    evolvesTo: null,
  },

  // Poppy (id:64) — single
  {
    id: 121,
    name: "Wild Poppy",
    kingdom: "Plant",
    rarity: "C",
    description:
      "Poppy seeds can stay dormant in soil for 80 years before germinating.",
    habitats: [2, 11],
    seedFamilyId: 64,
    evolvesTo: null,
  },

  // Bluebell (id:65) — single
  {
    id: 122,
    name: "Bluebell",
    kingdom: "Plant",
    rarity: "C",
    description:
      "Half of the world's bluebells are found in the UK — they carpet ancient woodlands.",
    habitats: [1, 2],
    seedFamilyId: 65,
    evolvesTo: null,
  },

  // Thistle (id:66) — single
  {
    id: 123,
    name: "Scotch Thistle",
    kingdom: "Plant",
    rarity: "C",
    description:
      "The thistle is Scotland's national emblem — legend says it foiled a Viking sneak attack.",
    habitats: [11, 3],
    seedFamilyId: 66,
    evolvesTo: null,
  },

  // Bamboo Plant (id:67) — 2-stage
  {
    id: 124,
    name: "Lucky Bamboo",
    kingdom: "Plant",
    rarity: "C",
    description:
      "Lucky bamboo isn't actually bamboo — it's a tropical water lily relative.",
    habitats: [6, 8],
    seedFamilyId: 67,
    evolvesTo: 125,
  },
  {
    id: 125,
    name: "Bamboo Grove",
    kingdom: "Plant",
    rarity: "U",
    description:
      "Bamboo releases 35% more oxygen than equivalent stands of trees.",
    habitats: [6, 8],
    seedFamilyId: 67,
    evolvesTo: null,
  },

  // Aloe (id:68) — single
  {
    id: 126,
    name: "Aloe Vera",
    kingdom: "Plant",
    rarity: "C",
    description:
      "Aloe vera gel contains over 75 active compounds including vitamins and amino acids.",
    habitats: [5, 6],
    seedFamilyId: 68,
    evolvesTo: null,
  },

  // Lotus family (id:69) — 2-stage
  {
    id: 127,
    name: "Lotus Bud",
    kingdom: "Plant",
    rarity: "U",
    description:
      "Lotus seeds can remain viable for over 1000 years before germinating.",
    habitats: [10, 8],
    seedFamilyId: 69,
    evolvesTo: 128,
  },
  {
    id: 128,
    name: "Sacred Lotus",
    kingdom: "Plant",
    rarity: "R",
    description:
      "Lotus leaves are self-cleaning — water droplets carry away dirt as they roll off.",
    habitats: [10, 8],
    seedFamilyId: 69,
    evolvesTo: null,
  },

  // Jasmine (id:70) — single
  {
    id: 129,
    name: "Star Jasmine",
    kingdom: "Plant",
    rarity: "U",
    description:
      "Jasmine releases its strongest fragrance at night to attract pollinating moths.",
    habitats: [8, 6],
    seedFamilyId: 70,
    evolvesTo: null,
  },

  // Mint (id:71) — single
  {
    id: 130,
    name: "Wild Mint",
    kingdom: "Plant",
    rarity: "C",
    description:
      "Mint is so vigorous it's considered invasive — it can take over an entire garden.",
    habitats: [4, 2],
    seedFamilyId: 71,
    evolvesTo: null,
  },

  // Wisteria (id:72) — 2-stage
  {
    id: 131,
    name: "Wisteria Vine",
    kingdom: "Plant",
    rarity: "U",
    description:
      "The largest wisteria in the world covers an entire acre in Sierra Madre, California.",
    habitats: [6, 1],
    seedFamilyId: 72,
    evolvesTo: 132,
  },
  {
    id: 132,
    name: "Ancient Wisteria",
    kingdom: "Plant",
    rarity: "R",
    description:
      "Wisteria can live for over 100 years and its trunk becomes incredibly thick and twisted.",
    habitats: [6, 1],
    seedFamilyId: 72,
    evolvesTo: null,
  },

  // Coral (id:73) — 2-stage (technically animal but grouped with plants for gameplay)
  {
    id: 133,
    name: "Coral Polyp",
    kingdom: "Plant",
    rarity: "U",
    description:
      "Coral reefs cover less than 1% of the ocean floor but support 25% of all marine species.",
    habitats: [7, 8],
    seedFamilyId: 73,
    evolvesTo: 134,
  },
  {
    id: 134,
    name: "Brain Coral",
    kingdom: "Plant",
    rarity: "R",
    description:
      "Brain coral can live for up to 900 years and grows only a few millimeters per year.",
    habitats: [7, 8],
    seedFamilyId: 73,
    evolvesTo: null,
  },

  // Kelp (id:74) — 2-stage
  {
    id: 135,
    name: "Kelp Sprout",
    kingdom: "Plant",
    rarity: "C",
    description:
      "Kelp forests absorb more CO2 per acre than any land-based forest.",
    habitats: [7, 10],
    seedFamilyId: 74,
    evolvesTo: 136,
  },
  {
    id: 136,
    name: "Giant Kelp",
    kingdom: "Plant",
    rarity: "U",
    description:
      "Giant kelp can grow up to 2 feet per day, making it one of the fastest-growing organisms.",
    habitats: [7, 10],
    seedFamilyId: 74,
    evolvesTo: null,
  },

  // Mushroom (id:75) — 2-stage
  {
    id: 137,
    name: "Button Mushroom",
    kingdom: "Plant",
    rarity: "C",
    description:
      "Mushrooms are more closely related to animals than to plants.",
    habitats: [1, 12],
    seedFamilyId: 75,
    evolvesTo: 138,
  },
  {
    id: 138,
    name: "Fly Agaric",
    kingdom: "Plant",
    rarity: "U",
    description:
      "The iconic red-and-white fly agaric inspired the mushrooms in Super Mario.",
    habitats: [1, 12],
    seedFamilyId: 75,
    evolvesTo: null,
  },

  // Lichen (id:76) — single
  {
    id: 139,
    name: "Map Lichen",
    kingdom: "Plant",
    rarity: "C",
    description:
      "Lichens are actually two organisms — a fungus and an alga — living as one.",
    habitats: [3, 12],
    seedFamilyId: 76,
    evolvesTo: null,
  },

  // Rafflesia (id:77) — 2-stage
  {
    id: 140,
    name: "Rafflesia Bud",
    kingdom: "Plant",
    rarity: "R",
    description:
      "Rafflesia buds take up to 2 years to develop before blooming for just a few days.",
    habitats: [8, 1],
    seedFamilyId: 77,
    evolvesTo: 141,
  },
  {
    id: 141,
    name: "Rafflesia",
    kingdom: "Plant",
    rarity: "L",
    description:
      "Rafflesia produces the world's largest flower — up to 3 feet across — and it smells like rotting flesh.",
    habitats: [8, 1],
    seedFamilyId: 77,
    evolvesTo: null,
  },

  // More standalone plants to reach 151
  {
    id: 142,
    name: "Snowdrop",
    kingdom: "Plant",
    rarity: "C",
    description:
      "Snowdrops generate their own heat to melt through snow and bloom in late winter.",
    habitats: [1, 2],
    seedFamilyId: 65,
    evolvesTo: null,
  },
  {
    id: 143,
    name: "Foxglove",
    kingdom: "Plant",
    rarity: "U",
    description:
      "Foxglove contains digitalis, a compound still used in heart medicine today.",
    habitats: [1, 2],
    seedFamilyId: 64,
    evolvesTo: null,
  },
  {
    id: 144,
    name: "Pitcher Plant",
    kingdom: "Plant",
    rarity: "R",
    description:
      "Pitcher plants drown insects in enzyme-filled pools at the bottom of their tube-shaped leaves.",
    habitats: [4, 8],
    seedFamilyId: 59,
    evolvesTo: null,
  },
  {
    id: 145,
    name: "Edelweiss",
    kingdom: "Plant",
    rarity: "R",
    description:
      "Edelweiss grows above 6000 feet and has woolly hairs that protect it from UV radiation.",
    habitats: [3, 9],
    seedFamilyId: 66,
    evolvesTo: null,
  },
  {
    id: 146,
    name: "Ghost Orchid",
    kingdom: "Plant",
    rarity: "L",
    description:
      "The ghost orchid has no leaves and no way to photosynthesize — it parasitizes fungi for food.",
    habitats: [4, 8],
    seedFamilyId: 54,
    evolvesTo: null,
  },
  {
    id: 147,
    name: "Moonflower",
    kingdom: "Plant",
    rarity: "U",
    description:
      "Moonflowers bloom only at night and can open their petals in under a minute.",
    habitats: [8, 2],
    seedFamilyId: 57,
    evolvesTo: null,
  },
  {
    id: 148,
    name: "Corpse Flower",
    kingdom: "Plant",
    rarity: "L",
    description:
      "The corpse flower blooms only once every 7-10 years, releasing a stench of decay.",
    habitats: [8, 1],
    seedFamilyId: 77,
    evolvesTo: null,
  },
  {
    id: 149,
    name: "Sensitive Plant",
    kingdom: "Plant",
    rarity: "U",
    description:
      "Touch the sensitive plant's leaves and they fold up instantly — a rare behavior in plants.",
    habitats: [8, 2],
    seedFamilyId: 53,
    evolvesTo: null,
  },
  {
    id: 150,
    name: "Century Plant",
    kingdom: "Plant",
    rarity: "R",
    description:
      "Despite its name, the century plant blooms after 10-30 years, not 100 — then dies.",
    habitats: [5, 3],
    seedFamilyId: 68,
    evolvesTo: null,
  },
  {
    id: 151,
    name: "Welwitschia",
    kingdom: "Plant",
    rarity: "L",
    description:
      "Welwitschia lives for over 1000 years in the Namib Desert with just two ever-growing leaves.",
    habitats: [5],
    seedFamilyId: 76,
    evolvesTo: null,
  },
];

// Quick lookup maps
export const SPECIMENS_MAP: Record<number, Specimen> = Object.fromEntries(
  SPECIMENS.map((s) => [s.id, s]),
);

// Alias for convenience
export const ALL_SPECIMENS = SPECIMENS;

export const SPECIMENS_BY_KINGDOM = {
  Tree: SPECIMENS.filter((s) => s.kingdom === "Tree"),
  Plant: SPECIMENS.filter((s) => s.kingdom === "Plant"),
};

export const SPECIMENS_BY_RARITY = {
  C: SPECIMENS.filter((s) => s.rarity === "C"),
  U: SPECIMENS.filter((s) => s.rarity === "U"),
  R: SPECIMENS.filter((s) => s.rarity === "R"),
  L: SPECIMENS.filter((s) => s.rarity === "L"),
};
