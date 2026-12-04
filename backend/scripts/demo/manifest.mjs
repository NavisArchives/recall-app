/**
 * The public demo family, as data.
 *
 * Everything the demo seeder builds — the cast, the seven channels, every
 * photograph's file name, caption and date — is written down here once, so
 * the seeder, the nightly reset and the photo shot list cannot disagree.
 *
 * Every person is invented. No photograph of a real person belongs in the
 * demo: the pictures are generated for it, and until they exist the seeder
 * falls back to the drawn placeholder scenes in ../lib/scenes/.
 *
 * Photographs live in ./photos/, one folder per channel, named exactly as
 * `file` below; portraits in ./photos/people/. Drop a JPEG in with the right
 * name and the next seed or reset uses it — no code change.
 */

export const DEMO_EMAIL_DEFAULT = "demo@recall.family";

/*
 * Public by design: it is printed in the README so anyone can try Recall.
 * What it can change is limited by the server (middleware/demoGuard.ts).
 * Meets the 10-character minimum of services/familyAuth.ts.
 */
export const DEMO_PASSWORD = "recall-demo-2026";

/** The PIN of the demo administrator, for the typed sign-in path. */
export const DEMO_PIN = "246810";

export const FAMILY = {
  displayName: "Lemaire",
  subject: {
    name: "Christine Lemaire",
    birthDate: "1944-03-12",
    residence: "Uccle, Brussels",
    portrait: { file: "people/christine.jpg", placeholder: "christine" },
  },
};

/** The people around her. `admin` is the profile "Try the demo" opens. */
export const CAST = [
  {
    key: "christine",
    name: "Christine Lemaire",
    role: "subject",
    relation: "Herself — the person the archive is for",
    ageRange: "born 1944; 24 in 1968, about 40 in the 1980s, 82 today",
    look:
      "Slim, 1.62 m; oval face, light-brown eyes; shoulder-length chestnut hair worn in a soft flip in the 60s–70s, a short grey bob with a side parting from the 2000s on; thin gold-rimmed glasses from the 1990s; small gold hoop earrings; favours navy, cream and a camel cardigan",
  },
  {
    key: "henri",
    name: "Henri Lemaire",
    role: "appears in photographs only (her late husband, d. 2011)",
    relation: "Husband",
    ageRange: "born 1941; 27 in 1968, about 45 in the 1980s",
    look:
      "Tall, 1.85 m, broad-shouldered; dark wavy hair combed back, greying at the temples from the late 70s; neat moustache from 1975 on; heavy black-framed glasses; white shirt with rolled sleeves, braces on Sundays",
  },
  {
    key: "anne",
    name: "Anne Lemaire",
    role: "admin",
    relation: "Daughter",
    ageRange: "born 1972; a child in the 1970s–80s, 54 today",
    look:
      "Medium build; her father's dark wavy hair, worn shoulder-length, now with a few grey strands; round tortoiseshell glasses as an adult; freckles; wears a green or rust knitted jumper",
    portrait: { file: "people/anne.jpg", placeholder: "marie" },
  },
  {
    key: "marc",
    name: "Marc Lemaire",
    role: "co_author",
    relation: "Son",
    ageRange: "born 1975; a child in the 1980s, 51 today",
    look:
      "Tall and lean like his father; short sandy-brown hair, receding today; clean-shaven; no glasses; outdoor jacket, rolled sleeves",
    portrait: { file: "people/marc.jpg", placeholder: "paul" },
  },
  {
    key: "lea",
    name: "Léa Lemaire",
    role: "co_author",
    relation: "Granddaughter (Anne's daughter)",
    ageRange: "born 2002; a toddler in 2004, a teenager in 2016, 24 today",
    look:
      "Petite; long straight dark-blonde hair usually in a ponytail; Christine's light-brown eyes; small nose stud as an adult; denim jacket",
    portrait: { file: "people/lea.jpg", placeholder: "sophie" },
  },
];

/*
 * Seven channels. `type` is the content type (album or instruction — the
 * two that need nothing but photographs). For an album the first photograph
 * is the cover; for an instruction the photographs are the steps in order
 * and each caption is the step's sentence.
 */
export const CHANNELS = [
  {
    number: 1,
    folder: "01-the-house-in-uccle",
    title: "The house in Uccle",
    type: "album",
    date: "1974-05-01",
    description: "Rue du Doyenné, from the day the keys came to the day the grandchildren took over the garden.",
    photos: [
      { file: "01.jpg", placeholder: "house", takenOn: "1974-05-11", era: "1970s", setting: "Front of a brick Brussels terraced house with a blue door, spring", people: ["christine", "henri"], caption: "The day we got the keys, May 1974." },
      { file: "02.jpg", placeholder: "garden", takenOn: "1978-07-02", era: "1970s", setting: "Narrow back garden with an apple tree and a washing line", people: ["christine", "anne"], caption: "Anne under the apple tree, the first year it gave apples." },
      { file: "03.jpg", placeholder: "table", takenOn: "1983-12-24", era: "1980s", setting: "Front room with a dark wood dresser, lace curtains, Christmas tree", people: ["christine", "henri", "anne", "marc"], caption: "Christmas Eve in the front room." },
      { file: "04.jpg", placeholder: "street", takenOn: "1991-04-14", era: "1990s", setting: "The street in front of the house, a red Volvo 240 parked outside", people: ["henri", "marc"], caption: "Henri teaching Marc to park the Volvo." },
      { file: "05.jpg", placeholder: "garden", takenOn: "2019-06-08", era: "2010s", setting: "The same back garden, now with a wooden bench and pots of geraniums", people: ["christine", "lea"], caption: "Léa and me on the bench Henri built." },
    ],
  },
  {
    number: 2,
    folder: "02-sunday-lunches",
    title: "Sunday lunches",
    type: "album",
    date: "1986-01-01",
    description: "Forty years of the same table, the same roast chicken and the same arguments about football.",
    photos: [
      { file: "01.jpg", placeholder: "table", takenOn: "1986-03-16", era: "1980s", setting: "Dining room, white tablecloth, roast chicken and frites, afternoon window light", people: ["christine", "henri", "anne", "marc"], caption: "Roast chicken, as every Sunday." },
      { file: "02.jpg", placeholder: "table", takenOn: "1994-10-09", era: "1990s", setting: "Same dining room, birthday cake with candles", people: ["christine", "henri", "anne", "marc"], caption: "Henri's birthday lunch. He blew the candles out twice." },
      { file: "03.jpg", placeholder: "kettle", takenOn: "2003-05-11", era: "2000s", setting: "Kitchen doorway, Christine carrying a tray of coffee cups", people: ["christine"], caption: "Coffee after lunch, always in the good cups." },
      { file: "04.jpg", placeholder: "table", takenOn: "2015-04-05", era: "2010s", setting: "Garden table under a parasol, Easter lunch, family of six", people: ["christine", "anne", "marc", "lea"], caption: "Easter in the garden." },
      { file: "05.jpg", placeholder: "table", takenOn: "2024-11-17", era: "2020s", setting: "Close, overhead phone shot of the table mid-meal, hands passing plates", people: ["christine", "anne", "lea"], caption: "Last November. Léa made the dessert." },
    ],
  },
  {
    number: 3,
    folder: "03-making-the-morning-coffee",
    title: "Making the morning coffee",
    type: "instruction",
    date: "2025-02-01",
    description: "Her own coffee, her own way — one step at a time.",
    photos: [
      { file: "01.jpg", placeholder: "kettle", takenOn: "2025-02-03", era: "2020s", setting: "Her kitchen counter, cream enamel kettle, morning light", people: [], caption: "Fill the kettle to the line and switch it on." },
      { file: "02.jpg", placeholder: "cup", takenOn: "2025-02-03", era: "2020s", setting: "Close-up: two spoons of ground coffee going into a porcelain filter on a cup", people: [], caption: "Two spoons of coffee in the filter." },
      { file: "03.jpg", placeholder: "pouring", takenOn: "2025-02-03", era: "2020s", setting: "Close-up: hand pouring hot water from the kettle into the filter", people: [], caption: "When the kettle clicks, pour the water slowly." },
      { file: "04.jpg", placeholder: "cup", takenOn: "2025-02-03", era: "2020s", setting: "The finished cup on a saucer by the window, a biscuit beside it", people: [], caption: "Take the filter off. Your coffee is ready." },
    ],
  },
  {
    number: 4,
    folder: "04-our-wedding-1968",
    title: "Our wedding, 1968",
    type: "album",
    date: "1968-06-22",
    description: "Saint-Pierre in Uccle, a June Saturday, and a reception that went on until three.",
    photos: [
      { file: "01.jpg", placeholder: "wedding", takenOn: "1968-06-22", era: "1960s", setting: "Church steps of a Brussels stone church, rice in the air", people: ["christine", "henri"], caption: "Coming out of Saint-Pierre." },
      { file: "02.jpg", placeholder: "wedding", takenOn: "1968-06-22", era: "1960s", setting: "Formal studio-style portrait of the couple, she seated, he standing", people: ["christine", "henri"], caption: "The portrait for the mantelpiece." },
      { file: "03.jpg", placeholder: "table", takenOn: "1968-06-22", era: "1960s", setting: "Reception hall, long tables, a three-tier cake", people: ["christine", "henri"], caption: "Cutting the cake." },
      { file: "04.jpg", placeholder: "wedding", takenOn: "1968-06-22", era: "1960s", setting: "Dance floor, the couple dancing, guests blurred around them", people: ["christine", "henri"], caption: "Our first dance. Henri stepped on my dress." },
    ],
  },
  {
    number: 5,
    folder: "05-summers-at-the-sea",
    title: "Summers at the sea",
    type: "album",
    date: "1979-08-01",
    description: "Every August in De Panne: the dunes, the cuistax and the wind.",
    photos: [
      { file: "01.jpg", placeholder: "street", takenOn: "1979-08-12", era: "1970s", setting: "Wide Belgian North Sea beach, striped windbreaks, grey-blue sky", people: ["christine", "anne"], caption: "De Panne, the summer Anne learned to swim." },
      { file: "02.jpg", placeholder: "street", takenOn: "1982-08-05", era: "1980s", setting: "Seafront promenade, a four-seat pedal cart (cuistax)", people: ["henri", "anne", "marc"], caption: "Henri pedalling, the children doing nothing." },
      { file: "03.jpg", placeholder: "farm", takenOn: "1985-08-18", era: "1980s", setting: "Sand dunes with marram grass, late afternoon", people: ["christine", "marc"], caption: "Marc looking for the sea from the top of the dune." },
      { file: "04.jpg", placeholder: "table", takenOn: "1988-08-09", era: "1980s", setting: "Café terrace on the promenade, glasses of grenadine, waffles", people: ["christine", "henri", "anne", "marc"], caption: "Waffles at Le Phare, our café." },
      { file: "05.jpg", placeholder: "street", takenOn: "2010-08-14", era: "2010s", setting: "Same beach, an older couple on a bench facing the sea", people: ["christine", "henri"], caption: "Our last August together at the sea." },
    ],
  },
  {
    number: 6,
    folder: "06-watering-the-plants",
    title: "Watering the plants",
    type: "instruction",
    date: "2025-03-01",
    description: "The geraniums on the windowsill, every Monday and Thursday.",
    photos: [
      { file: "01.jpg", placeholder: "plants", takenOn: "2025-03-03", era: "2020s", setting: "A small green watering can filled at the kitchen tap", people: [], caption: "Fill the green watering can halfway." },
      { file: "02.jpg", placeholder: "plants", takenOn: "2025-03-03", era: "2020s", setting: "Windowsill with three pots of red geraniums", people: [], caption: "Water each pot on the windowsill until the soil is dark." },
      { file: "03.jpg", placeholder: "plants", takenOn: "2025-03-03", era: "2020s", setting: "The empty watering can back in its place under the sink", people: [], caption: "Put the can back under the sink. Done until Thursday." },
    ],
  },
  {
    number: 7,
    folder: "07-the-grandchildren",
    title: "The grandchildren",
    type: "album",
    date: "2004-01-01",
    description: "Léa, from her first steps in the garden to her graduation.",
    photos: [
      { file: "01.jpg", placeholder: "garden", takenOn: "2004-05-30", era: "2000s", setting: "The back garden, a toddler taking first steps towards her grandmother", people: ["christine", "lea"], caption: "Léa's first steps, straight to me." },
      { file: "02.jpg", placeholder: "album", takenOn: "2009-12-25", era: "2000s", setting: "Front room at Christmas, a child unwrapping a present on the carpet", people: ["christine", "henri", "lea"], caption: "Christmas, the year of the bicycle." },
      { file: "03.jpg", placeholder: "kettle", takenOn: "2012-04-07", era: "2010s", setting: "Kitchen, grandmother and girl baking, flour everywhere", people: ["christine", "lea"], caption: "Baking the lemon cake together." },
      { file: "04.jpg", placeholder: "street", takenOn: "2016-07-03", era: "2010s", setting: "Seaside promenade, a teenager and her grandmother eating ice cream", people: ["christine", "lea"], caption: "Ice cream in De Panne, for old times' sake." },
      { file: "05.jpg", placeholder: "album", takenOn: "2024-06-28", era: "2020s", setting: "University courtyard, graduation gown, grandmother beside her", people: ["christine", "anne", "lea"], caption: "Léa's graduation. I wore the blue dress." },
    ],
  },
];

/** Suggested missions, so the Missions page is not empty in the demo. */
export const MISSIONS = [
  { title: "Describe the photos in Summers at the sea", task_kind: "describe_photos" },
  { title: "Add photos to The grandchildren", task_kind: "add_photos", task_count: 4 },
  { title: "Record Anne telling the story of the wedding", task_kind: "record" },
];
