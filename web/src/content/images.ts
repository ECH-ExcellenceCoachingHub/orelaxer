import credits from "./image-credits.json";

/**
 * Photo registry. `alt` describes the image for screen readers; `caption` is
 * the honest, location-verified caption shown beside images. Licence and
 * photographer data come from image-credits.json, generated from Wikimedia
 * Commons metadata (see docs/image-credits.md).
 */
const meta = {
  // Lake Kivu
  "kivu-golden-canoe": { alt: "A fisherman stands in a wooden canoe on Lake Kivu, silhouetted against golden evening light", caption: "Evening fishing on Lake Kivu" },
  "kivu-morning-boat": { alt: "A lone boatman paddles a long wooden boat across calm water in the early morning", caption: "Early morning on Lake Kivu" },
  "kivu-kibuye-islands": { alt: "Green islands and peninsulas rising from Lake Kivu near Karongi, seen from a hillside garden", caption: "Lake Kivu from Karongi (Kibuye)" },
  "kivu-kibuye-peninsula": { alt: "A forested peninsula curving into the blue water of Lake Kivu", caption: "Karongi (Kibuye), Lake Kivu" },
  "kivu-terrace-view": { alt: "A wooden deckchair on a hillside terrace overlooking a green island on Lake Kivu", caption: "A terrace above Lake Kivu, Karongi" },
  "kivu-rubavu-shore": { alt: "Aerial view of the northern shore of Lake Kivu with the town of Rubavu spreading along the water", caption: "The northern shore of Lake Kivu at Rubavu" },
  "kivu-hills-karongi": { alt: "Terraced hills sloping down to a narrow arm of Lake Kivu", caption: "Hills above Lake Kivu near Karongi" },
  "kivu-jetty": { alt: "A wooden jetty and a yellow kayak on still water under a soft grey sky", caption: "A quiet jetty on Lake Kivu" },
  "kivu-palms-view": { alt: "Tall palm trees framing islands on Lake Kivu beyond terracotta rooftops", caption: "Lake Kivu from a hotel garden in Karongi" },
  "kivu-deck-boat": { alt: "A small deck boat moored at a sandy lakeside beach in afternoon light", caption: "Afternoon on the shore at Rubavu" },
  "kivu-from-hill": { alt: "Lake Kivu stretching to the horizon beneath a bright sky, seen from a green hilltop", caption: "Lake Kivu from the hills, Rwanda" },
  // Gorillas & Volcanoes
  "gorilla-mother-infant": { alt: "A mountain gorilla mother resting in green vegetation as her infant plays beside her", caption: "Sabyinyo group, Volcanoes National Park" },
  "gorilla-mother-infant-2": { alt: "A mother mountain gorilla holding her infant close among leaves", caption: "Mother and infant, Volcanoes National Park" },
  "gorilla-susa-portrait": { alt: "A mountain gorilla looks towards the camera through wet green foliage", caption: "Susa group, Volcanoes National Park" },
  "gorilla-susa-sitting": { alt: "A young mountain gorilla sitting upright in dense green vegetation", caption: "Susa group, Volcanoes National Park" },
  "gorilla-female": { alt: "A female mountain gorilla resting among leafy plants", caption: "Volcanoes National Park" },
  "gorilla-female-close": { alt: "Close portrait of a female mountain gorilla with a calm expression", caption: "Volcanoes National Park" },
  "gorilla-titus-male": { alt: "An adult mountain gorilla resting its chin on its hands", caption: "Titus group, Volcanoes National Park" },
  "volcanoes-bamboo-ranger": { alt: "A park ranger walking through a dense bamboo forest on the slopes of the volcanoes", caption: "Bamboo forest, Volcanoes National Park" },
  "volcanoes-sabyinyo": { alt: "The jagged peak of Mount Sabyinyo rising above the town of Musanze", caption: "Mount Sabyinyo above Musanze" },
  "volcanoes-chain": { alt: "Panorama of the Virunga volcanoes across farmland near Musanze", caption: "The Virunga volcanoes from Musanze" },
  "volcanoes-ridge-view": { alt: "Aerial view of a hilltop lodge on a green ridge with the Virunga volcanoes behind, one crowned with a lenticular cloud", caption: "The Virunga volcanoes from the ridge above Lake Ruhondo" },
  "volcanoes-bisoke-crater": { alt: "A misty crater lake surrounded by green slopes at the summit of Mount Bisoke", caption: "Crater lake, Mount Bisoke" },
  "volcanoes-sunset": { alt: "The silhouettes of volcanoes against an orange and violet sunset sky", caption: "Karisimbi and neighbouring volcanoes at sunset" },
  "volcanoes-aloe-mist": { alt: "A flowering aloe in the foreground with cloud-covered volcanoes beyond", caption: "Clouds over the Virunga volcanoes" },
  // Twin lakes
  "burera-islands": { alt: "Small green islands scattered across Lake Burera with terraced hills along the shore", caption: "The islands of Lake Burera" },
  "burera-road-view": { alt: "Lake Burera's bays and islands seen from a high road", caption: "Lake Burera, Northern Province" },
  "burera-travellers": { alt: "Two travellers stand on a hilltop looking out over Lake Burera and its islands", caption: "Looking over Lake Burera" },
  "burera-volcano": { alt: "Lake Burera with a volcano rising on the horizon beyond forested slopes", caption: "Lake Burera and the Virunga volcanoes" },
  "ruhondo-volcano": { alt: "Still blue water of Lake Ruhondo beneath a large volcano", caption: "Lake Ruhondo, Burera District" },
  "burera-sunset": { alt: "The sun setting behind a volcano's silhouette, reflected on the twin lakes", caption: "Sunset over the Twin Lakes" },
  // Akagera
  "akagera-giraffes": { alt: "A group of giraffes gathered on green grassland in Akagera National Park", caption: "Giraffes, Akagera National Park" },
  "akagera-elephant-road": { alt: "An elephant walking towards the camera along a red dirt track through woodland", caption: "Elephant on the road, Akagera National Park" },
  "akagera-elephant": { alt: "An elephant walking along a dirt road beside green bush", caption: "Akagera National Park" },
  "akagera-zebras": { alt: "A small herd of zebras standing in golden savannah grass", caption: "Zebras on the savannah, Akagera" },
  "akagera-zebra-grass": { alt: "Two zebras in tall dry grass, close up", caption: "Zebras, Akagera National Park" },
  "akagera-giraffes-golden": { alt: "Giraffes standing in golden savannah grass with a long blue ridge on the horizon", caption: "Savannah giraffes, Akagera National Park" },
  "akagera-tour-vehicle": { alt: "A tourist vehicle parked on a savannah track as a giraffe stands nearby", caption: "On game drive, Akagera National Park" },
  "akagera-giraffes-road": { alt: "Two giraffes crossing a dirt road in front of a safari vehicle", caption: "Giraffes crossing, Akagera" },
  "akagera-landscape": { alt: "Wide view of Akagera's green valleys and a distant lake", caption: "Akagera National Park" },
  "akagera-fish-eagle": { alt: "An African fish eagle perched on a branch above a lake", caption: "African fish eagle, Rwanda" },
  // Nyungwe
  "nyungwe-evening-blue": { alt: "Layer upon layer of blue forested ridges fading into the evening haze", caption: "Evening over Nyungwe" },
  "nyungwe-clouds": { alt: "Clouds drifting through the valleys of a dense rainforest", caption: "Clouds over Nyungwe National Park" },
  "nyungwe-panorama": { alt: "Panorama of rainforest-covered mountains under a dramatic sunset sky", caption: "Nyungwe panorama" },
  "nyungwe-sunrise": { alt: "A red sun rising over layered blue mountain ridges", caption: "Sunrise in Nyungwe" },
  "nyungwe-waterfall": { alt: "A tall waterfall cascading through moss-covered rainforest", caption: "Waterfall, Nyungwe National Park" },
  "nyungwe-canopy-walk": { alt: "A suspended canopy walkway crossing above dense rainforest with mountains behind", caption: "Canopy walkway, Nyungwe National Park" },
  "nyungwe-canopy-inside": { alt: "View along a narrow suspended walkway framed by netting high above the trees", caption: "On the canopy walkway, Nyungwe" },
  "nyungwe-forest": { alt: "Green forested hills stretching away beneath a blue sky", caption: "Nyungwe forest" },
  "nyungwe-road": { alt: "A smooth paved road running through tall rainforest", caption: "The road through Nyungwe" },
  // Kigali
  "kigali-night": { alt: "Kigali's hills glittering with city lights at night", caption: "Kigali by night" },
  "kigali-boulevard": { alt: "High view of a tree-lined boulevard in Kigali with traffic and green hills", caption: "Kigali" },
  "kigali-convention-aerial": { alt: "Aerial view of the domed Kigali Convention Centre surrounded by landscaped gardens and the city", caption: "Kigali Convention Centre" },
  "kigali-convention-night": { alt: "The Kigali Convention Centre dome lit in colours behind illuminated fountains at night", caption: "Kigali Convention Centre at night" },
  "kigali-distance": { alt: "Kigali's skyline spread across distant hills beneath a cloudy sky", caption: "Kigali across the hills" },
  "kigali-city-hills": { alt: "Kigali's neighbourhoods across rolling hills at dusk", caption: "Kigali" },
  // Culture
  "culture-intore-gasogi": { alt: "Two Intore dancers with long white headdresses and spears dancing on red earth", caption: "Intore dance, Gasogi near Kigali" },
  "culture-drummers-dancers": { alt: "Young performers dancing and drumming in front of banana trees", caption: "Traditional dance and drumming, Rwanda" },
  "culture-dancer-sunset": { alt: "Silhouette of a dancer in traditional pose against a golden sunset", caption: "Traditional dance at sunset, Kigali" },
  "culture-dance-celebration": { alt: "Dancers in traditional dress performing with raised arms", caption: "Traditional Rwandan dance" },
  "imigongo-chevron": { alt: "Imigongo relief panel with zigzag bands in black, white, grey and red", caption: "Imigongo zigzag pattern" },
  "imigongo-cross": { alt: "Imigongo relief panel with crossing chevrons in red, grey and black", caption: "Imigongo chevron pattern" },
  "imigongo-triangles": { alt: "Imigongo relief panel with alternating triangles in red, grey and black", caption: "Imigongo triangle pattern" },
  "imigongo-diamond": { alt: "Imigongo relief panel with concentric diamonds in black and white with red corners", caption: "Imigongo diamond pattern" },
  "imigongo-panels": { alt: "Shelves displaying hand-made Imigongo panels with bold geometric designs", caption: "Imigongo panels for sale" },
  "kings-palace-nyanza": { alt: "The reconstructed thatched King's Palace at Nyanza with its tall woven roof", caption: "King's Palace Museum, Nyanza" },
  "kings-palace-interior": { alt: "Interior of the traditional palace with woven reed walls and wooden posts", caption: "Inside the King's Palace, Nyanza" },
  "kings-palace-basketry": { alt: "A woman in traditional dress demonstrating woven baskets on a mat", caption: "Basketry at the King's Palace Museum, Nyanza" },
  "culture-house-interior": { alt: "Inside a traditional Rwandan house with Imigongo-style black and white wall patterns", caption: "Traditional house interior, Ikirenge Culture Centre" },
  "culture-house": { alt: "A traditional thatched Rwandan house behind a woven fence", caption: "Traditional house, Ikirenge Culture Centre" },
  // Hills & tea
  "hills-mist": { alt: "Mist filling the valleys between layered blue hills", caption: "The land of a thousand hills" },
  "hills-mist-wide": { alt: "Wide view of clouds settled in valleys among Rwanda's hills", caption: "Morning mist over Rwanda's hills" },
  "tea-picker": { alt: "A young woman picking tea among bright green tea bushes", caption: "Picking tea, Rwanda" },
  "tea-road": { alt: "A paved path curving through green tea plantations", caption: "Tea plantations, Western Rwanda" },
  "tea-road-2": { alt: "A road winding between rows of tea bushes towards wooded hills", caption: "Through tea country, Western Rwanda" },
  "tea-harvest": { alt: "A tea picker with a woven basket on her back among tea bushes", caption: "Tea harvest, Rwanda" },
  "tea-hills-road": { alt: "A road lined with trees beside rolling tea-covered hills", caption: "Tea hills, Rwanda" },
  // Stays
  "stay-kigali-pool": { alt: "A hotel garden with a blue swimming pool and thatched roof overlooking Kigali's hills", caption: "A hotel garden in Kigali" },
  "stay-lodge-fire": { alt: "Evening fire burning in a fire pit outside a lodge", caption: "Evening fire at a lodge near Akagera" },
  "stay-kivu-hotel-palms": { alt: "Palm trees and a bougainvillea-covered terrace overlooking Lake Kivu and its islands", caption: "Lakeside garden, Karongi" },
  // Transport
  "road-kivu-belt": { alt: "A curving paved road through green hills in Western Rwanda", caption: "The Kivu Belt road, Rutsiro" },
  "road-kivu-belt-aerial": { alt: "Aerial view of a road winding along steep green hillsides", caption: "The Kivu Belt road from above" },
  "kigali-airport": { alt: "The terminal building at Kigali International Airport under a blue sky", caption: "Kigali International Airport" },
  // ORELAXER vehicles (own photos, not open-licensed: excluded from /credits)
  "fleet-luxury-suv": { alt: "A black luxury SUV with a bouquet of white flowers on the bonnet, parked in a sunny tree-lined car park", caption: "Luxury SUV dressed for a wedding" },
  "fleet-executive-suv": { alt: "A polished black SUV parked on a quiet residential street lined with trees", caption: "Executive SUV" },
  "fleet-minibus": { alt: "A white Toyota high-roof minibus parked outside a stone-walled hotel", caption: "Toyota high-roof minibus" },
} as const satisfies Record<string, { alt: string; caption: string }>;

export type ImageKey = keyof typeof meta;

type Credit = {
  file: string;
  width: number;
  height: number;
  title: string;
  artist: string;
  licence: string;
  licenceUrl: string;
  source: string;
  changes: string;
};

export type Photo = {
  key: ImageKey;
  src: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
  credit: string;
  licence: string;
  licenceUrl: string;
  source: string;
};

const creditMap = credits as Record<string, Credit>;

const warned = new Set<string>();
function warnOnce(key: string) {
  if (warned.has(key)) return;
  warned.add(key);
  console.warn(`[images] No photo yet for "${key}"; showing placeholder. Run: npm run check:images`);
}

export function photo(key: ImageKey): Photo {
  const c = creditMap[key];
  const m = meta[key];
  if (!c) {
    // Never break a page or a deploy over a missing photo: show the branded
    // placeholder and warn (visible in dev console and build logs).
    // `npm run check:images` lists every missing photo.
    warnOnce(key);
    return {
      key,
      src: "/images/placeholder.jpg",
      width: 1600,
      height: 1067,
      alt: m.alt,
      caption: `${m.caption} (photo pending)`,
      credit: "ORELAXER",
      licence: "placeholder",
      licenceUrl: "",
      source: "",
    };
  }
  return {
    key,
    src: c.file,
    width: c.width,
    height: c.height,
    alt: m.alt,
    caption: m.caption,
    credit: c.artist,
    licence: c.licence,
    licenceUrl: c.licenceUrl,
    source: c.source,
  };
}

export const allPhotos = (): Photo[] =>
  (Object.keys(meta) as ImageKey[]).filter((k) => creditMap[k]).map(photo);
