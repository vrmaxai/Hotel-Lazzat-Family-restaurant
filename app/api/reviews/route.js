import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 30;

/* =====================================================================
   SETTINGS (Cost Optimized, Fast & Hard-Locked Model)
   ===================================================================== */
const MODEL = 'gemini-3.5-flash-lite'; // Hard-locked: sabse fast aur sasta model
const MAX_ROUNDS = 2;                   // 1 single call; fail hone par sirf 1 retry round
const CALL_TIMEOUT_MS = 12000;          // 12 second timeout
const MAX_OUTPUT_TOKENS = 560;          // 1 to 8 lines ke liye proper token cap
const HISTORY_SIZE = 120;               // Server memory: pichhle 120 reviews track honge
const RECENT_WINDOW = 25;               // Lagatar 25-50 reviews me pattern repeat nahi hoga

/* =====================================================================
   BUSINESS PACK  (Client: Hotel Lazzat & Family Restaurant, Parsodi, Umred)
   Verified Address: Bhiwapur Rd, Chichghare Layout, Parsodi, Umred,
                     Maharashtra 441203
   Place ID: ChIJp7Z-Q5yr1DsRmwgf1GkXRgo | Open 24 Hours | Established ~2010
   100% Verified Updated Menu List:
   1. Biryani Specials:
      - Mutton Biryani & Chicken Biryani
   2. Authentic Saoji, Mutton & Non-Veg Mains:
      - Gavrani Chicken Saoji, Mutton Sabji, Khima Kaleji,
        Chicken Chatpata, Mughlai & Chicken Tandoori
   3. Traditional Vidarbha & Rustic Specials:
      - Jawari chi Bhakri (Jawari Bhakar), Kankicha Bhat (traditional rice),
        Baingan Bharta, Patwadi (Vidarbha Patodi) & Dadh ka Anda
   4. Homemade Paneer & Pure Amul Butter Quality:
      - Khakas Paneer prepared with fresh homemade (ghar ka bana hua) paneer
      - Rich cooking using genuine Amul Butter
   ===================================================================== */
const OWNER_NAME = process.env.OWNER_NAME || 'Hotel Lazzat team';
const SHOP_WORD = 'family restaurant and dhaba';
const PRODUCT_WORD = 'Mutton Biryani, Chicken Biryani, Gavrani Chicken Saoji, Mutton Sabji, Khima Kaleji, Chicken Tandoori, Mughlai, Chicken Chatpata, Jawari Bhakri, Kankicha Bhat, Baingan Bharta, Patwadi, Khakas Paneer or Dadh ka Anda';

// Exact Updated Menu Dish groups (MODEL_SERIES):
const MODEL_SERIES = [
  { n: 'biryani|mutton biryani|chicken biryani',                                w: 10, variants: [['Mutton Biryani', 5], ['Chicken Biryani', 5]] },
  { n: 'saoji|gavrani|mutton sabji|khima kaleji|khema kaleji',                  w: 10, variants: [['Gavrani Chicken Saoji', 5], ['Mutton Sabji', 5], ['Khima Kaleji', 4]] },
  { n: 'tandoori|mughlai|chatpata|chicken tandoori|chicken chatpata',           w: 9,  variants: [['Chicken Tandoori', 5], ['Chicken Chatpata', 4], ['Mughlai Chicken', 4]] },
  { n: 'bhakri|bhakar|jawari|kankicha bhat|bhat|rice',                          w: 9,  variants: [['Jawari Bhakri & Kankicha Bhat', 5], ['Kankicha Bhat (Rice)', 4]] },
  { n: 'patwadi|baingan bharta|baigan bharta|khakas paneer|homemade paneer',    w: 9,  variants: [['Patwadi & Baingan Bharta', 5], ['Khakas Paneer (Homemade Paneer)', 5]] },
  { n: 'dadh ka anda|anda|amul butter',                                         w: 7,  variants: [['Dadh ka Anda', 5], ['Amul Butter Rich Taste', 3]] },
];

// Dedicated Local SEO Keywords covering Parsodi, Umred, Bhiwapur Rd & Vidarbha Specials
const SEO_KEYWORDS = [
  'best mutton biryani in Umred',
  'Hotel Lazzat and Family Restaurant Parsodi',
  'best Gavrani Chicken Saoji in Umred Maharashtra',
  'chicken biryani and mutton sabji in Parsodi Umred',
  'Khima Kaleji and Chicken Tandoori in Umred',
  'best family restaurant on Bhiwapur Road Parsodi',
  'Jawari Bhakri and Kankicha Bhat in Umred',
  'Patwadi and Baingan Bharta in Parsodi Umred',
  'Khakas Paneer and homemade paneer in Umred',
  '24 hour open restaurant in Parsodi Umred',
  'best non veg dhaba in Umred Maharashtra',
  'Chicken Chatpata and Mughlai in Parsodi Umred',
  'Dadh ka Anda and rustic food in Umred',
  'late night dhaba on Bhiwapur Road Umred',
  'authentic Saoji restaurant in Umred 441203',
  'family dining restaurant in Chichghare Layout Parsodi',
  'Amul butter and homemade paneer dishes in Umred',
  'top biryani and Saoji spot in Parsodi Umred',
];

const KEYWORD_PLACEMENTS = [
  'in the first half of the review (never as the very first words)',
  'somewhere naturally in the middle of the review',
  'near the end of the review',
  'wherever it blends most naturally into a sentence',
];

// Topics: id, prompt text, aur check regex — 100% matched to the updated menu
const TOPICS = {
  location: {
    id: 'location',
    text: 'the convenient highway-side location: easy to spot on Bhiwapur Road in Chichghare Layout, Parsodi, Umred (Maharashtra), great for local families and travellers',
    must: /parsodi|umred|bhiwapur|chichghare|maharashtra|nagpur|441203|location|road|dhaba|spot|reach/i,
  },
  biryani: {
    id: 'biryani',
    text: 'flavourful Mutton Biryani and Chicken Biryani: fragrant rice cooked with tender, well-spiced meat pieces and rich aroma',
    must: /biryani|mutton biryani|chicken biryani|rice|spices|aroma|flavour|flavor/i,
  },
  saoji_mutton_kaleji: {
    id: 'saoji_mutton_kaleji',
    text: 'authentic Gavrani Chicken Saoji, Mutton Sabji and Khima Kaleji: bold Vidarbha Saoji masala with tender Gavrani chicken, rich mutton sabji and spicy Khima Kaleji',
    must: /saoji|gavrani|mutton sabji|khima|khema|kaleji|spicy|masala|vidarbha|authentic/i,
  },
  tandoori_mughlai_chatpata: {
    id: 'tandoori_mughlai_chatpata',
    text: 'Chicken Tandoori, Mughlai and Chicken Chatpata: smoky, juicy Chicken Tandoori alongside creamy Mughlai gravy and zesty Chicken Chatpata',
    must: /tandoori|mughlai|mughalai|chatpata|smoky|juicy|chicken|starter|gravy/i,
  },
  bhakri_kankicha_bhat: {
    id: 'bhakri_kankicha_bhat',
    text: 'traditional Jawari chi Bhakri (Jawari Bhakar) and Kankicha Bhat (traditional rice): freshly made rustic Jawari Bhakri and comforting Kankicha Bhat rice that pair wonderfully with spicy gravies',
    must: /bhakri|bhakar|jawari|kankicha|bhat|rice|traditional|rustic|fresh/i,
  },
  patwadi_bharta: {
    id: 'patwadi_bharta',
    text: 'authentic Vidarbha Patwadi and Baingan Bharta: classic homestyle Patwadi and smoky, flavourful Baingan Bharta that taste truly traditional',
    must: /patwadi|patodi|baingan|baigan|bharta|smoky|traditional|vidarbha|homestyle/i,
  },
  khakas_homemade_paneer: {
    id: 'khakas_homemade_paneer',
    text: 'Khakas Paneer made with fresh homemade (ghar ka bana hua) paneer and pure Amul Butter: super soft, fresh house-made paneer cooked rich with genuine Amul Butter',
    must: /khakas|paneer|homemade|ghar|fresh|soft|amul butter|butter/i,
  },
  dadh_ka_anda: {
    id: 'dadh_ka_anda',
    text: 'unique rustic Dadh ka Anda: flavourful, well-spiced Dadh ka Anda that egg lovers really enjoy as a special dhaba treat',
    must: /dadh|anda|egg|spicy|unique|special|taste/i,
  },
  amul_butter_quality: {
    id: 'amul_butter_quality',
    text: 'pure Amul Butter and fresh homemade paneer quality: real Amul Butter richness and house-made paneer instead of rubbery store-bought paneer, making every dish taste genuine',
    must: /amul|butter|homemade|ghar|paneer|pure|fresh|quality|genuine|rich/i,
  },
  open_24_hours: {
    id: 'open_24_hours',
    text: 'open 24 hours convenience: dependable round-the-clock dining on Bhiwapur Road in Parsodi, Umred — a huge relief for late-night highway travellers and midnight cravings',
    must: /24|24 hours|24x7|late night|midnight|night|anytime|open|hours|traveller|traveler|highway/i,
  },
  family_dhaba_vibe: {
    id: 'family_dhaba_vibe',
    text: 'casual family-friendly dhaba atmosphere: relaxed seating since 2010 where both families and friend groups can sit comfortably and enjoy hearty meals together',
    must: /family|families|dhaba|casual|seating|atmosphere|vibe|friends|group|comfortable|2010|relaxed/i,
  },
  service_value: {
    id: 'service_value',
    text: 'generous portions, warm service and fair value: filling plates, quick hot serving and pocket-friendly value for groups (do not mention exact rupee amounts)',
    must: /service|staff|quick|fast|hot|portion|portions|quantity|value|worth|reasonable|budget|affordable|polite/i,
  },
  repeat: {
    id: 'repeat',
    text: 'favourite regular spot in Umred: visited Hotel Lazzat multiple times with family and friends and always come back for the consistent taste',
    must: /again|regular|always|often|repeat|family|friends|recommend|favourite|favorite|consistent/i,
  },
};

// Frontend hotel-lazzat-umred/app/page.js ke exact chip labels (100% synced + strict isolation)
const CHIPS = {
  'Mutton Biryani': {
    id: 'chip_mutton_biryani',
    text: 'aromatic, flavourful Mutton Biryani cooked with tender mutton pieces and rich spices',
    must: /mutton biryani|biryani/i,
    forbid: /patwadi|baingan|baigan|khakas|dadh ka anda|tandoori|mughlai|chatpata/i,
    strictRule: 'Focus strictly on Mutton Biryani. Do NOT mention Patwadi, Baingan Bharta, Khakas Paneer, Dadh ka Anda, Chicken Tandoori, Mughlai, or Chicken Chatpata.',
    personas: [
      'a biryani lover from Umred who came specifically for Mutton Biryani at Hotel Lazzat, enthusiastic and satisfied tone',
      'a group of friends sharing hot Mutton Biryani on Bhiwapur Road Parsodi, lively and genuine tone',
    ],
    buyerLines: [
      'You ordered Mutton Biryani here with family and friends.',
      'You stopped in Parsodi Umred specifically for hot Mutton Biryani.',
    ],
    openers: [
      'start with ordering Mutton Biryani at Hotel Lazzat in Parsodi Umred',
      'start with the aroma and tender mutton pieces in their Mutton Biryani',
    ],
    middleFlows: [
      'mention how fragrant the rice was with juicy, well-spiced mutton pieces and generous portion size in the Mutton Biryani',
    ],
    seoKeywords: [
      'best mutton biryani in Umred',
      'Hotel Lazzat and Family Restaurant Parsodi',
      'top biryani and Saoji spot in Parsodi Umred',
    ],
  },
  'Chicken Biryani': {
    id: 'chip_chicken_biryani',
    text: 'fragrant, spiced Chicken Biryani served hot with tender chicken pieces',
    must: /chicken biryani|biryani/i,
    forbid: /patwadi|baingan|baigan|khakas|dadh ka anda|tandoori|mughlai|chatpata/i,
    strictRule: 'Focus strictly on Chicken Biryani. Do NOT mention Patwadi, Baingan Bharta, Khakas Paneer, Dadh ka Anda, Chicken Tandoori, Mughlai, or Chicken Chatpata.',
    personas: [
      'a biryani fan from Parsodi Umred who loved the aromatic Chicken Biryani served hot, warm and clear tone',
      'a highway traveller stopping on Bhiwapur Road for a filling plate of Chicken Biryani, crisp and satisfied tone',
    ],
    buyerLines: [
      'You ordered Chicken Biryani here.',
      'You stopped for a hot plate of Chicken Biryani on Bhiwapur Road.',
    ],
    openers: [
      'start with ordering Chicken Biryani at Hotel Lazzat in Parsodi',
      'start with how flavourful and well-spiced the Chicken Biryani tasted',
    ],
    middleFlows: [
      'highlight the aromatic rice, tender spiced chicken and generous serving of Chicken Biryani served piping hot',
    ],
    seoKeywords: [
      'chicken biryani and mutton sabji in Parsodi Umred',
      'Hotel Lazzat and Family Restaurant Parsodi',
      'top biryani and Saoji spot in Parsodi Umred',
    ],
  },
  'Gavrani Saoji': {
    id: 'chip_gavrani_saoji',
    text: 'authentic spicy Gavrani Chicken Saoji cooked in bold Vidarbha Saoji masala',
    must: /saoji|gavrani/i,
    forbid: /khakas|patwadi|baingan|baigan|dadh ka anda|mughlai|tandoori|biryani/i,
    strictRule: 'Focus strictly on Gavrani Chicken Saoji. Do NOT mention Khakas Paneer, Patwadi, Baingan Bharta, Dadh ka Anda, Mughlai, Tandoori, or Biryani.',
    personas: [
      'a Vidarbha spice lover from Umred / Nagpur side who came for authentic Gavrani Chicken Saoji, heartfelt and impressed tone',
      'a diner enjoying hot Gavrani Chicken Saoji with Jawari Bhakri on Bhiwapur Road, warm and appreciative tone',
    ],
    buyerLines: [
      'You ordered authentic Gavrani Chicken Saoji here.',
      'You had spicy Gavrani Chicken Saoji with hot Jawari Bhakri.',
    ],
    openers: [
      'start with craving authentic Gavrani Chicken Saoji in Umred',
      'start with the bold Vidarbha Saoji masala kick in their Gavrani Chicken Saoji',
    ],
    middleFlows: [
      'highlight the authentic Vidarbha Saoji spice kick and tender Gavrani chicken cooked in rich gravy',
    ],
    seoKeywords: [
      'best Gavrani Chicken Saoji in Umred Maharashtra',
      'authentic Saoji restaurant in Umred 441203',
      'best non veg dhaba in Umred Maharashtra',
    ],
  },
  'Mutton Sabji': {
    id: 'chip_mutton_sabji',
    text: 'rich, slow-cooked Mutton Sabji with authentic Vidarbha spices and tender mutton',
    must: /mutton sabji|mutton/i,
    forbid: /khakas|patwadi|baingan|baigan|dadh ka anda|tandoori|mughlai|chatpata/i,
    strictRule: 'Focus strictly on Mutton Sabji (may mention pairing with Jawari Bhakri or Kankicha Bhat rice). Do NOT mention Khakas Paneer, Patwadi, Baingan Bharta, Dadh ka Anda, Tandoori, Mughlai, or Chatpata.',
    personas: [
      'a family diner in Parsodi Umred who ordered Mutton Sabji with Jawari Bhakri, deeply satisfied with the tender meat and gravy',
      'a non-veg foodie stopping on Bhiwapur Road for hot Mutton Sabji and Kankicha Bhat rice, genuine tone',
    ],
    buyerLines: [
      'You ordered Mutton Sabji with fresh Jawari Bhakri.',
      'You had rich Mutton Sabji and Kankicha Bhat rice with family.',
    ],
    openers: [
      'start with ordering Mutton Sabji at Hotel Lazzat in Parsodi Umred',
      'start with how tender and flavourful the Mutton Sabji gravy tasted',
    ],
    middleFlows: [
      'highlight the slow-cooked tenderness of the mutton and rich Vidarbha masala in the Mutton Sabji paired with hot bhakri or rice',
    ],
    seoKeywords: [
      'chicken biryani and mutton sabji in Parsodi Umred',
      'best non veg dhaba in Umred Maharashtra',
      'Hotel Lazzat and Family Restaurant Parsodi',
    ],
  },
  'Khima Kaleji': {
    id: 'chip_khima_kaleji',
    text: 'spicy, rich Khima Kaleji cooked cleanly with bold dhaba-style spices',
    must: /khima|khema|kaleji/i,
    forbid: /khakas|patwadi|baingan|baigan|dadh ka anda|tandoori|mughlai|biryani/i,
    strictRule: 'Focus strictly on Khima Kaleji. Do NOT mention Khakas Paneer, Patwadi, Baingan Bharta, Dadh ka Anda, Tandoori, Mughlai, or Biryani.',
    personas: [
      'a dhaba food lover in Umred who came specifically for spicy Khima Kaleji, enthusiastic and genuine tone',
      'a regular diner on Bhiwapur Road who loves pairing hot Khima Kaleji with fresh bhakri, satisfied tone',
    ],
    buyerLines: [
      'You ordered spicy Khima Kaleji here.',
      'You had Khima Kaleji with hot Jawari Bhakri at Hotel Lazzat.',
    ],
    openers: [
      'start with ordering Khima Kaleji at Hotel Lazzat in Parsodi',
      'start with how well-cooked and flavourful their spicy Khima Kaleji tasted',
    ],
    middleFlows: [
      'mention how cleanly prepared, rich and aromatic the Khima Kaleji was with authentic dhaba masala',
    ],
    seoKeywords: [
      'Khima Kaleji and Chicken Tandoori in Umred',
      'best non veg dhaba in Umred Maharashtra',
      'Hotel Lazzat and Family Restaurant Parsodi',
    ],
  },
  'Chicken Tandoori': {
    id: 'chip_chicken_tandoori',
    text: 'smoky, juicy Chicken Tandoori freshly roasted with rich spices and butter finish',
    must: /tandoori|chicken tandoori/i,
    forbid: /patwadi|baingan|baigan|khakas|dadh ka anda|kankicha|saoji|biryani/i,
    strictRule: 'Focus strictly on Chicken Tandoori. Do NOT mention Patwadi, Baingan Bharta, Khakas Paneer, Dadh ka Anda, Kankicha Bhat, Saoji, or Biryani.',
    personas: [
      'a group of friends in Umred hanging out over smoky Chicken Tandoori, upbeat and casual tone',
      'a diner stopping on Bhiwapur Road who loved the juicy, freshly charred Chicken Tandoori, satisfied tone',
    ],
    buyerLines: [
      'You ordered hot Chicken Tandoori with friends.',
      'You tried their smoky Chicken Tandoori here.',
    ],
    openers: [
      'start with ordering Chicken Tandoori at Hotel Lazzat in Parsodi',
      'start with how smoky, juicy and well-marinated the Chicken Tandoori came out',
    ],
    middleFlows: [
      'highlight the crisp smoky char, tender juicy meat and rich Amul Butter touch on the Chicken Tandoori',
    ],
    seoKeywords: [
      'Khima Kaleji and Chicken Tandoori in Umred',
      'Hotel Lazzat and Family Restaurant Parsodi',
      'best family restaurant on Bhiwapur Road Parsodi',
    ],
  },
  'Chicken Chatpata': {
    id: 'chip_chicken_chatpata',
    text: 'zesty, tangy Chicken Chatpata bursting with lively masala flavours',
    must: /chatpata|chicken chatpata/i,
    forbid: /patwadi|baingan|baigan|khakas|dadh ka anda|kankicha|saoji|biryani/i,
    strictRule: 'Focus strictly on Chicken Chatpata. Do NOT mention Patwadi, Baingan Bharta, Khakas Paneer, Dadh ka Anda, Kankicha Bhat, Saoji, or Biryani.',
    personas: [
      'a foodie with friends in Parsodi Umred who loved the tangy, spicy kick of Chicken Chatpata, lively and natural tone',
    ],
    buyerLines: [
      'You ordered Chicken Chatpata with friends here.',
    ],
    openers: [
      'start with trying Chicken Chatpata at Hotel Lazzat in Parsodi Umred',
      'start with the tangy, chatpata masala taste of their Chicken Chatpata',
    ],
    middleFlows: [
      'describe how flavourful, juicy and well-balanced the zesty masala in Chicken Chatpata tasted',
    ],
    seoKeywords: [
      'Chicken Chatpata and Mughlai in Parsodi Umred',
      'Hotel Lazzat and Family Restaurant Parsodi',
      'best non veg dhaba in Umred Maharashtra',
    ],
  },
  'Mughlai': {
    id: 'chip_mughlai',
    text: 'rich, creamy Mughlai dish cooked with aromatic spices and Amul Butter',
    must: /mughlai|mughalai/i,
    forbid: /patwadi|baingan|baigan|khakas|dadh ka anda|kankicha|saoji|biryani/i,
    strictRule: 'Focus strictly on their Mughlai dish. Do NOT mention Patwadi, Baingan Bharta, Khakas Paneer, Dadh ka Anda, Kankicha Bhat, Saoji, or Biryani.',
    personas: [
      'a family diner in Umred who loved the rich, creamy Mughlai gravy cooked with Amul Butter, warm and appreciative tone',
    ],
    buyerLines: [
      'You ordered their rich Mughlai dish for dinner here.',
    ],
    openers: [
      'start with ordering the rich Mughlai dish at Hotel Lazzat',
      'start with how creamy and aromatic the Mughlai gravy tasted',
    ],
    middleFlows: [
      'highlight the velvety texture, balanced spices and genuine Amul Butter richness in their Mughlai gravy',
    ],
    seoKeywords: [
      'Chicken Chatpata and Mughlai in Parsodi Umred',
      'Hotel Lazzat and Family Restaurant Parsodi',
      'best family restaurant on Bhiwapur Road Parsodi',
    ],
  },
  'Jawari Bhakri': {
    id: 'chip_jawari_bhakri',
    text: 'fresh, hot hand-patted Jawari chi Bhakri (Jawari Bhakar) with authentic rustic taste',
    must: /bhakri|bhakar|jawari/i,
    forbid: /dadh ka anda|tandoori|mughlai|chatpata|biryani/i,
    strictRule: 'Focus strictly on fresh Jawari chi Bhakri (Jawari Bhakar). Do NOT mention Dadh ka Anda, Tandoori, Mughlai, Chatpata, or Biryani.',
    personas: [
      'a traditional Vidarbha food lover thrilled to get hot, fresh Jawari Bhakri in Parsodi Umred, warm and nostalgic tone',
    ],
    buyerLines: [
      'You ordered fresh hot Jawari Bhakri with your meal here.',
    ],
    openers: [
      'start with how fresh and soft the Jawari Bhakri was served at Hotel Lazzat',
      'start with being so happy to find authentic hand-patted Jawari chi Bhakri on Bhiwapur Road',
    ],
    middleFlows: [
      'highlight how hot, soft and homestyle the Jawari Bhakri tasted alongside spicy Vidarbha gravies',
    ],
    seoKeywords: [
      'Jawari Bhakri and Kankicha Bhat in Umred',
      'Hotel Lazzat and Family Restaurant Parsodi',
      'best family restaurant on Bhiwapur Road Parsodi',
    ],
  },
  'Kankicha Bhat': {
    id: 'chip_kankicha_bhat',
    text: 'comforting traditional Kankicha Bhat (authentic Vidarbha rice dish) served hot and fresh',
    must: /kankicha|bhat|rice/i,
    forbid: /dadh ka anda|tandoori|mughlai|chatpata|biryani/i,
    strictRule: 'Focus strictly on Kankicha Bhat (clearly treat it as a traditional rustic rice dish). Do NOT mention Dadh ka Anda, Tandoori, Mughlai, Chatpata, or Biryani.',
    personas: [
      'a Vidarbha food lover happy to find authentic Kankicha Bhat rice served warm in Parsodi Umred, nostalgic and satisfied tone',
    ],
    buyerLines: [
      'You ordered traditional Kankicha Bhat (rice) with your meal here.',
    ],
    openers: [
      'start with enjoying traditional Kankicha Bhat rice at Hotel Lazzat in Parsodi',
      'start with how comforting and homestyle the Kankicha Bhat rice tasted',
    ],
    middleFlows: [
      'mention how rarely you find authentic Kankicha Bhat rice at highway restaurants and how nicely it paired with their gravies',
    ],
    seoKeywords: [
      'Jawari Bhakri and Kankicha Bhat in Umred',
      'Hotel Lazzat and Family Restaurant Parsodi',
      'family dining restaurant in Chichghare Layout Parsodi',
    ],
  },
  'Baingan Bharta': {
    id: 'chip_baingan_bharta',
    text: 'smoky, rustic Baingan Bharta cooked in authentic Vidarbha dhaba style',
    must: /baingan|baigan|bharta/i,
    forbid: /chicken|mutton|kaleji|anda|tandoori|mughlai|biryani/i,
    strictRule: 'Focus strictly on pure-veg smoky Baingan Bharta (may mention pairing with Jawari Bhakri). NEVER mention chicken, mutton, egg, or biryani.',
    personas: [
      'a vegetarian diner in Umred who loved the smoky, rustic flavour of Baingan Bharta with Jawari Bhakri, warm and impressed tone',
    ],
    buyerLines: [
      'You ordered smoky Baingan Bharta with hot Jawari Bhakri here.',
    ],
    openers: [
      'start with the smoky rustic taste of Baingan Bharta at Hotel Lazzat',
      'start with ordering authentic dhaba-style Baingan Bharta in Parsodi Umred',
    ],
    middleFlows: [
      'highlight the genuine roasted smokiness and balanced spices of their Baingan Bharta served piping hot with bhakri',
    ],
    seoKeywords: [
      'Patwadi and Baingan Bharta in Parsodi Umred',
      'Hotel Lazzat and Family Restaurant Parsodi',
      'family dining restaurant in Chichghare Layout Parsodi',
    ],
  },
  'Patwadi': {
    id: 'chip_patwadi',
    text: 'classic Vidarbha homestyle Patwadi cooked with authentic traditional spices',
    must: /patwadi|patodi/i,
    forbid: /chicken|mutton|kaleji|anda|tandoori|mughlai|biryani/i,
    strictRule: 'Focus strictly on pure-veg traditional Vidarbha Patwadi (may mention pairing with Jawari Bhakri or Kankicha Bhat rice). NEVER mention chicken, mutton, egg, or biryani.',
    personas: [
      'a vegetarian family diner from Umred thrilled to get authentic Vidarbha Patwadi on Bhiwapur Road, warm and appreciative tone',
    ],
    buyerLines: [
      'You ordered authentic Vidarbha Patwadi with Jawari Bhakri here.',
    ],
    openers: [
      'start with ordering traditional Vidarbha Patwadi at Hotel Lazzat',
      'start with how authentic and homestyle their Patwadi tasted',
    ],
    middleFlows: [
      'highlight the rich traditional Vidarbha rassa and soft Patwadi pieces that tasted just like home cooking',
    ],
    seoKeywords: [
      'Patwadi and Baingan Bharta in Parsodi Umred',
      'Hotel Lazzat and Family Restaurant Parsodi',
      'best family restaurant on Bhiwapur Road Parsodi',
    ],
  },
  'Khakas Paneer': {
    id: 'chip_khakas_paneer',
    text: 'signature Khakas Paneer prepared with fresh homemade paneer and pure Amul Butter',
    must: /khakas|paneer/i,
    forbid: /chicken|mutton|kaleji|anda|biryani|tandoori/i,
    strictRule: 'Focus strictly on Khakas Paneer (made with fresh homemade paneer and Amul Butter). NEVER mention chicken, mutton, egg, or non-veg dishes.',
    personas: [
      'a vegetarian diner in Umred who loved the rich taste and soft homemade paneer in Khakas Paneer, warm and genuine tone',
    ],
    buyerLines: [
      'You ordered their special Khakas Paneer with family here.',
    ],
    openers: [
      'start with trying signature Khakas Paneer at Hotel Lazzat in Parsodi',
      'start with how soft and flavourful the Khakas Paneer tasted',
    ],
    middleFlows: [
      'highlight the rich Amul Butter gravy and melt-in-mouth fresh homemade paneer in their Khakas Paneer',
    ],
    seoKeywords: [
      'Khakas Paneer and homemade paneer in Umred',
      'Amul butter and homemade paneer dishes in Umred',
      'Hotel Lazzat and Family Restaurant Parsodi',
    ],
  },
  'Dadh ka Anda': {
    id: 'chip_dadh_anda',
    text: 'rustic, flavourful Dadh ka Anda cooked with authentic dhaba spices',
    must: /dadh|anda|egg/i,
    forbid: /patwadi|baingan|baigan|khakas|biryani|tandoori|mughlai/i,
    strictRule: 'Focus strictly on Dadh ka Anda. Do NOT mention Patwadi, Baingan Bharta, Khakas Paneer, Biryani, Tandoori, or Mughlai.',
    personas: [
      'a foodie stopping on Bhiwapur Road Parsodi who tried the unique Dadh ka Anda and loved its rustic dhaba spice, lively and satisfied tone',
      'an egg lover from Umred who came specifically for Dadh ka Anda with Jawari Bhakri, genuine and clear tone',
    ],
    buyerLines: [
      'You ordered their special Dadh ka Anda with fresh bhakri.',
      'You tried Dadh ka Anda for the first time at Hotel Lazzat.',
    ],
    openers: [
      'start with trying their special Dadh ka Anda at Hotel Lazzat in Parsodi',
      'start with how unique and flavourful the rustic Dadh ka Anda tasted',
    ],
    middleFlows: [
      'mention the smoky, rustic dhaba flavour and rich masala of Dadh ka Anda that makes it a must-try dish in Umred',
    ],
    seoKeywords: [
      'Dadh ka Anda and rustic food in Umred',
      'Hotel Lazzat and Family Restaurant Parsodi',
      'late night dhaba on Bhiwapur Road Umred',
    ],
  },
  'Homemade Paneer': {
    id: 'chip_homemade_paneer',
    text: 'fresh, soft homemade (ghar ka bana hua) paneer prepared in-house instead of rubbery store-bought paneer',
    must: /homemade|ghar|paneer|fresh|soft/i,
    forbid: /chicken|mutton|kaleji|anda|biryani|tandoori/i,
    strictRule: 'Focus strictly on their fresh homemade (ghar ka bana hua) paneer quality (may mention Khakas Paneer). NEVER mention chicken, mutton, egg, or non-veg dishes.',
    personas: [
      'a vegetarian family diner who could immediately taste the difference of fresh ghar-ka-bana homemade paneer at Hotel Lazzat, impressed and warm tone',
    ],
    buyerLines: [
      'You loved how fresh and soft their homemade paneer tasted here.',
    ],
    openers: [
      'start with how noticeably soft and fresh the homemade paneer tastes at Hotel Lazzat',
      'start with appreciating that they serve genuine ghar-ka-bana paneer in Parsodi Umred',
    ],
    middleFlows: [
      'highlight how melt-in-mouth and pure their fresh house-made paneer feels compared to chewy store-bought paneer',
    ],
    seoKeywords: [
      'Khakas Paneer and homemade paneer in Umred',
      'Amul butter and homemade paneer dishes in Umred',
      'Hotel Lazzat and Family Restaurant Parsodi',
    ],
  },
  'Amul Butter': {
    id: 'chip_amul_butter',
    text: 'pure Amul Butter cooking that gives genuine richness and clean taste across the menu',
    must: /amul|butter|pure|rich|quality|genuine/i,
  },
};

const ALL_TOPICS = [
  'location', 'biryani', 'saoji_mutton_kaleji', 'tandoori_mughlai_chatpata',
  'bhakri_kankicha_bhat', 'patwadi_bharta', 'khakas_homemade_paneer',
  'dadh_ka_anda', 'amul_butter_quality', 'open_24_hours',
  'family_dhaba_vibe', 'service_value', 'repeat',
];

// Neutral supporting topics safe to pair with ANY dish chip (never introduces another dish category)
const SUPPORTING_TOPICS = [
  'location', 'open_24_hours', 'family_dhaba_vibe', 'service_value', 'repeat',
];

// Socio-Economic Class Matrix (Umred, Parsodi, Bhiwapur, Nagpur highway & family diners)
const PERSONAS = [
  { id: 'umred_family', cls: 'upper', text: 'a family from Umred dining out for dinner at Hotel Lazzat in Parsodi, warm and appreciative of both veg and non-veg Vidarbha dishes' },
  { id: 'nagpur_traveller', cls: 'upper', text: 'a highway traveller passing through Bhiwapur Road late at night who was relieved to find a 24-hour restaurant serving hot food, crisp and grateful tone' },
  { id: 'saoji_foodie', cls: 'middle', text: 'a Vidarbha foodie who loves spicy Gavrani Chicken Saoji, Mutton Sabji, Khima Kaleji and Mutton Biryani, enthusiastic and natural tone' },
  { id: 'local_parsodi', cls: 'mass', text: 'a local resident from Parsodi / Umred, speaks plain and natural, short sentences, a little loose grammar is fine' },
  { id: 'traditional_lover', cls: 'middle', text: 'someone who loves rustic Vidarbha dishes like Jawari Bhakri, Kankicha Bhat rice, Patwadi, Baingan Bharta and Dadh ka Anda, warm and nostalgic tone' },
  { id: 'friends_group', cls: 'middle', text: 'a group of friends sharing Chicken Tandoori, Chicken Chatpata, Mughlai and Biryani together, lively and casual tone' },
  { id: 'blunt', cls: 'mass', text: 'a straightforward no-nonsense diner, few words, says only what tasted good' },
  { id: 'regular_2010', cls: 'middle', text: 'a longtime regular who has known Hotel Lazzat in Parsodi for years and trusts their Amul Butter and homemade paneer quality' },
];

const WRITING_STYLES = [
  'neat spelling and proper grammar',
  'casual WhatsApp-style typing, relaxed',
  'all small letters, casual typing, no capital letters',
  'simple and direct everyday typing',
];

const HINGLISH_LEVELS = [
  'mostly Hindi words, only a few English words like biryani, Gavrani Saoji, Mutton Sabji, Khima Kaleji, Tandoori, Jawari Bhakri, Kankicha Bhat, Amul Butter, homemade paneer, 24 hours',
  'half Hindi, half English words',
  'Hindi grammar but many common English words mixed in',
];

const OPENERS = [
  'start with the dish you ordered (Mutton Biryani, Chicken Biryani, Gavrani Chicken Saoji, Mutton Sabji, Khima Kaleji, Chicken Tandoori, Patwadi, Baingan Bharta or Khakas Paneer)',
  'start with visiting Hotel Lazzat on Bhiwapur Road in Parsodi, Umred',
  'start with stopping by late at night since it stays open 24 hours',
  'start with the rich taste of genuine Amul Butter and fresh homemade paneer',
  'start with enjoying authentic Jawari Bhakri and Kankicha Bhat rice with family',
  'start in the middle of a thought, casually',
  'start with trying rustic specials like Dadh ka Anda, Patwadi or Baingan Bharta',
  'start with your plain verdict in your own words',
];

// Middle-Part Story Diversity
const MIDDLE_FLOWS = [
  'mention how aromatic and tender the Mutton Biryani and Chicken Biryani were alongside spicy Gavrani Chicken Saoji, Mutton Sabji and Khima Kaleji',
  'highlight the smoky Chicken Tandoori, creamy Mughlai and zesty Chicken Chatpata cooked with real Amul Butter',
  'describe how authentic the rustic Jawari Bhakri, Kankicha Bhat rice, Patwadi, Baingan Bharta and Dadh ka Anda tasted',
  'talk about how soft the fresh homemade (ghar ka bana hua) paneer felt in Khakas Paneer with genuine Amul Butter richness',
  'focus on the 24-hour open convenience on Bhiwapur Road, relaxed family dhaba seating and quick hot service',
];

const ENDINGS = [
  'end with a small heartfelt thanks to the Hotel Lazzat team',
  'end by saying you would recommend Hotel Lazzat to friends and travellers near Umred',
  'end by saying you will definitely stop here again on your next Bhiwapur Road trip',
  'end with a short plain remark about leaving full and satisfied',
  'end with one line about it being a dependable 24-hour family restaurant in Parsodi Umred',
  'just stop naturally after your last point, no wrap-up line',
];

const BUYER_LINES = [
  'You ordered Mutton Biryani, Gavrani Chicken Saoji and Jawari Bhakri.',
  'You shared Chicken Tandoori, Mughlai and Chicken Chatpata with friends.',
  'You had Mutton Sabji, Khima Kaleji and Kankicha Bhat (rice) with family.',
  'You ordered Patwadi, Baingan Bharta and Khakas Paneer made with homemade paneer and Amul Butter.',
  'You tried their special Dadh ka Anda and Chicken Biryani late at night.',
];

// 3 length-varied tone samples per language (short, medium, long feel ke liye)
const EXAMPLES = {
  ENGLISH: [
    'Loved the spicy Gavrani Chicken Saoji and hot Jawari Bhakri at Hotel Lazzat in Parsodi.',
    'Stopped on Bhiwapur Road in Parsodi Umred for Mutton Biryani, Khima Kaleji and Chicken Tandoori, the spices were spot on, Amul Butter richness stood out and everything arrived piping hot.',
    'Visited Hotel Lazzat and Family Restaurant in Chichghare Layout, Parsodi with my whole family after a late drive and was so glad it stays open 24 hours. We ordered Gavrani Chicken Saoji, Mutton Sabji with fresh Jawari Bhakri and Kankicha Bhat rice, while the vegetarian members loved Patwadi, smoky Baingan Bharta and Khakas Paneer made with soft homemade paneer and Amul Butter. Everything tasted authentic and fresh, the seating felt relaxed, and service was prompt.',
  ],
  HINGLISH: [
    'parsodi umred me gavrani chicken saoji aur jawari bhakri ka taste ekdum zabardast mila.',
    'bhiwapur road parsodi me friends ke saath Mutton Biryani, Chicken Tandoori aur Khima Kaleji khaya tha, Amul butter aur masalo ka swad bilkul authentic laga.',
    'raat ko late travel karte waqt Parsodi Umred me Hotel Lazzat par ruke the aur 24 hours khula hone ki wajah se bahut rahat mili. Humne Gavrani Chicken Saoji, Mutton Sabji, Jawari Bhakri aur Kankicha Bhat rice liya aur veg ke liye Patwadi, Baingan Bharta aur ghar ke bane hue paneer wala Khakas Paneer mangwaya. Amul butter ki khushboo aur asli Vidarbha taste sabko pasand aaya, family ke saath baithne ka mahol bhi badhiya tha.',
  ],
};

/* =====================================================================
   ENGINE  (Master Length Rotation + Single-Keyword Selection + Strict Alignment)
   ===================================================================== */
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const chance = (p) => Math.random() < p;
const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);
const countWords = (t) => t.trim().split(/\s+/).filter(Boolean).length;

function pickWeighted(items) {
  const total = items.reduce((s, i) => s + i.w, 0);
  let r = Math.random() * total;
  for (const i of items) {
    if ((r -= i.w) <= 0) return i;
  }
  return items[0];
}

function pickModel(recentModels) {
  const flat = [];
  for (const sr of MODEL_SERIES) {
    const total = sr.variants.reduce((a, v) => a + v[1], 0);
    for (const [name, vw] of sr.variants) {
      if (recentModels.includes(name)) continue;
      flat.push({ name, series: sr.n, w: sr.w * (vw / total) });
    }
  }
  return pickWeighted(flat.length ? flat : [{ name: MODEL_SERIES[0].variants[0][0], series: MODEL_SERIES[0].n, w: 1 }]);
}

/* ---- Master Dynamic Length System (1 to 8 Lines · Forced Tier Rotation) ---- */
const LENGTHS = [
  {
    w: 11,
    lines: 1,
    bucket: 'short',
    min: 9,
    max: 15,
    rule: 'STRICTLY ONE short line (1 crisp sentence, 10 to 15 words total). Be super brief and direct.',
  },
  {
    w: 20,
    lines: 2,
    bucket: 'short',
    min: 16,
    max: 24,
    rule: 'STRICTLY TWO short lines (1 to 2 crisp sentences, 17 to 23 words total). Keep it short and punchy.',
  },
  {
    w: 15,
    lines: 3,
    bucket: 'medium',
    min: 26,
    max: 35,
    rule: 'THREE lines (2 natural sentences, 27 to 34 words total).',
  },
  {
    w: 16,
    lines: 4,
    bucket: 'medium',
    min: 37,
    max: 47,
    rule: 'FOUR lines (3 sentences, 38 to 46 words total).',
  },
  {
    w: 11,
    lines: 5,
    bucket: 'medium',
    min: 49,
    max: 60,
    rule: 'FIVE lines (3 to 4 sentences, 50 to 59 words total).',
  },
  {
    w: 12,
    lines: 6,
    bucket: 'long',
    min: 62,
    max: 74,
    rule: 'SIX detailed lines (4 sentences, 63 to 73 words total). Share concrete details about the dishes ordered, spice balance, portion size and seating.',
  },
  {
    w: 9,
    lines: 7,
    bucket: 'long',
    min: 75,
    max: 88,
    rule: 'SEVEN detailed lines (4 to 5 sentences, 76 to 87 words total). Tell the full dining experience from visiting Bhiwapur Road Parsodi to the dishes, taste, service and value.',
  },
  {
    w: 6,
    lines: 8,
    bucket: 'long',
    min: 89,
    max: 105,
    rule: 'EIGHT rich lines (5 to 6 sentences, 90 to 103 words total). Write a thorough heartfelt dining story covering the visit, exact menu dishes tried, taste & freshness, portions, service and overall family dhaba vibe.',
  },
];

const SERVER_LENGTHS = [];

function chooseLength(recent, minLines = 1) {
  const history = recent.length ? recent : SERVER_LENGTHS;
  const lastEntries = history.filter((r) => r && r.lines).slice(-3);
  const lastLines = lastEntries.map((r) => r.lines);
  const lastBucket = lastEntries.length
    ? lastEntries[lastEntries.length - 1].bucket ||
      (lastEntries[lastEntries.length - 1].lines <= 2
        ? 'short'
        : lastEntries[lastEntries.length - 1].lines <= 5
          ? 'medium'
          : 'long')
    : null;
  const recentBuckets = lastEntries.slice(-2).map(
    (r) => r.bucket || (r.lines <= 2 ? 'short' : r.lines <= 5 ? 'medium' : 'long')
  );

  let pool = LENGTHS.filter((x) => x.lines >= minLines);

  if (lastBucket) {
    const diffBucket = pool.filter((x) => x.bucket !== lastBucket);
    if (diffBucket.length) pool = diffBucket;
  }

  if (recentBuckets.length === 2 && recentBuckets[0] !== recentBuckets[1]) {
    const thirdBucket = pool.filter((x) => !recentBuckets.includes(x.bucket));
    if (thirdBucket.length && chance(0.82)) {
      pool = thirdBucket;
    }
  }

  const freshLines = pool.filter((x) => !lastLines.includes(x.lines));
  if (freshLines.length) pool = freshLines;

  return pickWeighted(pool);
}

function choosePersona(recent) {
  const lastVoices = recent.map((r) => r.voice).filter(Boolean).slice(-12);
  const lastClass = recent.map((r) => r.cls).filter(Boolean).slice(-2);

  let pool = PERSONAS.filter((v) => !lastVoices.includes(v.id));
  if (lastClass.length === 2 && lastClass[0] === lastClass[1]) {
    const diffClass = pool.filter((v) => v.cls !== lastClass[1]);
    if (diffClass.length) pool = diffClass;
  }
  return pick(pool.length ? pool : PERSONAS);
}

function chooseTopic(recent) {
  const last = recent.map((r) => r.topic).filter(Boolean).slice(-12);
  const pool = ALL_TOPICS.filter((t) => !last.includes(t));
  return TOPICS[pick(pool.length ? pool : ALL_TOPICS)];
}

// Single-keyword selection only: sirf chuna hua 1 keyword hi process hoga
function chosenChips(body) {
  const labels = Array.isArray(body.selectedChips) ? body.selectedChips : [];
  const valid = labels.filter((l) => typeof l === 'string' && CHIPS[l]).slice(0, 1);
  return valid.map((l) => ({ label: l, ...CHIPS[l] }));
}

function chooseFrom(list, key, recent, n = 8) {
  const last = recent.map((r) => r[key]).filter((v) => v !== undefined && v !== null).slice(-n);
  const pool = list.filter((x) => !last.includes(x));
  return pick(pool.length ? pool : list);
}

const SERVER_KWS = [];

function chooseKeyword(recent, allowedList = SEO_KEYWORDS) {
  let used = recent.map((r) => r.seo).filter(Boolean).slice(-15);
  if (!used.length) used = SERVER_KWS.slice(-15);
  const pool = allowedList.filter((k) => !used.includes(k));
  return pick(pool.length ? pool : allowedList);
}

const BANNED_OPENINGS = [
  'Great', 'Best', 'Amazing', 'Excellent', 'Highly recommend', 'Bhai', 'Superb', 'Awesome', 'The staff here',
  'Outstanding', 'Fantastic', 'Wonderful', 'Perfect', 'Must visit', 'Trust me',
];

const AI_PHRASES = /seamless|hassle[- ]free|top[- ]notch|look no further|go-to|game[- ]changer|one[- ]stop|unparalleled|exceptional|impeccable|commendable|must[- ]visit|highly recommended|hands down|truly|delighted|kudos|—|–/i;

const DANGLING = new Set([
  'to', 'aur', 'ki', 'ke', 'ka', 'se', 'me', 'mein', 'par', 'pe', 'ko', 'toh',
  'and', 'but', 'the', 'a', 'an', 'of', 'in', 'on', 'for', 'with', 'at', 'that',
  'so', 'if', 'or', 'because', 'jo', 'jab', 'agar', 'lekin', 'ya', 'jaise', 'kyunki',
]);

const HINDI_WORDS = new Set([
  'hai', 'hain', 'nahi', 'nahin', 'bahut', 'bohot', 'bhot', 'mera', 'meri', 'mere', 'mujhe', 'hume',
  'aur', 'ki', 'ke', 'ka', 'ko', 'se', 'par', 'pe', 'tha', 'thi', 'kiya', 'mila', 'mil', 'gaya', 'gayi',
  'liya', 'wala', 'wale', 'jo', 'kaafi', 'accha', 'acha', 'achha', 'sach', 'yahan', 'yaha', 'kar', 'karke', 'raha',
  'rahe', 'rahi', 'laga', 'lagi', 'bilkul', 'ekdum', 'sab', 'kuch', 'koi', 'phir', 'fir', 'bhi', 'toh', 'lekin',
  'isliye', 'abhi', 'dekh', 'dekha', 'diya', 'dikhaya', 'samjhaya', 'sahi', 'khana', 'khaana', 'garam', 'aap', 'aapne',
  'paise', 'kam', 'jyada', 'zyada', 'badhiya', 'mast', 'yaar', 'mein', 'yeh', 'ye', 'woh', 'wo', 'ne', 'hu', 'hun', 'tak', 'wahan', 'sabse',
]);

const KW_STOP_WORDS = new Set([
  'hotel', 'lazzat', 'family', 'restaurant', 'parsodi', 'umred', 'bhiwapur', 'road',
  'chichghare', 'layout', 'maharashtra', 'biryani', 'saoji', 'dhaba', 'best', 'near', 'in', 'and', 'for',
]);

/* ------------------ Memory & 50-Review Anti-Repetition ------------------ */
const HISTORY = [];
const HITS = new Map();

const openingOf = (text) => text.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(Boolean).slice(0, 3).join(' ');
const wordSet = (t) =>
  new Set(
    t
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2 && !KW_STOP_WORDS.has(w))
  );

function tooSimilar(text, recentOpenings) {
  const open = openingOf(text);
  if (recentOpenings.includes(open)) return true;
  const ws = wordSet(text);
  for (const h of HISTORY) {
    if (h.open === open) return true;
    if (ws.size < 7 || h.ws.size < 7) continue;
    let inter = 0;
    for (const w of ws) if (h.ws.has(w)) inter++;
    const union = ws.size + h.ws.size - inter || 1;
    if (inter / union > 0.36) return true;
  }
  return false;
}

function remember(text) {
  HISTORY.push({ open: openingOf(text), ws: wordSet(text) });
  while (HISTORY.length > HISTORY_SIZE) HISTORY.shift();
}

function rateLimited(request) {
  const ip = (request.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim();
  const now = Date.now();
  const arr = (HITS.get(ip) || []).filter((t) => now - t < 5 * 60 * 1000);
  arr.push(now);
  HITS.set(ip, arr);
  if (HITS.size > 2000) {
    for (const [k, v] of HITS) if (!v.some((t) => now - t < 5 * 60 * 1000)) HITS.delete(k);
  }
  return arr.length > 35;
}

/* ------------------ Auto-Repair & Cleaning Pipeline ------------------ */
function scrubRobotic(text) {
  const startedUpper = /^[A-Z]/.test(text);
  let t = text
    .replace(/\s*[—–]\s*/g, ', ')
    .replace(/\btruly\s+/gi, '')
    .replace(/\bseamless(ly)?\b/gi, (m, ly) => (ly ? 'smoothly' : 'smooth'))
    .replace(/\bhassle[- ]free\b/gi, 'easy')
    .replace(/\btop[- ]notch\b/gi, 'very good')
    .replace(/\bexceptional(ly)?\b/gi, (m, ly) => (ly ? 'very' : 'very good'))
    .replace(/\bimpeccabl(e|y)\b/gi, (m, e) => (e === 'y' ? 'very well' : 'very good'))
    .replace(/\bcommendable\b/gi, 'good')
    .replace(/\bunparalleled\b/gi, 'very good')
    .replace(/\bgo-to\b/gi, 'favourite')
    .replace(/\bgame[- ]changer\b/gi, 'big plus')
    .replace(/\bone[- ]stop\b/gi, 'complete')
    .replace(/\bmust[- ]visit\b/gi, 'worth visiting')
    .replace(/\bhighly recommended\b/gi, 'recommended')
    .replace(/\bhands down,?\s*/gi, '')
    .replace(/\bdelighted\b/gi, 'happy')
    .replace(/\bkudos( to)?\b/gi, (m, to) => (to ? 'thanks to' : 'thanks'));
  t = t.replace(/\s{2,}/g, ' ').replace(/\s+([.,])/g, '$1').trim();
  if (startedUpper && /^[a-z]/.test(t)) t = t[0].toUpperCase() + t.slice(1);
  return t;
}

function cleanReview(text, useFullStop) {
  let t = text
    .replace(/[*#]/g, '')
    .replace(/^["'`\s]+|["'`\s]+$/g, '')
    .replace(/\s*\n+\s*/g, ' ')
    .replace(/[—–]/g, ', ');

  if (useFullStop) {
    t = t
      .replace(/!+/g, '.')
      .replace(/\.{2,}|…/g, '.')
      .replace(/\s+([.,])/g, '$1')
      .replace(/\.(?=[A-Za-z])/g, '. ')
      .replace(/\.\s*\./g, '.')
      .replace(/,\s*\./g, '.');
  } else {
    t = t
      .replace(/!+/g, ',')
      .replace(/\.{2,}|…/g, ' ')
      .replace(/\.\s+/g, ', ')
      .replace(/\.+$/g, '');
  }

  return t
    .replace(/,\s*,/g, ',')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function fixCutOff(text) {
  let parts = text.trim().replace(/[,\-\s]+$/g, '').split(/\s+/);
  while (parts.length > 5) {
    const last = parts[parts.length - 1].toLowerCase().replace(/[^a-z]/g, '');
    if (!DANGLING.has(last)) break;
    parts.pop();
    parts = parts.join(' ').replace(/[,\-\s]+$/g, '').split(/\s+/);
  }
  return parts.join(' ');
}

function trimToLimit(text, maxWords, stillOk) {
  const m = text.match(/^([\s\S]*?)([\s\uFE0F\u200D\p{Extended_Pictographic}]*)$/u);
  const core = m ? m[1].trim() : text;
  const tail = m ? m[2].trim() : '';
  const sentences = core.split(/(?<=[.,])\s+/).filter(Boolean);

  while (countWords(sentences.join(' ')) > maxWords && sentences.length > 2) {
    let removed = false;
    for (let i = sentences.length - 1; i >= 1; i--) {
      const test = sentences.filter((_, j) => j !== i).join(' ');
      if (!stillOk(test)) continue;
      sentences.splice(i, 1);
      removed = true;
      break;
    }
    if (!removed) break;
  }
  const out = sentences.join(' ');
  return tail ? `${out} ${tail}` : out;
}

function finalizeReview(text, useFullStop) {
  const m = text.match(/^([\s\S]*?)([\s\p{Extended_Pictographic}\uFE0F\u200D]*)$/u);
  let core = (m ? m[1] : text).replace(/[,;:\-\s]+$/g, '').trim();
  const tail = (m ? m[2] : '').replace(/\s+/g, '');

  if (useFullStop) {
    if (!/\.$/.test(core)) core += '.';
  } else {
    core = core.replace(/\.+$/g, '').trim();
  }
  return tail ? `${core} ${tail}` : core;
}

function looksCutOff(text) {
  const last = text.split(/\s+/).pop().toLowerCase().replace(/[^a-z]/g, '');
  return DANGLING.has(last) || /[,\-]$/.test(text.trim());
}

function hindiCount(text) {
  return text.toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter((w) => HINDI_WORDS.has(w)).length;
}

function languageOk(text, language, words) {
  const h = hindiCount(text);
  if (language === 'HINGLISH') return h >= Math.max(2, Math.floor(words * 0.18));
  return h <= 2;
}

function startsBanned(text) {
  const t = text.trim().toLowerCase();
  return BANNED_OPENINGS.some((b) => t.startsWith(b.toLowerCase()));
}

/* ------------------ Compressed Prompt Builder (Menu-Locked + Length-Aware) ------------------ */
function buildPrompt(body, recent) {
  const language = body.language === 'HINGLISH' ? 'HINGLISH' : 'ENGLISH';
  const businessName = String(body.businessName || 'Hotel Lazzat & Family Restaurant').slice(0, 120);
  const category = String(body.category || 'FAMILY RESTAURANT, BIRYANI & SAOJI DHABA IN PARSODI, UMRED').slice(0, 200);
  const description = String(
    body.description ||
      'Casual, family-friendly restaurant and dhaba established around 2010 on Bhiwapur Rd, Chichghare Layout, Parsodi, Umred, Maharashtra (open 24 hours), known for Mutton Biryani, Chicken Biryani, Gavrani Chicken Saoji, Mutton Sabji, Khima Kaleji, Chicken Chatpata, Mughlai, Chicken Tandoori, Jawari Bhakri, Kankicha Bhat (rice), Baingan Bharta, Patwadi, Dadh ka Anda, Khakas Paneer made with fresh homemade paneer and pure Amul Butter.'
  ).slice(0, 600);
  const city = String(body.city || 'Parsodi, Umred, Maharashtra').slice(0, 120);

  const recentModels = recent.map((r) => r.model).filter(Boolean).slice(-6);
  const chips = chosenChips(body);
  const activeChip = chips[0] || null;
  const isDishChip = Boolean(activeChip && activeChip.strictRule);

  const length = chooseLength(recent, 1);
  const isShort = length.bucket === 'short';
  const isLong = length.bucket === 'long';

  const picked = !isDishChip && !isShort && chance(0.58) ? pickModel(recentModels) : null;
  const model = picked ? picked.name : null;

  const persona = isDishChip
    ? { id: `chip_${activeChip.id}`, cls: 'upper', text: pick(activeChip.personas) }
    : choosePersona(recent);

  const primaryTopic = activeChip
    ? { id: activeChip.id, text: activeChip.text, must: activeChip.must, forbid: activeChip.forbid || null }
    : chooseTopic(recent);
  const extraChips = [];

  let bonusTopic = null;
  let secondBonusTopic = null;
  if (length.lines >= 4 && (isLong || chance(0.65))) {
    const bonusPool = isDishChip ? SUPPORTING_TOPICS : ALL_TOPICS;
    const recentTopics = recent.map((r) => r.topic).filter(Boolean).slice(-12);
    const freshPool = bonusPool.filter((t) => t !== primaryTopic.id && !recentTopics.includes(t));
    const candidateKey = pick(freshPool.length ? freshPool : bonusPool.filter((t) => t !== primaryTopic.id));
    if (candidateKey && TOPICS[candidateKey]) bonusTopic = TOPICS[candidateKey];

    if (isLong) {
      const secondPool = SUPPORTING_TOPICS.filter(
        (t) => t !== primaryTopic.id && (!bonusTopic || t !== bonusTopic.id)
      );
      const secondKey = pick(secondPool);
      if (secondKey && TOPICS[secondKey]) secondBonusTopic = TOPICS[secondKey];
    }
  }

  const opener = isDishChip
    ? pick(activeChip.openers)
    : chooseFrom(OPENERS, 'opener', recent, 9);
  const middleFlow = isDishChip
    ? pick(activeChip.middleFlows)
    : chooseFrom(MIDDLE_FLOWS, 'mid', recent, 5);
  const ending = chooseFrom(ENDINGS, 'ending', recent, 5);

  const hasSpellingSlip = chance(0.10);
  const style = hasSpellingSlip
    ? 'casual WhatsApp typing with 1 or 2 natural human spelling slips (like real diners typing fast on phone)'
    : pick(WRITING_STYLES);
  const useFullStop = chance(0.80);
  const hinglishLevel = pick(HINGLISH_LEVELS);
  const buyerLine = isShort
    ? ''
    : isDishChip
      ? pick(activeChip.buyerLines) + ' '
      : length.lines >= 3 && chance(0.5)
        ? pick(BUYER_LINES) + ' '
        : '';

  const mentionName = length.lines >= 3 && chance(0.45);
  const mentionStaff = false;
  const useEmoji = chance(0.08);

  const includeSeo = length.lines >= 2;
  const seo = chooseKeyword(recent, isDishChip ? activeChip.seoKeywords : SEO_KEYWORDS);
  const kwPlacement = pick(KEYWORD_PLACEMENTS);

  const languageBlock =
    language === 'HINGLISH'
      ? `LANGUAGE: HINGLISH = Hindi sentences typed in Roman/English letters like a Vidarbha / Maharashtra diner on WhatsApp. Level: ${hinglishLevel}. Hindi grammar (hai, tha, kiya, mila, nahi, bahut, aur, ke liye). Dish/menu/SEO words can stay in English. Never write a full English sentence. No Devanagari.`
      : `LANGUAGE: Simple natural Indian English. Do not use Hindi words.`;

  const examples = shuffle(EXAMPLES[language]).map((e) => `- ${e}`).join('\n');

  const punctuationRule = useFullStop
    ? `- FULL STOPS: End every sentence with a full stop (.) and end the review with a full stop (.). No exclamation marks or dashes.`
    : `- NO FULL STOPS: Do NOT use a full stop (.) anywhere. Use commas, "aur"/"and", or natural flow.`;

  const prompt = `${languageBlock}

You are ${persona.text}. ${buyerLine}You dined at this ${SHOP_WORD} for ${isDishChip ? activeChip.text : PRODUCT_WORD} and are writing a Google Maps review.
Business: ${businessName} (${city}) | ${category}
About: ${description}

Tone samples (feel only, never copy words/structure):
${examples}

THIS REVIEW:
- TARGET LENGTH (CRITICAL — DO NOT IGNORE): ${length.rule} You MUST stay strictly within ${length.min} to ${length.max} words.
- Main topic: ${primaryTopic.text}.
${isDishChip ? `- STRICT MENU BOUNDARY: ${activeChip.strictRule}` : ''}
${bonusTopic ? `- Also weave in a natural mention of ${bonusTopic.text}.` : '- Keep it focused strictly on the main topic.'}
${secondBonusTopic ? `- Since this is a longer review, also naturally touch on ${secondBonusTopic.text}.` : ''}
- Style: ${style}.
- Opening: ${opener}.
${length.lines >= 4 ? `- Middle flow: ${middleFlow}.` : ''}
${length.lines >= 3 ? `- Ending: ${ending}.` : '- Stop immediately after the short point — no extra wrap-up sentence.'}
${includeSeo ? `- SEO KEYWORD (MANDATORY): Naturally include the phrase "${seo}" ${kwPlacement}.` : '- Keep it ultra-brief; no need to force a long keyword phrase.'}
${mentionName ? `- Mention "Hotel Lazzat" once naturally.` : '- Do not repeat the full restaurant name.'}
${model ? `- You may mention ${model}.` : ''}
${mentionStaff ? `- Mention "${OWNER_NAME}" once naturally.` : '- Do not name any person.'}
${useEmoji ? '- One emoji at the very end is allowed.' : '- No emojis.'}

RULES:
- ONE single paragraph. No line breaks, bullets, or title.
${punctuationRule}
- Never start with: ${BANNED_OPENINGS.join(', ')}.
- Sound like a real human diner praising from the heart, not an ad. No hashtags, slogans, keyword stuffing, or heavy marketing words.
- MENU ACCURACY: Only mention dishes and ingredients from Hotel Lazzat's verified menu (Mutton Biryani, Chicken Biryani, Gavrani Chicken Saoji, Mutton Sabji, Khima Kaleji, Chicken Chatpata, Mughlai, Chicken Tandoori, Jawari chi Bhakri / Jawari Bhakar, Kankicha Bhat [which is a traditional rice dish], Baingan Bharta, Khakas Paneer made with fresh homemade paneer, Dadh ka Anda, Patwadi, and pure Amul Butter). NEVER invent Kafsa, Bahubali, Manchurian, Crispy Veg, Mushroom, Sev Bhaji, Banvai, pizzas, burgers, pasta, or sushi.
- No fake facts: no other restaurant names, no exact rupee menu prices or bill totals, no fake discount percentages.
- Complete thought only. Output ONLY the review text.`;

  return { prompt, length, persona, topic: primaryTopic, extraChips, opener, middleFlow, ending, seo, model, language, useFullStop };
}

async function callGemini(apiKey, payload, signal) {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal,
    }
  );
  const data = await res.json();
  return { res, data };
}

/* ------------------ Single-Shot Attempt + Auto-Repair ------------------ */
async function attempt(apiKey, body, recent, signal, strict = true) {
  const built = buildPrompt(body, recent);
  const { prompt, length, persona, topic, extraChips, opener, middleFlow, ending, seo, model, language, useFullStop } = built;

  const payload = {
    contents: [{ role: 'user', parts: [{ text: `Write the review for ${body.businessName || 'Hotel Lazzat & Family Restaurant'} now.` }] }],
    systemInstruction: { parts: [{ text: prompt }] },
    generationConfig: {
      temperature: 1.0,
      topP: 0.95,
      maxOutputTokens: MAX_OUTPUT_TOKENS,
    },
  };

  try {
    const { res, data } = await callGemini(apiKey, payload, signal);
    if (!res.ok) return { ok: false, error: data?.error?.message || 'Gemini API request failed.' };

    const candidate = data.candidates?.[0];
    const parts = candidate?.content?.parts || [];
    const raw = parts.filter((p) => !p.thought).map((p) => p.text || '').join('');
    const usage = data.usageMetadata;

    if (!raw.trim()) return { ok: false, error: 'Empty response from Gemini.' };
    if (candidate?.finishReason === 'MAX_TOKENS') return { ok: false, error: 'Response was cut off.' };

    let review = scrubRobotic(raw);
    review = fixCutOff(cleanReview(review, useFullStop));
    if (looksCutOff(review)) return { ok: false, error: 'Review ended mid-sentence.' };

    const stillOk = (t) => topic.must.test(t) && extraChips.every((c) => c.must.test(t));

    let words = countWords(review);
    if (words > length.max + 4) {
      review = trimToLimit(review, length.max + 2, stillOk);
      words = countWords(review);
    }

    review = finalizeReview(review, useFullStop);
    words = countWords(review);

    const maxPad = length.bucket === 'short' ? (strict ? 3 : 6) : (strict ? 7 : 14);
    const minFactor = length.bucket === 'long' ? (strict ? 0.82 : 0.72) : (strict ? 0.78 : 0.68);
    const maxAllowed = length.max + maxPad;
    const minAllowed = Math.max(7, Math.floor(length.min * minFactor));

    if (words > maxAllowed) return { ok: false, error: 'Review too long for target length.' };
    if (words < minAllowed) return { ok: false, error: 'Review too short for target length.' };
    if (/[\u0900-\u097F]/.test(review)) return { ok: false, error: 'Devanagari used.' };
    if (AI_PHRASES.test(review)) return { ok: false, error: 'Robotic phrase used.' };
    if (startsBanned(review)) return { ok: false, error: 'Banned opening used.' };
    if (!languageOk(review, language, words)) return { ok: false, error: 'Wrong language style.' };
    if (!topic.must.test(review)) return { ok: false, error: 'Review missed the selected topic.' };
    if (topic.forbid && topic.forbid.test(review)) return { ok: false, error: 'Review mentioned an unrelated dish.' };
    if (/\b(kafsa|bahubali|manchurian|crispy veg|lollipop|mushroom|kaju curry|sev bhaji|banvai|pizza|burger|pasta|sushi)\b/i.test(review)) {
      return { ok: false, error: 'Review mentioned a removed/non-menu item.' };
    }
    if (extraChips.some((c) => !c.must.test(review))) return { ok: false, error: 'Review missed a selected keyword.' };

    const recentOpenings = recent.map((r) => r.open).filter(Boolean);
    if (tooSimilar(review, recentOpenings)) return { ok: false, error: 'Too similar to an earlier review.' };

    return {
      ok: true,
      review,
      usage,
      meta: {
        lines: length.lines,
        bucket: length.bucket,
        voice: persona.id,
        cls: persona.cls,
        topic: topic.id,
        opener,
        mid: middleFlow,
        ending,
        seo,
        model: model || null,
        open: openingOf(review),
      },
    };
  } catch (e) {
    return {
      ok: false,
      error: e?.name === 'AbortError' ? 'Request timed out.' : e?.message || 'Request failed.',
    };
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'API Key not configured.' }, { status: 500 });
    }
    if (rateLimited(request)) {
      return NextResponse.json({ error: 'Too many requests. Please wait a minute.' }, { status: 429 });
    }

    const recent = (Array.isArray(body.recentLengths) ? body.recentLengths : [])
      .filter((r) => r && typeof r === 'object')
      .slice(-RECENT_WINDOW);

    let lastError = 'Failed to generate review draft.';

    for (let round = 0; round < MAX_ROUNDS; round++) {
      const strict = round === 0;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), CALL_TIMEOUT_MS);

      const result = await attempt(apiKey, body, recent, controller.signal, strict);
      clearTimeout(timer);

      if (result.ok) {
        remember(result.review);
        SERVER_KWS.push(result.meta.seo);
        while (SERVER_KWS.length > SEO_KEYWORDS.length) SERVER_KWS.shift();
        SERVER_LENGTHS.push({ lines: result.meta.lines, bucket: result.meta.bucket });
        while (SERVER_LENGTHS.length > RECENT_WINDOW) SERVER_LENGTHS.shift();

        if (result.usage) {
          console.log(
            `[API Cost] ${MODEL} | In: ${result.usage.promptTokenCount} | Out: ${result.usage.candidatesTokenCount} | Total: ${result.usage.totalTokenCount}`
          );
        }
        return NextResponse.json({ review: result.review, meta: result.meta });
      }
      lastError = result.error;
    }

    throw new Error(lastError);
  } catch (error) {
    console.error('API Review Generation Error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate review draft.' },
      { status: 500 }
    );
  }
}
