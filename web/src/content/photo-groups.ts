import { destinations } from "./destinations";
import { experiences } from "./experiences";
import type { ImageKey } from "./images";

/** Website photos by section, for the admin's "Website photos" page. Every photo is in exactly one section. */
export const photoSections: { title: string; keys: ImageKey[] }[] = [
  {
    title: "Lake Kivu",
    keys: [
      "kivu-golden-canoe",
      "kivu-morning-boat",
      "kivu-kibuye-islands",
      "kivu-kibuye-peninsula",
      "kivu-terrace-view",
      "kivu-rubavu-shore",
      "kivu-hills-karongi",
      "kivu-jetty",
      "kivu-palms-view",
      "kivu-deck-boat",
      "kivu-from-hill",
    ],
  },
  {
    title: "Gorillas & Volcanoes",
    keys: [
      "gorilla-mother-infant",
      "gorilla-mother-infant-2",
      "gorilla-susa-portrait",
      "gorilla-susa-sitting",
      "gorilla-female",
      "gorilla-female-close",
      "gorilla-titus-male",
      "volcanoes-bamboo-ranger",
      "volcanoes-sabyinyo",
      "volcanoes-chain",
      "volcanoes-ridge-view",
      "volcanoes-bisoke-crater",
      "volcanoes-sunset",
      "volcanoes-aloe-mist",
    ],
  },
  {
    title: "Twin lakes",
    keys: ["burera-islands", "burera-road-view", "burera-travellers", "burera-volcano", "ruhondo-volcano", "burera-sunset"],
  },
  {
    title: "Akagera",
    keys: [
      "akagera-giraffes",
      "akagera-elephant-road",
      "akagera-elephant",
      "akagera-zebras",
      "akagera-zebra-grass",
      "akagera-giraffes-golden",
      "akagera-tour-vehicle",
      "akagera-giraffes-road",
      "akagera-landscape",
      "akagera-fish-eagle",
    ],
  },
  {
    title: "Nyungwe",
    keys: [
      "nyungwe-evening-blue",
      "nyungwe-clouds",
      "nyungwe-panorama",
      "nyungwe-sunrise",
      "nyungwe-waterfall",
      "nyungwe-canopy-walk",
      "nyungwe-canopy-inside",
      "nyungwe-forest",
      "nyungwe-road",
    ],
  },
  {
    title: "Kigali",
    keys: ["kigali-night", "kigali-boulevard", "kigali-convention-aerial", "kigali-convention-night", "kigali-distance", "kigali-city-hills"],
  },
  {
    title: "Culture",
    keys: [
      "culture-intore-gasogi",
      "culture-drummers-dancers",
      "culture-dancer-sunset",
      "culture-dance-celebration",
      "imigongo-chevron",
      "imigongo-cross",
      "imigongo-triangles",
      "imigongo-diamond",
      "imigongo-panels",
      "kings-palace-nyanza",
      "kings-palace-interior",
      "kings-palace-basketry",
      "culture-house-interior",
      "culture-house",
    ],
  },
  {
    title: "Hills & tea",
    keys: ["hills-mist", "hills-mist-wide", "tea-picker", "tea-road", "tea-road-2", "tea-harvest", "tea-hills-road"],
  },
  {
    title: "Stays",
    keys: ["stay-kigali-pool", "stay-lodge-fire", "stay-kivu-hotel-palms"],
  },
  {
    title: "Transport",
    keys: ["road-kivu-belt", "road-kivu-belt-aerial", "kigali-airport"],
  },
  {
    title: "ORELAXER vehicles",
    keys: ["fleet-luxury-suv", "fleet-executive-suv", "fleet-minibus"],
  },
];

/** Photos the home page shows, so the admin can find them first. */
export const homePagePhotos: ImageKey[] = [
  ...new Set<ImageKey>([
    "volcanoes-bamboo-ranger",
    "kivu-terrace-view",
    "gorilla-female",
    "kivu-palms-view",
    "stay-lodge-fire",
    "road-kivu-belt-aerial",
    "tea-harvest",
    "burera-islands",
    ...destinations.map((d) => d.hero),
    ...experiences.map((e) => e.hero),
  ]),
];
