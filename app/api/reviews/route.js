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
   100% Menu-Matched Categories from Official Menu Card:
   1. Biryani & Kafsa:
      - Mutton Lazzat Special Biryani, Kafsa Biryani (Full/Half),
        Mutton Biryani, Chicken Biryani, Egg Biryani, Veg Biryani, Veg Pulav
   2. Chicken (Gavrani & Boiler) & Handi:
      - Chicken Saoji (Gavrani), Chicken Curry (Gavrani), Chicken Fry (Gavrani),
        Chicken Handi (Gavrani), Butter Chicken Handi, Butter Chicken,
        Chicken RaRa (with Khima), Chicken Kolhapuri, Chicken Dhaba,
        Chicken Afghani, Chicken Muglai, Chicken Hyderabadi, Chicken Maharaja,
        Dum Ka Chicken, Lazzat Chicken Special, Lachha Chicken, Lababdar Chicken, L. Dry Tadka
   3. Mutton Specials & Handi:
      - Mutton Saoji, Mutton Curry, Mutton Fry, Mutton Handi (Full/Half),
        Mutton RaRa (with Khima), Mutton Kolhapuri, Mutton Dhaba, Mutton Afghani,
        Mutton Muglai, Mutton Hyderabadi, Mutton Maharaja, Rani Mutton,
        Methi Mutton Masala, Dum Ka Mutton, Khima Kaleji, Lazzat Special,
        Mix Mutton, Mutton Dry Tadka, Mutton Bahubali, Lachha Mutton
   4. Tandoor & Chinese Starters:
      - Tandoor: Tandoori Chicken, Chicken Kabab (Boti), Chicken Tikka,
        Chicken Malai Tikka, Chicken Lollipop, Chicken Garlic Tikka,
        Chicken Pahadi Tikka, Paneer Tikka, Harabhara Kabab
      - Chinese: Veg Manchurian, Crispy Veg, Chilli Paneer, Paneer Pakoda,
        Chicken Manchurian, Chilli Chicken Boneless, Chicken 65, Chicken 69,
        Chicken Chatpata, Chicken Albuca
   5. Paneer, Mushroom, Veg & Dal:
      - Paneer: Lazzat Paneer, Lazzat Kolhapuri Paneer, Paneer Angara,
        Paneer Butter Masala, Paneer Tikka Masala, Paneer Kolhapuri,
        Kadhai Paneer, Shahi Paneer, Paneer Maharaja, Paneer Afghani,
        Lachha Paneer, Paneer Kofta, Palak Paneer, Paneer Bhurji
      - Mushroom: Mushroom Masala, Mushroom Butter Masala, Mushroom Kolhapuri,
        Kadhai Mushroom, Shahi Mushroom, Mushroom Tikka Masala, Mushroom Afghani
      - Veg & Dal: Veg Handi, Kaju Curry, Sev Bhaji, Veg Khima, Veg Jaipuri,
        Malai Kofta, Veg Makkhanwala, Alu Dum Kashmiri, Navaratna Korma,
        Garden Veg, Dal Fry, Dal Tadka, Dal Butter, Jira Dal
   6. Banvai (1Kg Custom / Bulk Cooking):
      - Mutton Biryani Banvai (1Kg), Chicken Biryani Banvai (1Kg),
        Mutton Sabji Banvai, Chicken Sabji Banvai, Fish Banvai
   7. Egg, Roti, Rice & Papad:
      - Egg Curry, Egg Bhurji Curry, Egg Masala, Egg Pakoda, Egg Omelette
      - Tawa Roti, Tandoori Roti, Tandoori Butter Roti, Plain/Garlic/Butter Naan,
        Lachha Paratha, Jeera Rice, Jeera Lasun Rice, Masala Rice, Veg/Chicken Fried Rice, Masala Papad
   ===================================================================== */
const OWNER_NAME = process.env.OWNER_NAME || 'Hotel Lazzat team';
const SHOP_WORD = 'family restaurant and dhaba';
const PRODUCT_WORD = 'Biryani, Kafsa Biryani, Saoji & Gavrani dishes, Mutton/Chicken Handi, Tandoor & Chinese starters, Paneer/Veg curries or Banvai orders';

// Exact Menu Dish groups (MODEL_SERIES):
const MODEL_SERIES = [
  { n: 'biryani|kafsa|mutton biryani|chicken biryani|lazzat special biryani',          w: 10, variants: [['Mutton Lazzat Special Biryani', 5], ['Kafsa Biryani', 5], ['Chicken Biryani', 4]] },
  { n: 'saoji|gavrani|chicken saoji|mutton saoji|gavrani chicken',                     w: 10, variants: [['Chicken Saoji (Gavrani)', 5], ['Mutton Saoji', 5], ['Chicken Fry (Gavrani)', 3]] },
  { n: 'handi|bahubali|rara|khima kaleji|lazzat chicken|butter chicken handi',         w: 9,  variants: [['Mutton Handi', 4], ['Chicken Handi (Gavrani)', 4], ['Mutton Bahubali', 3], ['Lazzat Chicken Special', 3]] },
  { n: 'tandoori|tikka|kabab|lollipop|manchurian|chilli chicken|chicken 65|crispy',    w: 9,  variants: [['Tandoori Chicken & Pahadi Tikka', 4], ['Chicken Malai Tikka & Lollipop', 4], ['Chilli Chicken & Chicken 65', 3]] },
  { n: 'paneer|mushroom|veg handi|kaju curry|sev bhaji|dal tadka|lazzat paneer',       w: 8,  variants: [['Lazzat Paneer & Garlic Naan', 4], ['Paneer Angara & Dal Tadka', 3], ['Kadhai Mushroom & Veg Handi', 3]] },
  { n: 'banvai|bulk|1kg|fish banvai|biryani banvai|sabji banvai',                      w: 7,  variants: [['Mutton Biryani Banvai', 4], ['Chicken Biryani Banvai', 3], ['Mutton & Fish Sabji Banvai', 2]] },
];

// Dedicated Local SEO Keywords covering Parsodi, Umred, Bhiwapur Rd & Nagpur belt
const SEO_KEYWORDS = [
  'best biryani in Umred',
  'Hotel Lazzat and Family Restaurant Parsodi',
  'best Saoji restaurant in Umred Maharashtra',
  'Kafsa Biryani in Parsodi Umred',
  'Gavrani Chicken Saoji in Umred',
  'best family restaurant on Bhiwapur Road Parsodi',
  'Mutton Handi and Saoji in Umred',
  '24 hour open restaurant in Parsodi Umred',
  'best non veg dhaba in Umred Maharashtra',
  'Mutton Lazzat Special Biryani in Umred',
  'tandoori starters and Chinese food in Parsodi',
  'best paneer and veg family restaurant in Umred',
  'biryani banvai service in Parsodi Umred',
  'late night dhaba on Bhiwapur Road Umred',
  'authentic Saoji mutton curry in Umred 441203',
  'family dining restaurant in Chichghare Layout Parsodi',
  'best dhaba near Umred Nagpur road',
  'top biryani and Saoji spot in Parsodi Umred',
];

const KEYWORD_PLACEMENTS = [
  'in the first half of the review (never as the very first words)',
  'somewhere naturally in the middle of the review',
  'near the end of the review',
  'wherever it blends most naturally into a sentence',
];

// Topics: id, prompt text, aur check regex — 100% matched to the official menu
const TOPICS = {
  location: {
    id: 'location',
    text: 'the convenient highway-side location: easy to spot on Bhiwapur Road in Chichghare Layout, Parsodi, Umred (Maharashtra), great for local families and travellers',
    must: /parsodi|umred|bhiwapur|chichghare|maharashtra|nagpur|441203|location|road|dhaba|spot|reach/i,
  },
  biryani_kafsa: {
    id: 'biryani_kafsa',
    text: 'signature Biryani and Kafsa Biryani: fragrant, well-spiced Mutton Lazzat Special Biryani, Chicken Biryani, Mutton Biryani and generous Kafsa Biryani platters',
    must: /biryani|kafsa|mutton biryani|chicken biryani|veg biryani|pulav|rice|spices|aroma|flavour|flavor/i,
  },
  saoji_gavrani: {
    id: 'saoji_gavrani',
    text: 'authentic Saoji and Gavrani dishes: bold, spicy Chicken Saoji (Gavrani), Gavrani Chicken Curry/Fry and Mutton Saoji with rich Vidarbha masala',
    must: /saoji|gavrani|chicken saoji|mutton saoji|spicy|masala|curry|fry|vidarbha|authentic|taste/i,
  },
  handi_specials: {
    id: 'handi_specials',
    text: 'rich Handi and Lazzat specials: slow-cooked Mutton Handi, Gavrani Chicken Handi, Butter Chicken Handi, Lazzat Chicken Special, Mutton Bahubali, Mutton RaRa and Khima Kaleji',
    must: /handi|bahubali|rara|khima|kaleji|lazzat chicken|lazzat special|butter chicken|dum ka|kolhapuri|lachha|gravy/i,
  },
  tandoor_chinese: {
    id: 'tandoor_chinese',
    text: 'smoky Tandoor and crispy Chinese starters: juicy Tandoori Chicken, Chicken Malai/Pahadi/Garlic Tikka, Chicken Lollipop, Chicken 65/69, Chilli Chicken Boneless, Paneer Tikka, Harabhara Kabab, Veg Manchurian and Crispy Veg',
    must: /tandoori|tikka|kabab|lollipop|manchurian|chilli|chicken 65|chicken 69|chatpata|crispy|krispi|starter|starters|chinese|smoky/i,
  },
  paneer_mushroom_veg: {
    id: 'paneer_mushroom_veg',
    text: 'tasty Paneer, Mushroom and Veg curries: Lazzat Paneer, Lazzat Kolhapuri Paneer, Paneer Angara, Paneer Butter Masala, Kadhai Mushroom, Mushroom Kolhapuri, Veg Handi, Kaju Curry, Sev Bhaji and Dal Tadka',
    must: /paneer|mushroom|veg handi|kaju curry|sev bhaji|kofta|dal fry|dal tadka|dal butter|veg|vegetarian|curry|gravy/i,
  },
  banvai_bulk: {
    id: 'banvai_bulk',
    text: 'Banvai (1Kg custom bulk cooking): super convenient Mutton Biryani Banvai, Chicken Biryani Banvai, Mutton/Chicken Sabji Banvai and Fish Banvai for family gatherings and group feasts',
    must: /banvai|1kg|1 kg|bulk|group|gathering|party|mutton|chicken|fish|biryani|sabji|cooked/i,
  },
  egg_roti_rice: {
    id: 'egg_roti_rice',
    text: 'fresh Tandoori Rotis, Naans, Rice and Egg dishes: hot Garlic Naan, Lachha Paratha, Tandoori Butter Roti, Jeera Lasun Rice, Masala Papad, Egg Curry and Egg Bhurji Curry',
    must: /roti|naan|paratha|lachha|garlic naan|jeera|lasun|fried rice|papad|egg|bhurji|omelette|fresh|hot/i,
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
    text: 'generous portions, warm service and fair value: filling full/half plate options, quick hot serving and pocket-friendly value for groups (do not mention exact rupee amounts)',
    must: /service|staff|quick|fast|hot|portion|portions|quantity|value|worth|reasonable|budget|affordable|polite/i,
  },
  repeat: {
    id: 'repeat',
    text: 'favourite regular spot in Umred: visited Hotel Lazzat multiple times with family and friends and always come back for the consistent taste',
    must: /again|regular|always|often|repeat|family|friends|recommend|favourite|favorite|consistent/i,
  },
};

// Frontend hotel-lazzat-umred/app/page.js ke exact chip labels (100% menu-matched + strict isolation)
const CHIPS = {
  'Biryani & Kafsa': {
    id: 'chip_biryani_kafsa',
    text: 'aromatic Mutton Lazzat Special Biryani, Kafsa Biryani, Mutton Biryani and Chicken Biryani',
    must: /biryani|kafsa|pulav|rice/i,
    forbid: /manchurian|crispy veg|harabhara|mushroom|sev bhaji|kaju curry|egg bhurji|fish banvai/i,
    strictRule: 'Focus strictly on Biryani & Kafsa (Mutton Lazzat Special Biryani, Kafsa Biryani, Mutton Biryani, Chicken Biryani, Veg Biryani). Do NOT mention Chinese starters, Mushroom, Sev Bhaji, or Fish Banvai.',
    personas: [
      'a biryani lover from Umred who came specifically for Mutton Lazzat Special Biryani and Kafsa Biryani, enthusiastic and satisfied tone',
      'a group of friends sharing a Full Kafsa Biryani and Chicken Biryani at Hotel Lazzat, lively and genuine tone',
    ],
    buyerLines: [
      'You ordered Mutton Lazzat Special Biryani and Chicken Biryani.',
      'You shared a Full Kafsa Biryani platter with friends and family.',
    ],
    openers: [
      'start with ordering Mutton Lazzat Special Biryani or Kafsa Biryani at Hotel Lazzat',
      'start with the aroma and rich spice blend of the biryani served hot',
      'start with visiting Parsodi Umred specifically for their famous biryani and Kafsa',
    ],
    middleFlows: [
      'mention how fragrant the rice was with tender, well-spiced pieces in the Mutton Lazzat Special Biryani or Kafsa Biryani',
      'highlight the generous Full and Half portion sizes that make sharing Kafsa Biryani with family or friends super filling',
    ],
    seoKeywords: [
      'best biryani in Umred',
      'Kafsa Biryani in Parsodi Umred',
      'Mutton Lazzat Special Biryani in Umred',
      'Hotel Lazzat and Family Restaurant Parsodi',
      'top biryani and Saoji spot in Parsodi Umred',
    ],
  },
  'Saoji & Gavrani Specials': {
    id: 'chip_saoji_gavrani',
    text: 'authentic spicy Chicken Saoji (Gavrani), Gavrani Chicken Curry/Fry and Mutton Saoji',
    must: /saoji|gavrani|chicken curry|chicken fry|mutton curry|mutton fry|spicy/i,
    forbid: /manchurian|chilli paneer|crispy veg|mushroom|kaju curry|sev bhaji|kafsa|lollipop/i,
    strictRule: 'Focus strictly on Saoji & Gavrani dishes (Chicken Saoji Gavrani, Chicken Curry/Fry Gavrani, Mutton Saoji, Mutton Curry/Fry). Do NOT mention Chinese starters, Paneer, Mushroom, or Kafsa.',
    personas: [
      'a Vidarbha spice lover from Umred / Nagpur side who came for authentic Gavrani Chicken Saoji and Mutton Saoji, heartfelt and impressed tone',
      'a family diner enjoying hot Gavrani Chicken Curry and Mutton Saoji with rotis, warm and appreciative tone',
    ],
    buyerLines: [
      'You ordered Chicken Saoji (Gavrani) and Gavrani Chicken Fry.',
      'You had Mutton Saoji and Mutton Curry with fresh Tandoori Roti.',
    ],
    openers: [
      'start with craving authentic Gavrani Chicken Saoji or Mutton Saoji in Umred',
      'start with the rich, bold Saoji masala flavour at Hotel Lazzat',
      'start with ordering Gavrani Chicken Curry and Mutton Saoji with hot rotis',
    ],
    middleFlows: [
      'highlight the authentic Vidarbha Saoji spice kick and tender Gavrani chicken or mutton cooked properly in rich gravy',
      'mention pairing hot Tandoori Butter Roti or Jeera Rice with Mutton Saoji and Gavrani Chicken Fry for a satisfying meal',
    ],
    seoKeywords: [
      'best Saoji restaurant in Umred Maharashtra',
      'Gavrani Chicken Saoji in Umred',
      'authentic Saoji mutton curry in Umred 441203',
      'Mutton Handi and Saoji in Umred',
      'best non veg dhaba in Umred Maharashtra',
    ],
  },
  'Handi & Lazzat Specials': {
    id: 'chip_handi_specials',
    text: 'slow-cooked Mutton Handi, Gavrani Chicken Handi, Butter Chicken Handi, Lazzat Chicken Special, Mutton Bahubali, Mutton RaRa and Khima Kaleji',
    must: /handi|bahubali|rara|khima|kaleji|lazzat chicken|lazzat special|butter chicken|dum ka|kolhapuri|lachha/i,
    forbid: /manchurian|crispy veg|harabhara|mushroom|sev bhaji|kaju curry|egg bhurji/i,
    strictRule: 'Focus strictly on Handi & Lazzat non-veg specials (Mutton Handi, Chicken Handi Gavrani, Butter Chicken Handi, Lazzat Chicken Special, Mutton Bahubali, Mutton RaRa, Khima Kaleji). Do NOT mention Veg/Paneer/Mushroom or Chinese starters.',
    personas: [
      'a family group celebrating together over a Mutton Handi and Butter Chicken Handi, warm and pleased tone',
      'a foodie trying Lazzat Chicken Special, Mutton Bahubali and Khima Kaleji with friends, excited and genuine tone',
    ],
    buyerLines: [
      'You ordered Mutton Handi and Gavrani Chicken Handi for your group.',
      'You tried Lazzat Chicken Special, Mutton Bahubali and Butter Chicken Handi.',
    ],
    openers: [
      'start with ordering Mutton Handi or Gavrani Chicken Handi for the table',
      'start with trying their signature Lazzat Chicken Special or Mutton Bahubali',
      'start with how rich and flavourful the Butter Chicken Handi and Mutton RaRa tasted',
    ],
    middleFlows: [
      'mention how generously loaded the Mutton Handi or Chicken Handi was with tender pieces and thick, aromatic gravy',
      'describe how well Mutton Bahubali, Lazzat Chicken Special or Khima Kaleji paired with Garlic Naan and Lachha Paratha',
    ],
    seoKeywords: [
      'Mutton Handi and Saoji in Umred',
      'Hotel Lazzat and Family Restaurant Parsodi',
      'best non veg dhaba in Umred Maharashtra',
      'best family restaurant on Bhiwapur Road Parsodi',
    ],
  },
  'Tandoor & Chinese Starters': {
    id: 'chip_starters',
    text: 'Tandoori Chicken, Chicken Malai/Pahadi/Garlic Tikka, Chicken Lollipop, Chicken 65/69, Chilli Chicken, Paneer Tikka, Harabhara Kabab, Veg Manchurian and Crispy Veg',
    must: /tandoori|tikka|kabab|lollipop|manchurian|chilli|chicken 65|chicken 69|chatpata|crispy|krispi|starter|starters|chinese/i,
    forbid: /banvai|kafsa|saoji|mutton handi|khima kaleji|sev bhaji|dal tadka/i,
    strictRule: 'Focus strictly on Tandoor & Chinese Starters from the menu (Tandoori Chicken, Chicken Tikka, Malai/Pahadi/Garlic Tikka, Chicken Lollipop, Chicken 65/69, Chilli Chicken, Paneer Tikka, Harabhara Kabab, Veg Manchurian, Crispy Veg). Do NOT mention Saoji, Kafsa, Handi, or Banvai.',
    personas: [
      'a group of friends hanging out over Tandoori Chicken, Chicken Pahadi Tikka and Chicken 65, upbeat and casual tone',
      'a family ordering Paneer Tikka, Harabhara Kabab, Crispy Veg and Chicken Malai Tikka as starters, satisfied tone',
    ],
    buyerLines: [
      'You ordered Tandoori Chicken, Chicken Malai Tikka and Chicken 65.',
      'You tried Paneer Tikka, Crispy Veg, Veg Manchurian and Chicken Lollipop.',
    ],
    openers: [
      'start with ordering Tandoori Chicken, Chicken Tikka or Chinese starters here',
      'start with how smoky and juicy the tandoor starters came out',
      'start with trying Chicken 65, Chilli Chicken or Crispy Veg with friends',
    ],
    middleFlows: [
      'highlight the smoky char and juicy marination on the Tandoori Chicken, Malai Tikka, Pahadi Tikka or Chicken Lollipop',
      'mention how crisp and well-tossed the Chinese starters like Chilli Chicken, Chicken 65, Veg Manchurian and Crispy Veg were',
    ],
    seoKeywords: [
      'tandoori starters and Chinese food in Parsodi',
      'Hotel Lazzat and Family Restaurant Parsodi',
      'best family restaurant on Bhiwapur Road Parsodi',
      'best dhaba near Umred Nagpur road',
    ],
  },
  'Paneer, Mushroom & Veg': {
    id: 'chip_veg_paneer',
    text: 'Lazzat Paneer, Lazzat Kolhapuri Paneer, Paneer Angara, Paneer Butter Masala, Kadhai Mushroom, Veg Handi, Kaju Curry, Sev Bhaji and Dal Tadka',
    must: /paneer|mushroom|veg handi|kaju curry|sev bhaji|kofta|dal fry|dal tadka|dal butter|veg|vegetarian/i,
    forbid: /chicken|mutton|egg|fish|saoji|gavrani|kafsa|kaleji|bahubali|lollipop/i,
    strictRule: 'Focus strictly on pure Vegetarian dishes from the menu (Lazzat Paneer, Lazzat Kolhapuri Paneer, Paneer Angara, Paneer Butter Masala, Paneer Tikka Masala, Kadhai Mushroom, Mushroom Kolhapuri, Veg Handi, Kaju Curry, Sev Bhaji, Dal Tadka). NEVER mention chicken, mutton, egg, fish, or any non-veg dish.',
    personas: [
      'a vegetarian family dining in Parsodi Umred who ordered Lazzat Paneer, Kadhai Mushroom and Dal Tadka, pleasantly surprised and warm tone',
      'a local diner who loves their Paneer Angara, Sev Bhaji and Veg Handi with Garlic Naan, genuine and clear tone',
    ],
    buyerLines: [
      'You ordered Lazzat Paneer, Veg Handi and Dal Tadka with Garlic Naan.',
      'You had Paneer Angara, Kadhai Mushroom and Sev Bhaji with family.',
    ],
    openers: [
      'start with ordering vegetarian dishes like Lazzat Paneer, Veg Handi or Kadhai Mushroom here',
      'start with how tasty the Paneer and Dal Tadka options are for veg diners at Hotel Lazzat',
    ],
    middleFlows: [
      'highlight the rich gravy and soft paneer in Lazzat Paneer, Paneer Angara or Lazzat Kolhapuri Paneer alongside Dal Tadka and Garlic Naan',
      'mention how nice it is to have full Paneer, Mushroom and Veg variety like Kadhai Mushroom, Kaju Curry and Sev Bhaji under one roof',
    ],
    seoKeywords: [
      'best paneer and veg family restaurant in Umred',
      'Hotel Lazzat and Family Restaurant Parsodi',
      'best family restaurant on Bhiwapur Road Parsodi',
      'family dining restaurant in Chichghare Layout Parsodi',
    ],
  },
  'Banvai (Bulk Order)': {
    id: 'chip_banvai',
    text: 'custom 1Kg Banvai service — Mutton Biryani Banvai, Chicken Biryani Banvai, Mutton/Chicken Sabji Banvai and Fish Banvai',
    must: /banvai|1kg|1 kg|bulk|group|gathering|sabji banvai|biryani banvai|fish banvai/i,
    forbid: /manchurian|crispy veg|kaju curry|sev bhaji|egg bhurji/i,
    strictRule: 'Focus strictly on their Banvai (1Kg custom/bulk cooking) service — Mutton Biryani Banvai, Chicken Biryani Banvai, Mutton Sabji Banvai, Chicken Sabji Banvai, or Fish Banvai. Do NOT mention Chinese starters or Sev Bhaji.',
    personas: [
      'a host from Umred who booked 1Kg Mutton Biryani Banvai and Chicken Sabji Banvai for a family get-together, relieved and happy tone',
      'a group of friends who got Mutton Sabji Banvai and Fish Banvai cooked here for an outing, lively and appreciative tone',
    ],
    buyerLines: [
      'You booked Mutton Biryani Banvai and Chicken Sabji Banvai for a family gathering.',
      'You ordered Chicken Biryani Banvai / Fish Banvai for a group feast.',
    ],
    openers: [
      'start with ordering Mutton Biryani Banvai or Chicken Biryani Banvai here',
      'start with how convenient their 1Kg Banvai cooking service is for family gatherings in Umred',
    ],
    middleFlows: [
      'mention how freshly cooked, flavourful and well-packed the 1Kg Biryani Banvai or Mutton/Chicken/Fish Sabji Banvai turned out for the whole group',
    ],
    seoKeywords: [
      'biryani banvai service in Parsodi Umred',
      'Hotel Lazzat and Family Restaurant Parsodi',
      'best biryani in Umred',
      'best non veg dhaba in Umred Maharashtra',
    ],
  },
  'Egg & Roti-Rice': {
    id: 'chip_egg_roti',
    text: 'Egg Curry, Egg Bhurji Curry, Garlic Naan, Lachha Paratha, Tandoori Butter Roti, Jeera Lasun Rice and Masala Papad',
    must: /egg|bhurji|omelette|roti|naan|paratha|jeera|lasun|fried rice|papad/i,
    forbid: /banvai|kafsa|mutton handi|bahubali|khima kaleji/i,
    strictRule: 'Focus strictly on Egg dishes (Egg Curry, Egg Bhurji Curry, Egg Masala) and fresh Roti, Naan, Paratha, Jeera Lasun Rice, Fried Rice and Papad. Do NOT mention Banvai, Kafsa, or Mutton Handi.',
    personas: [
      'a highway traveller stopping for a quick, hot meal of Egg Bhurji Curry, Tandoori Butter Roti and Jeera Lasun Rice, practical and satisfied tone',
      'a diner enjoying hot Garlic Naan, Lachha Paratha, Masala Papad and Egg Curry, simple and natural tone',
    ],
    buyerLines: [
      'You ordered Egg Bhurji Curry with Tandoori Butter Roti and Jeera Lasun Rice.',
      'You had Egg Curry, Garlic Naan, Lachha Paratha and Masala Papad.',
    ],
    openers: [
      'start with stopping for a hot meal of Egg Curry, Egg Bhurji or fresh Tandoori Roti and Naan',
      'start with how fresh and crisp the Garlic Naan, Lachha Paratha and Masala Papad were served',
    ],
    middleFlows: [
      'mention how fresh off the tandoor the Garlic Naan, Lachha Paratha and Tandoori Butter Roti tasted with spicy Egg Curry or Jeera Lasun Rice',
    ],
    seoKeywords: [
      'late night dhaba on Bhiwapur Road Umred',
      'Hotel Lazzat and Family Restaurant Parsodi',
      '24 hour open restaurant in Parsodi Umred',
    ],
  },
  'Open 24 Hours': {
    id: 'chip_24_hours',
    text: 'dependable 24-hour open restaurant and dhaba service on Bhiwapur Road, Parsodi, Umred',
    must: /24|24 hours|24x7|late night|midnight|night|anytime|open|hours/i,
  },
  'Family & Dhaba Vibe': {
    id: 'chip_family_vibe',
    text: 'casual, family-friendly restaurant and dhaba ambience operating in Parsodi since 2010',
    must: /family|families|dhaba|casual|seating|atmosphere|vibe|friends|comfortable|2010/i,
  },
  'Parsodi Umred': {
    id: 'chip_location',
    text: 'easy-to-reach location on Bhiwapur Road, Chichghare Layout, Parsodi, Umred, Maharashtra',
    must: /parsodi|umred|bhiwapur|chichghare|maharashtra|nagpur|location|road|dhaba/i,
  },
};

const ALL_TOPICS = [
  'location', 'biryani_kafsa', 'saoji_gavrani', 'handi_specials',
  'tandoor_chinese', 'paneer_mushroom_veg', 'banvai_bulk', 'egg_roti_rice',
  'open_24_hours', 'family_dhaba_vibe', 'service_value', 'repeat',
];

// Neutral supporting topics safe to pair with ANY dish chip (never introduces another dish category)
const SUPPORTING_TOPICS = [
  'location', 'open_24_hours', 'family_dhaba_vibe', 'service_value', 'repeat',
];

// Socio-Economic Class Matrix (Umred, Parsodi, Bhiwapur, Nagpur highway & family diners)
const PERSONAS = [
  { id: 'umred_family', cls: 'upper', text: 'a family from Umred dining out for dinner at Hotel Lazzat in Parsodi, warm and appreciative of both veg and non-veg choices' },
  { id: 'nagpur_traveller', cls: 'upper', text: 'a highway traveller passing through Bhiwapur Road late at night who was relieved to find a 24-hour restaurant serving hot food, crisp and grateful tone' },
  { id: 'saoji_foodie', cls: 'middle', text: 'a Vidarbha foodie who loves spicy Gavrani Chicken Saoji, Mutton Saoji and Mutton Lazzat Special Biryani, enthusiastic and natural tone' },
  { id: 'local_parsodi', cls: 'mass', text: 'a local resident from Parsodi / Umred, speaks plain and natural, short sentences, a little loose grammar is fine' },
  { id: 'friends_group', cls: 'middle', text: 'a group of friends sharing Kafsa Biryani, Tandoori Chicken and Mutton Handi together, lively and casual tone' },
  { id: 'banvai_host', cls: 'upper', text: 'someone who ordered 1Kg Biryani Banvai / Sabji Banvai for a family gathering, satisfied with taste and quantity' },
  { id: 'blunt', cls: 'mass', text: 'a straightforward no-nonsense diner, few words, says only what tasted good' },
  { id: 'regular_2010', cls: 'middle', text: 'a longtime regular who has known Hotel Lazzat in Parsodi for years and trusts it for consistent biryani and Saoji taste' },
];

const WRITING_STYLES = [
  'neat spelling and proper grammar',
  'casual WhatsApp-style typing, relaxed',
  'all small letters, casual typing, no capital letters',
  'simple and direct everyday typing',
];

const HINGLISH_LEVELS = [
  'mostly Hindi words, only a few English words like biryani, Kafsa, Saoji, Gavrani, tandoori, family, dhaba, 24 hours',
  'half Hindi, half English words',
  'Hindi grammar but many common English words mixed in',
];

const OPENERS = [
  'start with the dish you ordered (Mutton Lazzat Special Biryani, Kafsa Biryani, Chicken Saoji Gavrani, Mutton Handi, Tandoori Chicken or Lazzat Paneer)',
  'start with visiting Hotel Lazzat on Bhiwapur Road in Parsodi, Umred',
  'start with stopping by late at night since it stays open 24 hours',
  'start with how flavourful and hot the food was served',
  'start with dining here with family or friends in a relaxed dhaba setting',
  'start in the middle of a thought, casually',
  'start with trying their 1Kg Banvai or Full Handi with a group',
  'start with your plain verdict in your own words',
];

// Middle-Part Story Diversity
const MIDDLE_FLOWS = [
  'mention how aromatic and filling the Mutton Lazzat Special Biryani or Kafsa Biryani was with tender pieces',
  'highlight the authentic spicy Vidarbha masala in Gavrani Chicken Saoji, Mutton Saoji or Mutton Handi',
  'describe how crisp and smoky the Tandoori Chicken, Chicken Malai Tikka, Chicken 65 or Veg Manchurian tasted',
  'talk about the fresh hot Garlic Naan, Lachha Paratha, Lazzat Paneer and Dal Tadka that made family dining great for everyone',
  'focus on the 24-hour open convenience on Bhiwapur Road, quick service and generous portions',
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
  'You ordered Mutton Lazzat Special Biryani and Chicken Saoji (Gavrani).',
  'You shared a Full Kafsa Biryani and Tandoori Chicken with friends.',
  'You had Mutton Handi, Garlic Naan and Jeera Lasun Rice with family.',
  'You stopped by late at night for hot Lazzat Paneer, Dal Tadka and Tandoori Butter Roti.',
  'You ordered 1Kg Mutton Biryani Banvai for a family gathering.',
];

// 3 length-varied tone samples per language (short, medium, long feel ke liye)
const EXAMPLES = {
  ENGLISH: [
    'Loved the spicy Gavrani Chicken Saoji and hot rotis at Hotel Lazzat in Parsodi.',
    'Stopped on Bhiwapur Road in Parsodi Umred for Mutton Lazzat Special Biryani and Tandoori Chicken, the spices were spot on, portions were generous and everything arrived piping hot.',
    'Visited Hotel Lazzat and Family Restaurant in Chichghare Layout, Parsodi with my whole family after a late drive and was so glad it stays open 24 hours. We ordered Kafsa Biryani, Gavrani Chicken Saoji and Lazzat Paneer with Garlic Naan so both veg and non-veg diners were happy. The rice was fragrant, the Saoji gravy had that real Vidarbha kick, and the casual dhaba seating felt relaxed and welcoming. Quick service, filling portions and definitely a dependable stop near Umred.',
  ],
  HINGLISH: [
    'parsodi umred me gavrani chicken saoji aur biryani ka taste ekdum zabardast mila.',
    'bhiwapur road parsodi me friends ke saath Kafsa Biryani aur Tandoori Chicken khaya tha, quantity kaafi achhi thi aur khana bilkul garam aur tasty serve hua.',
    'raat ko late travel karte waqt Parsodi Umred me Hotel Lazzat par ruke the aur 24 hours khula hone ki wajah se bahut rahat mili. Humne Mutton Lazzat Special Biryani, Chicken Saoji Gavrani aur veg ke liye Lazzat Paneer ke saath Garlic Naan mangwaya tha. Saoji ka masala bilkul authentic laga aur biryani ke pieces bhi kaafi tender the, family ke saath baithne ka mahol bhi aaramdayak tha aur service jaldi mil gayi.',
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
      'Casual, family-friendly restaurant and dhaba established around 2010 on Bhiwapur Rd, Chichghare Layout, Parsodi, Umred, Maharashtra (open 24 hours), known for Mutton Lazzat Special Biryani, Kafsa Biryani, Gavrani Chicken & Mutton Saoji, Mutton/Chicken Handi, Tandoor & Chinese starters, Lazzat Paneer, Mushroom & Veg curries and 1Kg Banvai.'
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
- MENU ACCURACY: Only mention dishes that actually exist on Hotel Lazzat's menu (Biryani, Kafsa Biryani, Chicken/Mutton Saoji, Gavrani Chicken, Mutton/Chicken Handi, Mutton Bahubali, Lazzat Chicken Special, Tandoori Chicken, Tikkas, Chinese Starters, Lazzat Paneer, Mushroom, Veg Handi, Kaju Curry, Sev Bhaji, Dal Tadka, Egg Curry, Rotis/Naans, Banvai). Never invent pizzas, burgers, pasta, or sushi.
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
