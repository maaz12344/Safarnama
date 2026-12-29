import type {
  AttractionKind,
  ConfidenceLevel,
  ContentStatus,
  GeoPoint,
  IndianRegion,
  TerritoryType,
} from '@safarnama/shared-types';

export interface StateSeedRecord {
  code: string;
  territoryType: TerritoryType;
  region: IndianRegion;
  nameEn: string;
  nameHi: string;
  capitalEn: string;
  capitalHi: string;
  highlightsEn: string;
  highlightsHi: string;
  centroid: GeoPoint;
}

export interface CategorySeedRecord {
  slug: string;
  labelEn: string;
  labelHi: string;
  descriptionEn: string;
  descriptionHi: string;
  sortOrder: number;
}

export interface RegionSeedRecord {
  slug: string;
  nameEn: string;
  nameHi: string;
  descriptionEn: string;
  descriptionHi: string;
}

export const ALL_14_CATEGORIES: readonly CategorySeedRecord[] = [
  {
    slug: 'heritage',
    labelEn: 'Historical & Heritage',
    labelHi: 'ऐतिहासिक एवं धरोहर',
    descriptionEn: 'Forts, stepwells, archaeological sites, and UNESCO heritage monuments.',
    descriptionHi: 'किले, बावड़ियाँ, पुरातात्विक स्थल और यूनेस्को धरोहर स्मारक।',
    sortOrder: 1,
  },
  {
    slug: 'spiritual',
    labelEn: 'Religious & Spiritual',
    labelHi: 'धार्मिक एवं आध्यात्मिक',
    descriptionEn: 'Temples, monasteries, mosques, gurudwaras, and pilgrimage circuits.',
    descriptionHi: 'मंदिर, मठ, मस्जिद, गुरुद्वारे और तीर्थ यात्रा परिपथ।',
    sortOrder: 2,
  },
  {
    slug: 'adventure',
    labelEn: 'Adventure',
    labelHi: 'साहसिक पर्यटन',
    descriptionEn: 'High-altitude passes, river valleys, trekking corridors, and marine sports.',
    descriptionHi: 'उच्च पर्वतीय दर्रे, नदी घाटियाँ, ट्रेकिंग मार्ग और जल क्रीड़ाएँ।',
    sortOrder: 3,
  },
  {
    slug: 'wildlife',
    labelEn: 'Wildlife & Nature',
    labelHi: 'वन्यजीव एवं प्रकृति',
    descriptionEn: 'National parks, tiger reserves, bird sanctuaries, and biosphere zones.',
    descriptionHi: 'राष्ट्रीय उद्यान, बाघ अभयारण्य, पक्षी विहार और जीवमंडल क्षेत्र।',
    sortOrder: 4,
  },
  {
    slug: 'eco',
    labelEn: 'Eco-Tourism',
    labelHi: 'इको-पर्यटन',
    descriptionEn: 'Community conservation villages, living root bridges, and mangroves.',
    descriptionHi: 'सामुदायिक संरक्षण गाँव, जीवित जड़ पुल और मैंग्रोव वन।',
    sortOrder: 5,
  },
  {
    slug: 'beach',
    labelEn: 'Beach & Coastal',
    labelHi: 'समुद्र तट एवं तटीय',
    descriptionEn: 'Arabian Sea, Bay of Bengal, and island coastlines and estuaries.',
    descriptionHi: 'अरब सागर, बंगाल की खाड़ी और द्वीपीय तटरेखाएँ।',
    sortOrder: 6,
  },
  {
    slug: 'mountain',
    labelEn: 'Mountain & Hill',
    labelHi: 'पर्वत एवं हिल स्टेशन',
    descriptionEn: 'Himalayan, Nilgiri, Satpura, and Western Ghats hill regions.',
    descriptionHi: 'हिमालय, नीलगिरी, सतपुड़ा और पश्चिमी घाट के पर्वतीय क्षेत्र।',
    sortOrder: 7,
  },
  {
    slug: 'cultural',
    labelEn: 'Cultural & Festivals',
    labelHi: 'संस्कृति एवं उत्सव',
    descriptionEn: 'Living music, dance traditions, regional fairs, and seasonal festivals.',
    descriptionHi: 'शास्त्रीय संगीत, नृत्य परंपराएँ, क्षेत्रीय मेले और उत्सव।',
    sortOrder: 8,
  },
  {
    slug: 'culinary',
    labelEn: 'Food & Culinary',
    labelHi: 'खानपान एवं पाक कला',
    descriptionEn: 'Regional thalis, GI-tagged delicacies, and traditional kitchens.',
    descriptionHi: 'क्षेत्रीय थाली, जीआई-टैग व्यंजन और पारंपरिक पाक शैली।',
    sortOrder: 9,
  },
  {
    slug: 'rural',
    labelEn: 'Rural & Village',
    labelHi: 'ग्रामीण पर्यटन',
    descriptionEn: 'Heritage craft settlements and rural community hospitality.',
    descriptionHi: 'विरासत शिल्प बस्तियाँ और ग्रामीण सामुदायिक आतिथ्य।',
    sortOrder: 10,
  },
  {
    slug: 'craft',
    labelEn: 'Art, Craft & Textiles',
    labelHi: 'कला, शिल्प एवं वस्त्र',
    descriptionEn: 'Handloom weaving clusters, stone carving, and miniature painting.',
    descriptionHi: 'हथकरघा बुनाई केंद्र, प्रस्तर कला और लघु चित्रकला।',
    sortOrder: 11,
  },
  {
    slug: 'wellness',
    labelEn: 'Wellness & Ayurveda',
    labelHi: 'स्वास्थ्य एवं आयुर्वेद',
    descriptionEn: 'Traditional yoga, Ayurveda centers, and restorative retreats.',
    descriptionHi: 'पारंपरिक योग, आयुर्वेद केंद्र और स्वास्थ्य विश्राम स्थल।',
    sortOrder: 12,
  },
  {
    slug: 'museum',
    labelEn: 'Museums & Education',
    labelHi: 'संग्रहालय एवं शिक्षा',
    descriptionEn: 'Archaeological museums, science observatories, and archives.',
    descriptionHi: 'पुरातत्व संग्रहालय, वेधशालाएँ और अभिलेखागार।',
    sortOrder: 13,
  },
  {
    slug: 'family',
    labelEn: 'Family-Friendly',
    labelHi: 'पारिवारिक यात्रा',
    descriptionEn: 'Accessible multi-generational circuits and educational attractions.',
    descriptionHi: 'सुगम पारिवारिक यात्रा परिपथ और शैक्षणिक आकर्षण।',
    sortOrder: 14,
  },
];

export const GEOGRAPHICAL_REGIONS: readonly RegionSeedRecord[] = [
  {
    slug: 'himalayas',
    nameEn: 'Himalayan Arc',
    nameHi: 'हिमालयी पर्वतमाला',
    descriptionEn: 'Trans-Himalayan cold deserts, alpine valleys, and eastern cloud forests.',
    descriptionHi: 'ट्रांस-हिमालयी शीत मरुस्थल, अल्पाइन घाटियाँ और पूर्वी वन।',
  },
  {
    slug: 'indo-gangetic-plains',
    nameEn: 'Indo-Gangetic Plains',
    nameHi: 'सिंधु-गंगा के मैदान',
    descriptionEn: 'Alluvial river basins across northern and eastern India.',
    descriptionHi: 'उत्तर और पूर्वी भारत की जलोढ़ नदी घाटियाँ।',
  },
  {
    slug: 'deccan-plateau',
    nameEn: 'Deccan Plateau',
    nameHi: 'दक्कन का पठार',
    descriptionEn: 'Granite boulder landscapes, basalt caves, and peninsular river valleys.',
    descriptionHi: 'ग्रेनाइट शैल परिदृश्य, बेसाल्ट गुफाएँ और प्रायद्वीपीय नदी घाटियाँ।',
  },
  {
    slug: 'thar-and-rann',
    nameEn: 'Thar Desert & Rann of Kutch',
    nameHi: 'थार मरुस्थल एवं कच्छ का रण',
    descriptionEn: 'Arid dunes, seasonal salt marshes, and desert fort settlements.',
    descriptionHi: 'शुष्क रेतीले टीले, मौसमी लवणीय दलदल और मरुस्थलीय दुर्ग।',
  },
  {
    slug: 'western-ghats',
    nameEn: 'Western Ghats (Sahyadri)',
    nameHi: 'पश्चिमी घाट (सह्याद्रि)',
    descriptionEn: 'Biodiversity hotspot mountain escarpments along western peninsular India.',
    descriptionHi: 'पश्चिमी प्रायद्वीपीय भारत की जैव-विविध पर्वत श्रृंखला।',
  },
  {
    slug: 'coastal-india',
    nameEn: 'Peninsular Coastlines',
    nameHi: 'प्रायद्वीपीय तटीय क्षेत्र',
    descriptionEn: 'Konkan, Malabar, and Coromandel coasts, backwaters, and estuaries.',
    descriptionHi: 'कोंकण, मालाबार और कोरोमंडल तट, बैकवाटर और मुहाने।',
  },
  {
    slug: 'northeast-hills',
    nameEn: 'Northeast Hills & Brahmaputra Basin',
    nameHi: 'पूर्वोत्तर पहाड़ियाँ एवं ब्रह्मपुत्र घाटी',
    descriptionEn: 'Floodplains, limestone caves, and living-bridge forest ridges.',
    descriptionHi: 'ब्रह्मपुत्र के मैदान, चूना पत्थर गुफाएँ और हरित पर्वत श्रेणियाँ।',
  },
  {
    slug: 'island-archipelagos',
    nameEn: 'Indian Island Archipelagos',
    nameHi: 'भारतीय द्वीप समूह',
    descriptionEn: 'Andaman, Nicobar, and Lakshadweep coral and volcanic islands.',
    descriptionHi: 'अंडमान, निकोबार और लक्षद्वीप के प्रवाल एवं ज्वालामुखीय द्वीप।',
  },
];

export const ALL_36_STATES_AND_UTS: readonly StateSeedRecord[] = [
  // 28 States
  {
    code: 'AP',
    territoryType: 'state',
    region: 'South',
    nameEn: 'Andhra Pradesh',
    nameHi: 'आंध्र प्रदेश',
    capitalEn: 'Amaravati',
    capitalHi: 'अमरावती',
    highlightsEn: 'Tirupati, Araku Valley, Lepakshi Vijayanagara frescoes',
    highlightsHi: 'तिरुपति, अराकु घाटी, लेपाक्षी भित्तिचित्र',
    centroid: { lat: 16.5062, lng: 80.648 },
  },
  {
    code: 'AR',
    territoryType: 'state',
    region: 'Northeast',
    nameEn: 'Arunachal Pradesh',
    nameHi: 'अरुणाचल प्रदेश',
    capitalEn: 'Itanagar',
    capitalHi: 'ईटानगर',
    highlightsEn: 'Tawang Monastery, Ziro Valley, Namdapha biodiversity',
    highlightsHi: 'तवांग मठ, ज़ीरो घाटी, नामदफा जैव विविधता',
    centroid: { lat: 27.0844, lng: 93.6053 },
  },
  {
    code: 'AS',
    territoryType: 'state',
    region: 'Northeast',
    nameEn: 'Assam',
    nameHi: 'असम',
    capitalEn: 'Dispur',
    capitalHi: 'दिसपुर',
    highlightsEn: 'Kaziranga National Park, Majuli river island, Kamakhya',
    highlightsHi: 'काजीरंगा राष्ट्रीय उद्यान, माजुली द्वीप, कामाख्या',
    centroid: { lat: 26.1433, lng: 91.7898 },
  },
  {
    code: 'BR',
    territoryType: 'state',
    region: 'East',
    nameEn: 'Bihar',
    nameHi: 'बिहार',
    capitalEn: 'Patna',
    capitalHi: 'पटना',
    highlightsEn: 'Bodh Gaya Mahabodhi Complex, Nalanda Mahavihara, Rajgir',
    highlightsHi: 'बोधगया महाबोधि, नालंदा महाविहार, राजगीर',
    centroid: { lat: 25.5941, lng: 85.1376 },
  },
  {
    code: 'CG',
    territoryType: 'state',
    region: 'Central',
    nameEn: 'Chhattisgarh',
    nameHi: 'छत्तीसगढ़',
    capitalEn: 'Raipur',
    capitalHi: 'रायपुर',
    highlightsEn: 'Chitrakote Falls, Bastar tribal crafts, Sirpur brick temples',
    highlightsHi: 'चित्रकोट जलप्रपात, बस्तर शिल्प, सिरपुर मंदिर',
    centroid: { lat: 21.2514, lng: 81.6296 },
  },
  {
    code: 'GA',
    territoryType: 'state',
    region: 'West',
    nameEn: 'Goa',
    nameHi: 'गोवा',
    capitalEn: 'Panaji',
    capitalHi: 'पणजी',
    highlightsEn: 'Old Goa heritage churches, Dudhsagar, Konkan coast',
    highlightsHi: 'ओल्ड गोवा चर्च, दूधसागर, कोंकण तट',
    centroid: { lat: 15.4909, lng: 73.8278 },
  },
  {
    code: 'GJ',
    territoryType: 'state',
    region: 'West',
    nameEn: 'Gujarat',
    nameHi: 'गुजरात',
    capitalEn: 'Gandhinagar',
    capitalHi: 'गांधीनगर',
    highlightsEn: 'Rani ki Vav stepwell, Gir Asiatic lions, Rann of Kutch',
    highlightsHi: 'रानी की वाव, गिर वन, कच्छ का रण',
    centroid: { lat: 23.2156, lng: 72.6369 },
  },
  {
    code: 'HR',
    territoryType: 'state',
    region: 'North',
    nameEn: 'Haryana',
    nameHi: 'हरियाणा',
    capitalEn: 'Chandigarh',
    capitalHi: 'चंडीगढ़',
    highlightsEn: 'Kurukshetra heritage, Sultanpur wetlands, Rakhigarhi',
    highlightsHi: 'कुरुक्षेत्र धरोहर, सुल्तानपुर पक्षी विहार, राखीगढ़ी',
    centroid: { lat: 29.0588, lng: 76.0856 },
  },
  {
    code: 'HP',
    territoryType: 'state',
    region: 'North',
    nameEn: 'Himachal Pradesh',
    nameHi: 'हिमाचल प्रदेश',
    capitalEn: 'Shimla',
    capitalHi: 'शिमला',
    highlightsEn: 'Spiti Valley monasteries, Kangra Fort, Great Himalayan Park',
    highlightsHi: 'स्पीति घाटी मठ, कांगड़ा किला, ग्रेट हिमालयन पार्क',
    centroid: { lat: 31.1048, lng: 77.1734 },
  },
  {
    code: 'JH',
    territoryType: 'state',
    region: 'East',
    nameEn: 'Jharkhand',
    nameHi: 'झारखंड',
    capitalEn: 'Ranchi',
    capitalHi: 'रांची',
    highlightsEn: 'Betla National Park, Parasnath Hills, Hundru Falls',
    highlightsHi: 'बेतला राष्ट्रीय उद्यान, पारसनाथ पहाड़ी, हुंडरू जलप्रपात',
    centroid: { lat: 23.3441, lng: 85.3096 },
  },
  {
    code: 'KA',
    territoryType: 'state',
    region: 'South',
    nameEn: 'Karnataka',
    nameHi: 'कर्नाटक',
    capitalEn: 'Bengaluru',
    capitalHi: 'बेंगलुरु',
    highlightsEn: 'Hampi Vijayanagara ruins, Pattadakal, Western Ghats & Coorg',
    highlightsHi: 'हम्पी विजयनगर, पट्टदकल, कूर्ग एवं पश्चिमी घाट',
    centroid: { lat: 12.9716, lng: 77.5946 },
  },
  {
    code: 'KL',
    territoryType: 'state',
    region: 'South',
    nameEn: 'Kerala',
    nameHi: 'केरल',
    capitalEn: 'Thiruvananthapuram',
    capitalHi: 'तिरुवनंतपुरम',
    highlightsEn: 'Alleppey backwaters, Munnar shola forests, Fort Kochi',
    highlightsHi: 'अलेप्पी बैकवाटर, मुन्नार, फोर्ट कोच्चि',
    centroid: { lat: 8.5241, lng: 76.9366 },
  },
  {
    code: 'MP',
    territoryType: 'state',
    region: 'Central',
    nameEn: 'Madhya Pradesh',
    nameHi: 'मध्य प्रदेश',
    capitalEn: 'Bhopal',
    capitalHi: 'भोपाल',
    highlightsEn: 'Khajuraho temples, Sanchi Stupa, Bhimbetka rock shelters',
    highlightsHi: 'खजुराहो मंदिर, सांची स्तूप, भीमबेटका शैलाश्रय',
    centroid: { lat: 23.2599, lng: 77.4126 },
  },
  {
    code: 'MH',
    territoryType: 'state',
    region: 'West',
    nameEn: 'Maharashtra',
    nameHi: 'महाराष्ट्र',
    capitalEn: 'Mumbai',
    capitalHi: 'मुंबई',
    highlightsEn: 'Ajanta & Ellora caves, Sahyadri forts, Konkan beaches',
    highlightsHi: 'अजंता-एलोरा गुफाएं, सह्याद्रि दुर्ग, कोंकण तट',
    centroid: { lat: 19.076, lng: 72.8777 },
  },
  {
    code: 'MN',
    territoryType: 'state',
    region: 'Northeast',
    nameEn: 'Manipur',
    nameHi: 'मणिपुर',
    capitalEn: 'Imphal',
    capitalHi: 'इम्फाल',
    highlightsEn: 'Loktak floating phumdis, Kangla Fort, Ima Keithel',
    highlightsHi: 'लोकतक झील, कांगला किला, इमा कीथेल',
    centroid: { lat: 24.817, lng: 93.9368 },
  },
  {
    code: 'ML',
    territoryType: 'state',
    region: 'Northeast',
    nameEn: 'Meghalaya',
    nameHi: 'मेघालय',
    capitalEn: 'Shillong',
    capitalHi: 'शिलांग',
    highlightsEn: 'Living root bridges, Cherrapunji, Mawlynnong',
    highlightsHi: 'जीवित जड़ पुल, चेरापूंजी, मावलिननोंग',
    centroid: { lat: 25.5788, lng: 91.8933 },
  },
  {
    code: 'MZ',
    territoryType: 'state',
    region: 'Northeast',
    nameEn: 'Mizoram',
    nameHi: 'मिजोरम',
    capitalEn: 'Aizawl',
    capitalHi: 'आइज़ोल',
    highlightsEn: 'Phawngpui Blue Mountain, Tam Dil, Reiek heritage village',
    highlightsHi: 'फावंगपुई ब्लू माउंटेन, ताम दिल, रीइक गांव',
    centroid: { lat: 23.7271, lng: 92.7176 },
  },
  {
    code: 'NL',
    territoryType: 'state',
    region: 'Northeast',
    nameEn: 'Nagaland',
    nameHi: 'नागालैंड',
    capitalEn: 'Kohima',
    capitalHi: 'कोहिमा',
    highlightsEn: 'Dzukou Valley, Kisama heritage village, Khonoma eco-village',
    highlightsHi: 'ज़ुकोउ घाटी, किसामा विरासत गांव, खोनोमा',
    centroid: { lat: 25.6751, lng: 94.1086 },
  },
  {
    code: 'OD',
    territoryType: 'state',
    region: 'East',
    nameEn: 'Odisha',
    nameHi: 'ओडिशा',
    capitalEn: 'Bhubaneswar',
    capitalHi: 'भुवनेश्वर',
    highlightsEn: 'Konark Sun Temple, Chilika Lake lagoon, Raghurajpur crafts',
    highlightsHi: 'कोणार्क सूर्य मंदिर, चिल्का झील, रघुराजपुर शिल्प',
    centroid: { lat: 20.2961, lng: 85.8245 },
  },
  {
    code: 'PB',
    territoryType: 'state',
    region: 'North',
    nameEn: 'Punjab',
    nameHi: 'पंजाब',
    capitalEn: 'Chandigarh',
    capitalHi: 'चंडीगढ़',
    highlightsEn: 'Sri Harmandir Sahib Amritsar, Virasat-e-Khalsa, Kapurthala',
    highlightsHi: 'श्री हरमंदिर साहिब अमृतसर, विरासत-ए-खालसा',
    centroid: { lat: 31.634, lng: 74.8723 },
  },
  {
    code: 'RJ',
    territoryType: 'state',
    region: 'North',
    nameEn: 'Rajasthan',
    nameHi: 'राजस्थान',
    capitalEn: 'Jaipur',
    capitalHi: 'जयपुर',
    highlightsEn: 'Amber & Hill Forts, Jantar Mantar, Thar Desert stepwells',
    highlightsHi: 'आमेर एवं पहाड़ी दुर्ग, जंतर मंतर, थार बावड़ियाँ',
    centroid: { lat: 26.9124, lng: 75.7873 },
  },
  {
    code: 'SK',
    territoryType: 'state',
    region: 'Northeast',
    nameEn: 'Sikkim',
    nameHi: 'सिक्किम',
    capitalEn: 'Gangtok',
    capitalHi: 'गंगटोक',
    highlightsEn: 'Khangchendzonga National Park, Rumtek, Yumthang Valley',
    highlightsHi: 'कंचनजंगा राष्ट्रीय उद्यान, रुमटेक, युमथांग घाटी',
    centroid: { lat: 27.3389, lng: 88.6065 },
  },
  {
    code: 'TN',
    territoryType: 'state',
    region: 'South',
    nameEn: 'Tamil Nadu',
    nameHi: 'तमिलनाडु',
    capitalEn: 'Chennai',
    capitalHi: 'चेन्नई',
    highlightsEn: 'Brihadisvara Chola temples, Mahabalipuram, Nilgiris',
    highlightsHi: 'चोल मंदिर तंजावुर, महाबलीपुरम, नीलगिरी',
    centroid: { lat: 13.0827, lng: 80.2707 },
  },
  {
    code: 'TS',
    territoryType: 'state',
    region: 'South',
    nameEn: 'Telangana',
    nameHi: 'तेलंगाना',
    capitalEn: 'Hyderabad',
    capitalHi: 'हैदराबाद',
    highlightsEn: 'Ramappa Kakatiya temple, Golconda Fort, Charminar',
    highlightsHi: 'रामप्पा मंदिर, गोलकुंडा किला, चारमीनार',
    centroid: { lat: 17.385, lng: 78.4867 },
  },
  {
    code: 'TR',
    territoryType: 'state',
    region: 'Northeast',
    nameEn: 'Tripura',
    nameHi: 'त्रिपुरा',
    capitalEn: 'Agartala',
    capitalHi: 'अगरतला',
    highlightsEn: 'Unakoti rock carvings, Neermahal water palace, Ujjayanta',
    highlightsHi: 'उनाकोटी शैल शिल्प, नीरमहल, उज्जयंत पैलेस',
    centroid: { lat: 23.8315, lng: 91.2868 },
  },
  {
    code: 'UP',
    territoryType: 'state',
    region: 'North',
    nameEn: 'Uttar Pradesh',
    nameHi: 'उत्तर प्रदेश',
    capitalEn: 'Lucknow',
    capitalHi: 'लखनऊ',
    highlightsEn: 'Varanasi ghats, Taj Mahal & Fatehpur Sikri, Sarnath',
    highlightsHi: 'वाराणसी घाट, ताजमहल व फतेहपुर सीकरी, सारनाथ',
    centroid: { lat: 26.8467, lng: 80.9462 },
  },
  {
    code: 'UK',
    territoryType: 'state',
    region: 'North',
    nameEn: 'Uttarakhand',
    nameHi: 'उत्तराखंड',
    capitalEn: 'Dehradun',
    capitalHi: 'देहरादून',
    highlightsEn: 'Valley of Flowers, Nanda Devi, Rishikesh & Jageshwar',
    highlightsHi: 'फूलों की घाटी, नंदा देवी, ऋषिकेश एवं जागेश्वर',
    centroid: { lat: 30.3165, lng: 78.0322 },
  },
  {
    code: 'WB',
    territoryType: 'state',
    region: 'East',
    nameEn: 'West Bengal',
    nameHi: 'पश्चिम बंगाल',
    capitalEn: 'Kolkata',
    capitalHi: 'कोलकाता',
    highlightsEn: 'Sundarbans mangroves, Darjeeling Himalayan Railway, Bishnupur',
    highlightsHi: 'सुंदरबन, दार्जिलिंग हिमालयन रेलवे, बिष्णुपुर',
    centroid: { lat: 22.5726, lng: 88.3639 },
  },
  // 8 Union Territories
  {
    code: 'AN',
    territoryType: 'ut',
    region: 'Islands',
    nameEn: 'Andaman and Nicobar Islands',
    nameHi: 'अंडमान और निकोबार द्वीप समूह',
    capitalEn: 'Sri Vijaya Puram (Port Blair)',
    capitalHi: 'श्री विजय पुरम (पोर्ट ब्लेयर)',
    highlightsEn: 'Cellular Jail, Radhanagar coast, coral reef ecology',
    highlightsHi: 'सेलुलर जेल, राधानगर तट, प्रवाल भित्ति पारिस्थितिकी',
    centroid: { lat: 11.6234, lng: 92.7265 },
  },
  {
    code: 'CH',
    territoryType: 'ut',
    region: 'North',
    nameEn: 'Chandigarh',
    nameHi: 'चंडीगढ़',
    capitalEn: 'Chandigarh',
    capitalHi: 'चंडीगढ़',
    highlightsEn: 'Capitol Complex modernist architecture, Rock Garden, Sukhna',
    highlightsHi: 'कैपिटल कॉम्प्लेक्स वास्तुकला, रॉक गार्डन, सुखना झील',
    centroid: { lat: 30.7333, lng: 76.7794 },
  },
  {
    code: 'DN',
    territoryType: 'ut',
    region: 'West',
    nameEn: 'Dadra and Nagar Haveli and Daman and Diu',
    nameHi: 'दादरा और नगर हवेली और दमन और दीव',
    capitalEn: 'Daman',
    capitalHi: 'दमन',
    highlightsEn: 'Diu Fort, Moti Daman heritage, Silvassa tribal museum',
    highlightsHi: 'दीव किला, मोती दमन धरोहर, सिलवासा संग्रहालय',
    centroid: { lat: 20.3974, lng: 72.8328 },
  },
  {
    code: 'DL',
    territoryType: 'ut',
    region: 'North',
    nameEn: 'Delhi (NCT)',
    nameHi: 'दिल्ली (राष्ट्रीय राजधानी क्षेत्र)',
    capitalEn: 'New Delhi',
    capitalHi: 'नई दिल्ली',
    highlightsEn: 'Qutub Minar, Humayun’s Tomb, Red Fort, National Museum',
    highlightsHi: 'कुतुब मीनार, हुमायूँ का मकबरा, लाल किला, राष्ट्रीय संग्रहालय',
    centroid: { lat: 28.6139, lng: 77.209 },
  },
  {
    code: 'JK',
    territoryType: 'ut',
    region: 'North',
    nameEn: 'Jammu and Kashmir',
    nameHi: 'जम्मू और कश्मीर',
    capitalEn: 'Srinagar / Jammu',
    capitalHi: 'श्रीनगर / जम्मू',
    highlightsEn: 'Dal Lake houseboats, Martand Sun Temple, Dachigam',
    highlightsHi: 'डल झील, मार्तंड सूर्य मंदिर, दाचीगाम',
    centroid: { lat: 34.0837, lng: 74.7973 },
  },
  {
    code: 'LA',
    territoryType: 'ut',
    region: 'North',
    nameEn: 'Ladakh',
    nameHi: 'लद्दाख',
    capitalEn: 'Leh',
    capitalHi: 'लेह',
    highlightsEn: 'Hemis & Thiksey monasteries, Pangong Tso, Nubra Valley',
    highlightsHi: 'हेमिस व थिकसे मठ, पैंगोंग त्सो, नुब्रा घाटी',
    centroid: { lat: 34.1526, lng: 77.5771 },
  },
  {
    code: 'LD',
    territoryType: 'ut',
    region: 'Islands',
    nameEn: 'Lakshadweep',
    nameHi: 'लक्षद्वीप',
    capitalEn: 'Kavaratti',
    capitalHi: 'कवरत्ती',
    highlightsEn: 'Bangaram & Agatti coral lagoons, marine eco-tourism',
    highlightsHi: 'बंगारम व अगत्ती लैगून, समुद्री इको-पर्यटन',
    centroid: { lat: 10.5667, lng: 72.6417 },
  },
  {
    code: 'PY',
    territoryType: 'ut',
    region: 'South',
    nameEn: 'Puducherry',
    nameHi: 'पुदुच्चेरी',
    capitalEn: 'Puducherry',
    capitalHi: 'पुदुच्चेरी',
    highlightsEn: 'White Town Franco-Tamil heritage, Arikamedu, Auroville',
    highlightsHi: 'व्हाइट टाउन विरासत, अरिकमेडु, ऑरोविल',
    centroid: { lat: 11.9416, lng: 79.8083 },
  },
];

export interface PilotDestinationSeed {
  slug: string;
  stateCode: string;
  regionSlug: string;
  primaryCategorySlug: string;
  categorySlugs: string[];
  coordinates: GeoPoint;
  suggestedDaysMin: number;
  suggestedDaysMax: number;
  elevationMeters: number | null;
  bestSeasonLabelEn: string;
  bestSeasonLabelHi: string;
  isHiddenGem: boolean;
  hasVirtual3D: boolean;
  cmsStatus: ContentStatus;
  confidenceLevel: ConfidenceLevel;
  nearestRailwayStation: string;
  nearestAirport: string;
  heroImageObjectKey: string;
  heroImageUrl: string;
  heroAltEn: string;
  heroAltHi: string;
  dailyBudgetBenchmarksInr: {
    budget: number;
    midrange: number;
    comfort: number;
    noteEn: string;
    noteHi: string;
  };
  en: {
    name: string;
    tagline: string;
    overview: string;
    historySummary: string;
    gettingThere: string;
    localEtiquette: string;
    accessibilityInfo: string;
    safetyNote: string;
  };
  hi: {
    name: string;
    tagline: string;
    overview: string;
    historySummary: string;
    gettingThere: string;
    localEtiquette: string;
    accessibilityInfo: string;
    safetyNote: string;
  };
  attractions: Array<{
    slug: string;
    kind: AttractionKind;
    coordinates: GeoPoint;
    suggestedDurationMinutes: number;
    cmsStatus: ContentStatus;
    confidenceLevel: ConfidenceLevel;
    enName: string;
    enSummary: string;
    hiName: string;
    hiSummary: string;
    heritage?: {
      dynastyOrPeriod: string;
      constructionEra: string;
      unescoStatus: 'world_heritage' | 'tentative' | 'none';
      architecturalStyle: string;
    };
    spiritual?: {
      tradition: string;
      primaryDeityOrFigure: string;
    };
    wildlife?: {
      designation: string;
      flagshipSpeciesEn: string;
      flagshipSpeciesHi: string;
      safariBookingAuthority: string;
    };
  }>;
  experiences: Array<{
    slug: string;
    experienceKind:
      | 'guided_walk'
      | 'craft_workshop'
      | 'safari_zone'
      | 'boat_ferry'
      | 'cultural_performance'
      | 'trek';
    durationMinutes: number;
    enTitle: string;
    hiTitle: string;
    enDescription: string;
    hiDescription: string;
    enSafetyGuidance: string | null;
    hiSafetyGuidance: string | null;
  }>;
  festivals: Array<{
    slug: string;
    typicalMonths: number[];
    enName: string;
    hiName: string;
    enSignificance: string;
    hiSignificance: string;
    enVisitorEtiquette: string;
    hiVisitorEtiquette: string;
  }>;
  cuisines: Array<{
    slug: string;
    courseType: 'main' | 'snack' | 'dessert' | 'beverage' | 'thali';
    dietaryClassification: 'vegetarian' | 'vegan' | 'pescatarian' | 'mixed';
    enDishName: string;
    hiDishName: string;
    enDescription: string;
    hiDescription: string;
    enWhereFound: string;
    hiWhereFound: string;
  }>;
  seasonalWindows: Array<{
    monthStart: number;
    monthEnd: number;
    suitability: 'peak' | 'pleasant' | 'monsoon_caution' | 'extreme_weather' | 'closed';
    enSummary: string;
    hiSummary: string;
  }>;
  relatedSlugs: Array<{
    targetSlug: string;
    relationshipType:
      | 'nearby_circuit'
      | 'thematic_pair'
      | 'gateway_hub'
      | 'recommended_route_next';
    approxDistanceKm: number;
  }>;
}

export const PILOT_DESTINATIONS: readonly PilotDestinationSeed[] = [
  {
    slug: 'hampi',
    stateCode: 'KA',
    regionSlug: 'deccan-plateau',
    primaryCategorySlug: 'heritage',
    categorySlugs: ['heritage', 'spiritual', 'cultural', 'craft'],
    coordinates: { lat: 15.335, lng: 76.46 },
    suggestedDaysMin: 2,
    suggestedDaysMax: 4,
    elevationMeters: 467,
    bestSeasonLabelEn: 'October – February (Winter)',
    bestSeasonLabelHi: 'अक्टूबर – फ़रवरी (शीत ऋतु)',
    isHiddenGem: false,
    hasVirtual3D: true,
    cmsStatus: 'published',
    confidenceLevel: 'verified_cross_checked',
    nearestRailwayStation: 'Hosapete Junction (HPT)',
    nearestAirport: 'Jindal Vijaynagar Airport (VDY) / Hubballi (HBX)',
    heroImageObjectKey: 'safarnama/pilot/hampi-hero.jpg',
    heroImageUrl: '/images/hero_hampi_heritage_1798546108101.jpg',
    heroAltEn: 'Stone mandapa and granite boulders at Hampi along the Tungabhadra valley',
    heroAltHi: 'तुंगभद्रा घाटी में हम्पी के प्रस्तर मंडप और ग्रेनाइट शिलाएँ',
    dailyBudgetBenchmarksInr: {
      budget: 1800,
      midrange: 4200,
      comfort: 8500,
      noteEn: 'Indicative per-person daily stay, local auto/bicycle transit, and meals near Hospet/Hampi.',
      noteHi: 'हॉस्पेट/हम्पी क्षेत्र में प्रति व्यक्ति दैनिक आवास, स्थानीय परिवहन व भोजन का अनुमान।',
    },
    en: {
      name: 'Hampi',
      tagline: 'Vijayanagara-era stone capital set amid Tungabhadra granite boulders',
      overview:
        'Listed by UNESCO as the Group of Monuments at Hampi, the archaeological landscape spans fortified royal enclosures, riverfront ghats, and sacred complexes of the 14th–16th century Vijayanagara Empire.',
      historySummary:
        'Served as the capital of the Vijayanagara Empire until 1565 CE; over 1,600 surviving monuments are conserved by the Archaeological Survey of India (ASI).',
      gettingThere:
        'Accessible via Hosapete Junction railway station (~13 km) or road corridors from Bengaluru (~340 km) and Hubballi (~165 km).',
      localEtiquette:
        'Remove footwear before entering active temple precincts and respect conservation barriers around carved reliefs.',
      accessibilityInfo:
        'Major precincts such as the Vittala complex and Royal Enclosure sit on wide stone pathways; uneven granite steps exist near hill shrines.',
      safetyNote:
        'Carry drinking water and sun protection; granite surfaces retain heat strongly between March and May.',
    },
    hi: {
      name: 'हम्पी',
      tagline: 'तुंगभद्रा की ग्रेनाइट शिलाओं के बीच विजयनगर कालीन प्रस्तर राजधानी',
      overview:
        'यूनेस्को द्वारा विश्व धरोहर के रूप में सूचीबद्ध हम्पी स्मारक समूह 14वीं से 16वीं शताब्दी के विजयनगर साम्राज्य के शाही परिसरों, नदी घाटों और मंदिर वास्तुकला का प्रमाण है।',
      historySummary:
        'यह स्थल 1565 ई. तक विजयनगर साम्राज्य की राजधानी रहा; इसके प्रमुख स्मारक भारतीय पुरातत्व सर्वेक्षण (ASI) द्वारा संरक्षित हैं।',
      gettingThere:
        'निकटतम रेलवे स्टेशन होसापेट जंक्शन (~13 किमी) है और बेंगलुरु (~340 किमी) व हुबली (~165 किमी) से सड़क मार्ग उपलब्ध हैं।',
      localEtiquette:
        'सक्रिय मंदिर परिसरों में प्रवेश से पूर्व जूते-चप्पल उतारें और नक्काशीदार स्तंभों पर संरक्षण नियमों का पालन करें।',
      accessibilityInfo:
        'विट्ठल मंदिर मार्ग और शाही परिसर में चौड़े पथ हैं, किंतु पहाड़ी मंदिरों पर असमान सीढ़ियाँ हैं।',
      safetyNote:
        'मार्च से मई के बीच तेज धूप और गर्म पत्थरों से बचाव हेतु पर्याप्त पेयजल साथ रखें।',
    },
    attractions: [
      {
        slug: 'vittala-temple-complex-hampi',
        kind: 'heritage_monument',
        coordinates: { lat: 15.3422, lng: 76.4754 },
        suggestedDurationMinutes: 120,
        cmsStatus: 'published',
        confidenceLevel: 'verified_cross_checked',
        enName: 'Vijaya Vittala Temple Complex',
        enSummary:
          'Vijayanagara monument noted for its carved stone chariot shrine and musical colonnade pillars.',
        hiName: 'विजय विट्ठल मंदिर परिसर',
        hiSummary:
          'विजयनगर वास्तुकला का प्रमुख स्मारक, जो अपने प्रस्तर रथ और संगीतमय स्तंभों के लिए प्रसिद्ध है।',
        heritage: {
          dynastyOrPeriod: 'Vijayanagara Empire (Tuluva Dynasty)',
          constructionEra: '15th–16th Century CE',
          unescoStatus: 'world_heritage',
          architecturalStyle: 'Dravidian / Vijayanagara',
        },
      },
      {
        slug: 'virupaksha-temple-hampi',
        kind: 'spiritual',
        coordinates: { lat: 15.335, lng: 76.4588 },
        suggestedDurationMinutes: 90,
        cmsStatus: 'published',
        confidenceLevel: 'verified_cross_checked',
        enName: 'Virupaksha Temple & Hampi Bazaar',
        enSummary:
          'Historic active shrine dedicated to Shiva at the western end of the ancient colonnaded Hampi Bazaar.',
        hiName: 'विरुपाक्ष मंदिर एवं हम्पी बाज़ार',
        hiSummary:
          'प्राचीन हम्पी बाज़ार के पश्चिमी छोर पर स्थित भगवान शिव को समर्पित ऐतिहासिक जीवंत मंदिर।',
        spiritual: {
          tradition: 'Shaiva Hindu Tradition',
          primaryDeityOrFigure: 'Sri Virupaksha (Shiva)',
        },
      },
      {
        slug: 'royal-enclosure-lotus-mahal',
        kind: 'heritage_monument',
        coordinates: { lat: 15.3204, lng: 76.4697 },
        suggestedDurationMinutes: 90,
        cmsStatus: 'published',
        confidenceLevel: 'verified_cross_checked',
        enName: 'Zenana Enclosure & Lotus Mahal',
        enSummary:
          'Symmetrical two-storey Indo-Islamic style pavilion adjacent to the Elephant Stables and Mahanavami Dibba.',
        hiName: 'ज़नाना परिसर एवं लोटस महल',
        hiSummary:
          'गजशाला और महानवमी डिब्बा के निकट इंडो-इस्लामिक और विजयनगर शैली का दो-मंजिला मंडप।',
        heritage: {
          dynastyOrPeriod: 'Vijayanagara Empire',
          constructionEra: '16th Century CE',
          unescoStatus: 'world_heritage',
          architecturalStyle: 'Indo-Vijayanagara Synthesis',
        },
      },
    ],
    experiences: [
      {
        slug: 'tungabhadra-coracle-river-crossing',
        experienceKind: 'boat_ferry',
        durationMinutes: 45,
        enTitle: 'Tungabhadra Riverbank Walk & Coracle Point',
        hiTitle: 'तुंगभद्रा नदी तट भ्रमण एवं कोराकल नौका बिंदु',
        enDescription:
          'Observe traditional bamboo basket coracles along calm river stretches near Chakratirtha when river flow permits.',
        hiDescription:
          'नदी प्रवाह अनुकूल होने पर चक्रतीर्थ के पास पारंपरिक बांस की कोराकल नौकाओं का अवलोकन करें।',
        enSafetyGuidance: 'Use authorized river crossings only and avoid wading during monsoon releases.',
        hiSafetyGuidance: 'केवल अधिकृत घाट से ही पार करें और मानसून जल प्रवाह के समय सावधानी रखें।',
      },
      {
        slug: 'hemakuta-sunrise-heritage-walk',
        experienceKind: 'guided_walk',
        durationMinutes: 90,
        enTitle: 'Hemakuta Hill Dawn Archaeological Walk',
        hiTitle: 'हेमकूट पहाड़ी प्रातःकालीन पुरातत्व भ्रमण',
        enDescription:
          'Traverse pre-Vijayanagara granite shrines overlooking the Virupaksha gopuram and boulder valley.',
        hiDescription:
          'विरुपाक्ष गोपुरम और ग्रेनाइट शिला घाटी के दृश्य वाले पूर्व-विजयनगर मंदिरों की पैदल सैर।',
        enSafetyGuidance: 'Wear gripped walking shoes for smooth granite slopes.',
        hiSafetyGuidance: 'चिकनी ग्रेनाइट चट्टानों के लिए मजबूत पकड़ वाले जूते पहनें।',
      },
    ],
    festivals: [
      {
        slug: 'hampi-utsav',
        typicalMonths: [11, 1],
        enName: 'Hampi Utsav (Vijaya Utsav)',
        hiName: 'हम्पी उत्सव (विजय उत्सव)',
        enSignificance:
          'Cultural festival celebrating Vijayanagara classical music, dance, and illuminated stone heritage.',
        hiSignificance:
          'विजयनगर काल के शास्त्रीय संगीत, नृत्य और प्रस्तर विरासत का सांस्कृतिक उत्सव।',
        enVisitorEtiquette: 'Follow municipal crowd corridors around illuminated monument zones.',
        hiVisitorEtiquette: 'प्रकाशित स्मारक क्षेत्रों में निर्धारित पैदल मार्गों का पालन करें।',
      },
    ],
    cuisines: [
      {
        slug: 'north-karnataka-jolada-rotti-thali',
        courseType: 'thali',
        dietaryClassification: 'vegetarian',
        enDishName: 'North Karnataka Jolada Rotti & Ennegayi',
        hiDishName: 'उत्तर कर्नाटक जोलदा रोटी एवं एन्नेगायी',
        enDescription:
          'Millet flatbread served with stuffed brinjal curry, roasted groundnut chutney, and curd.',
        hiDescription: 'ज्वार की रोटी, भरवाँ बैंगन करी, मूंगफली चटनी और दही के साथ पारंपरिक थाली।',
        enWhereFound: 'Local Khanavali eateries around Hampi Bazaar and Hosapete.',
        hiWhereFound: 'हम्पी बाज़ार और होसापेट के स्थानीय खानाबली भोजनालय।',
      },
    ],
    seasonalWindows: [
      {
        monthStart: 10,
        monthEnd: 2,
        suitability: 'peak',
        enSummary: 'Cool mornings and crisp light across the boulder ruins (18°C–30°C).',
        hiSummary: 'शिलाओं व स्मारकों के भ्रमण हेतु सुहावना मौसम (18°C–30°C)।',
      },
      {
        monthStart: 3,
        monthEnd: 6,
        suitability: 'extreme_weather',
        enSummary: 'High midday heat (36°C–42°C); restrict outdoor exploration to early morning.',
        hiSummary: 'दोपहर में तीव्र गर्मी (36°C–42°C); भ्रमण केवल प्रातःकाल तक सीमित रखें।',
      },
      {
        monthStart: 7,
        monthEnd: 9,
        suitability: 'monsoon_caution',
        enSummary: 'Lush green paddy valleys with swollen Tungabhadra river currents.',
        hiSummary: 'हरियाली से भरी घाटियाँ और तुंगभद्रा नदी का तेज प्रवाह।',
      },
    ],
    relatedSlugs: [
      { targetSlug: 'konark', relationshipType: 'thematic_pair', approxDistanceKm: 1180 },
      { targetSlug: 'alleppey-backwaters', relationshipType: 'recommended_route_next', approxDistanceKm: 750 },
    ],
  },
  {
    slug: 'jaipur',
    stateCode: 'RJ',
    regionSlug: 'thar-and-rann',
    primaryCategorySlug: 'heritage',
    categorySlugs: ['heritage', 'craft', 'museum', 'culinary', 'family'],
    coordinates: { lat: 26.9124, lng: 75.7873 },
    suggestedDaysMin: 2,
    suggestedDaysMax: 4,
    elevationMeters: 431,
    bestSeasonLabelEn: 'October – March (Winter)',
    bestSeasonLabelHi: 'अक्टूबर – मार्च (शीत ऋतु)',
    isHiddenGem: false,
    hasVirtual3D: true,
    cmsStatus: 'published',
    confidenceLevel: 'verified_cross_checked',
    nearestRailwayStation: 'Jaipur Junction (JP)',
    nearestAirport: 'Jaipur International Airport (JAI)',
    heroImageObjectKey: 'safarnama/pilot/jaipur-hero.jpg',
    heroImageUrl: '/images/dest_jaipur_palace_1798546107907.jpg',
    heroAltEn: 'Terracotta-hued facade and ornate arches in Jaipur walled city',
    heroAltHi: 'जयपुर के परकोटे की गेरुआ इमारतें और अलंकृत मेहराब',
    dailyBudgetBenchmarksInr: {
      budget: 2200,
      midrange: 5200,
      comfort: 11500,
      noteEn: 'Indicative per-person estimate covering stay, metro/cab city transit, and meals.',
      noteHi: 'जयपुर में आवास, स्थानीय मेट्रो/कैब परिवहन और भोजन का प्रति व्यक्ति अनुमान।',
    },
    en: {
      name: 'Jaipur',
      tagline: 'Planned 18th-century grid city of astronomical instruments, forts, and crafts',
      overview:
        'Founded in 1727 CE by Maharaja Sawai Jai Singh II, the Walled City of Jaipur and the nearby Jantar Mantar and Amber Fort are UNESCO World Heritage properties celebrated for civic planning and Rajasthani crafts.',
      historySummary:
        'Designed according to classical Vastu-inspired grid proportions with nine chowkris and distinctive terracotta-washed facades.',
      gettingThere:
        'Connected by broad-gauge rail at Jaipur Junction (~3 km from Old City) and domestic/international flights at JAI (~12 km).',
      localEtiquette:
        'Verify official photography rules inside palace courtyards and ask artisans before photographing workshops.',
      accessibilityInfo:
        'Jantar Mantar and City Palace courtyards are mostly level; Amber Fort upper ramparts involve steep stone ramps.',
      safetyNote:
        'Confirm official Rajasthan Tourism / ASI ticket windows before visiting forts and avoid unlicensed touts.',
    },
    hi: {
      name: 'जयपुर',
      tagline: '18वीं शताब्दी का सुनियोजित नगर, खगोलीय वेधशाला, दुर्ग और शिल्प परंपरा',
      overview:
        '1727 ई. में महाराजा सवाई जयसिंह द्वितीय द्वारा स्थापित जयपुर का परकोटा, जंतर मंतर और आमेर दुर्ग यूनेस्को विश्व धरोहर स्थल हैं।',
      historySummary:
        'नौ चौकड़ियों की ग्रिड नगर योजना और गेरुए रंग के अग्रभागों के लिए प्रसिद्ध राजस्थानी विरासत नगर।',
      gettingThere:
        'जयपुर जंक्शन रेलवे स्टेशन और जयपुर अंतरराष्ट्रीय हवाई अड्डे (JAI) से सुगम संपर्क।',
      localEtiquette:
        'महल परिसरों में फोटोग्राफी के आधिकारिक नियमों का पालन करें और शिल्पकारों की अनुमति से ही चित्र लें।',
      accessibilityInfo:
        'जंतर मंतर और सिटी पैलेस के आँगन समतल हैं, जबकि आमेर दुर्ग के ऊपरी भागों में ढलान वाले रैंप हैं।',
      safetyNote:
        'स्मारक प्रवेश टिकट केवल आधिकारिक खिड़कियों या पोर्टल से ही प्राप्त करें।',
    },
    attractions: [
      {
        slug: 'jantar-mantar-jaipur',
        kind: 'museum_cultural_village',
        coordinates: { lat: 26.9248, lng: 75.8246 },
        suggestedDurationMinutes: 90,
        cmsStatus: 'published',
        confidenceLevel: 'verified_cross_checked',
        enName: 'Jantar Mantar Observatory',
        enSummary:
          'Early 18th-century UNESCO astronomical observatory built with 19 monumental masonry instruments.',
        hiName: 'जंतर मंतर वेधशाला',
        hiSummary:
          '18वीं शताब्दी के प्रारंभ में निर्मित यूनेस्को विश्व धरोहर खगोलीय वेधशाला।',
        heritage: {
          dynastyOrPeriod: 'Kachwaha Rajput (Sawai Jai Singh II)',
          constructionEra: '1728–1738 CE',
          unescoStatus: 'world_heritage',
          architecturalStyle: 'Masonry Astronomical Instruments',
        },
      },
      {
        slug: 'amber-fort-jaipur',
        kind: 'heritage_monument',
        coordinates: { lat: 26.9855, lng: 75.8513 },
        suggestedDurationMinutes: 150,
        cmsStatus: 'published',
        confidenceLevel: 'verified_cross_checked',
        enName: 'Amer (Amber) Fort & Maota Lake',
        enSummary:
          'Hill fort overlooking Maota Lake featuring sandstone courtyards, Sheesh Mahal mirrorwork, and stepped waterworks.',
        hiName: 'आमेर दुर्ग एवं मावठा झील',
        hiSummary:
          'मावठा झील के ऊपर स्थित बलुआ पत्थर और संगमरमर जड़ित शीश महल वाला ऐतिहासिक पहाड़ी दुर्ग।',
        heritage: {
          dynastyOrPeriod: 'Kachwaha Dynasty',
          constructionEra: '16th–17th Century CE',
          unescoStatus: 'world_heritage',
          architecturalStyle: 'Rajput-Mughal Fort Architecture',
        },
      },
      {
        slug: 'panna-meena-ka-kund',
        kind: 'heritage_monument',
        coordinates: { lat: 26.9888, lng: 75.8514 },
        suggestedDurationMinutes: 45,
        cmsStatus: 'published',
        confidenceLevel: 'verified_cross_checked',
        enName: 'Panna Meena ka Kund Stepwell',
        enSummary:
          '16th-century symmetrical crisscross stepwell built for community water harvesting near Amer.',
        hiName: 'पन्ना मीना का कुंड बावड़ी',
        hiSummary:
          'आमेर के निकट 16वीं शताब्दी में निर्मित सममित ज्यामितीय सीढ़ियों वाली ऐतिहासिक बावड़ी।',
        heritage: {
          dynastyOrPeriod: 'Kachwaha Period',
          constructionEra: '16th Century CE',
          unescoStatus: 'none',
          architecturalStyle: 'Traditional Rajasthani Baori',
        },
      },
    ],
    experiences: [
      {
        slug: 'sanganer-block-printing-heritage',
        experienceKind: 'craft_workshop',
        durationMinutes: 120,
        enTitle: 'Walled City Crafts & Block Printing Heritage Study',
        hiTitle: 'परकोटा शिल्प एवं ब्लॉक प्रिंटिंग परंपरा अध्ययन',
        enDescription:
          'Explore natural-dye hand-block textile workshops and traditional blue pottery studios around Jaipur.',
        hiDescription:
          'प्राकृतिक रंगों से हाथ की छपाई और नीली मिट्टी के बर्तन (ब्लू पॉटरी) बनाने की परंपरा देखें।',
        enSafetyGuidance: null,
        hiSafetyGuidance: null,
      },
    ],
    festivals: [
      {
        slug: 'makar-sankranti-jaipur',
        typicalMonths: [1],
        enName: 'Makar Sankranti Kite Festival',
        hiName: 'मकर संक्रांति पतंग महोत्सव',
        enSignificance:
          'Mid-January celebration marking winter harvest with daytime sky kites and sesame sweets across Old City terraces.',
        hiSignificance:
          'जनवरी के मध्य में तिल के व्यंजनों और पतंगबाज़ी के साथ मनाया जाने वाला पारंपरिक पर्व।',
        enVisitorEtiquette: 'Use cotton kite string only and respect rooftop safety.',
        hiVisitorEtiquette: 'केवल सूती डोर का उपयोग करें और छतों पर सुरक्षा बनाए रखें।',
      },
    ],
    cuisines: [
      {
        slug: 'dal-baati-churma-jaipur',
        courseType: 'main',
        dietaryClassification: 'vegetarian',
        enDishName: 'Dal Baati Churma & Ghevar',
        hiDishName: 'दाल बाटी चूरमा एवं घेवर',
        enDescription:
          'Baked wheat spheres served with slow-simmered lentils, spiced clarified butter, and sweet crumbled churma.',
        hiDescription: 'सेंकी हुई बाटी, पंचमेल दाल और मीठे चूरमे की पारंपरिक राजस्थानी थाली।',
        enWhereFound: 'Heritage thali dining halls along MI Road and Johari Bazaar.',
        hiWhereFound: 'एमआई रोड और जौहरी बाज़ार के पारंपरिक राजस्थानी भोजनालय।',
      },
    ],
    seasonalWindows: [
      {
        monthStart: 10,
        monthEnd: 3,
        suitability: 'peak',
        enSummary: 'Crisp desert winter ideal for fort walks and evening bazaar exploration.',
        hiSummary: 'दुर्ग भ्रमण और परकोटा बाज़ारों के लिए सुखद शीतकालीन मौसम।',
      },
      {
        monthStart: 4,
        monthEnd: 6,
        suitability: 'extreme_weather',
        enSummary: 'Dry desert heat reaching 40°C+; prioritize early-morning monument visits.',
        hiSummary: 'तीव्र ग्रीष्म ऋतु (40°C+); सुबह के समय भ्रमण उपयुक्त।',
      },
      {
        monthStart: 7,
        monthEnd: 9,
        suitability: 'pleasant',
        enSummary: 'Monsoon showers green the Aravalli hills around Amber and Nahargarh.',
        hiSummary: 'मानसून की फुहारों से आमेर और नाहरगढ़ की अरावली पहाड़ियाँ हरी-भरी रहती हैं।',
      },
    ],
    relatedSlugs: [
      { targetSlug: 'varanasi', relationshipType: 'recommended_route_next', approxDistanceKm: 840 },
    ],
  },
  {
    slug: 'alleppey-backwaters',
    stateCode: 'KL',
    regionSlug: 'coastal-india',
    primaryCategorySlug: 'eco',
    categorySlugs: ['eco', 'wellness', 'rural', 'beach', 'culinary', 'family'],
    coordinates: { lat: 9.4981, lng: 76.3388 },
    suggestedDaysMin: 2,
    suggestedDaysMax: 3,
    elevationMeters: 5,
    bestSeasonLabelEn: 'November – February (Post-Monsoon)',
    bestSeasonLabelHi: 'नवंबर – फ़रवरी (मानसूनोत्तर)',
    isHiddenGem: false,
    hasVirtual3D: false,
    cmsStatus: 'published',
    confidenceLevel: 'verified_cross_checked',
    nearestRailwayStation: 'Alappuzha (ALLP)',
    nearestAirport: 'Cochin International Airport (COK)',
    heroImageObjectKey: 'safarnama/pilot/alleppey-hero.jpg',
    heroImageUrl: '/images/dest_kerala_backwaters_1798546107708.jpg',
    heroAltEn: 'Calm palm-lined backwater canals of Alappuzha in Kerala',
    heroAltHi: 'केरल के अलप्पुझा में नारियल के पेड़ों से घिरी शांत बैकवाटर नहरें',
    dailyBudgetBenchmarksInr: {
      budget: 2400,
      midrange: 5800,
      comfort: 13000,
      noteEn: 'Includes canal ferry/day-cruise benchmarks, homestays, and Kerala coastal meals.',
      noteHi: 'नहर नौका भ्रमण, होमस्टे और केरल तटीय भोजन का प्रति व्यक्ति अनुमान।',
    },
    en: {
      name: 'Alappuzha Backwaters',
      tagline: 'Interconnected coastal lagoons, Kuttanad below-sea-level paddies, and coir villages',
      overview:
        'Alappuzha (Alleppey) anchors Kerala’s Vembanad-Kol wetland system—an intricate network of brackish canals, coconut-fringed village bunds, and slow wooden kettuvallam waterways.',
      historySummary:
        'Historically a thriving Malabar port and coir-weaving center laid out with navigable canals in the 18th century by Raja Kesavadas.',
      gettingThere:
        'Served by Alappuzha Railway Station and Cochin International Airport (~85 km north via NH-66).',
      localEtiquette:
        'Keep noise low along residential canal banks and choose eco-certified water vessels.',
      accessibilityInfo:
        'Public Kerala SWTD ferry jetties have concrete approaches; boarding traditional houseboats requires stepping across narrow planks.',
      safetyNote:
        'Confirm certified life jackets on all canal craft and consult Kerala Tourism advisories during heavy monsoon squalls.',
    },
    hi: {
      name: 'अलप्पुझा बैकवाटर्स',
      tagline: 'नारियल कुंजों से घिरी झीलें, कुट्टनाड के धान के खेत और तटीय जलमार्ग',
      overview:
        'अलप्पुझा (अलेप्पी) केरल की वेम्बनाड आर्द्रभूमि प्रणाली का केंद्र है, जहाँ शांत नहरें, गाँवों के जल-तट और पारंपरिक नौका जीवन एक अनूठा पारिस्थितिक तंत्र बनाते हैं।',
      historySummary:
        '18वीं शताब्दी में राजा केशवदास द्वारा नहरों से सुसज्जित यह ऐतिहासिक मालाबार बंदरगाह और कॉयर उद्योग केंद्र रहा है।',
      gettingThere:
        'अलप्पुझा रेलवे स्टेशन और कोच्चि अंतरराष्ट्रीय हवाई अड्डे (~85 किमी) से सुगम पहुँच।',
      localEtiquette:
        'आवासीय नहर किनारों पर शांति बनाए रखें और पर्यावरण अनुकूल नौकाओं का चयन करें।',
      accessibilityInfo:
        'सार्वजनिक नौका घाट पक्के हैं, किंतु पारंपरिक हाउसबोट में चढ़ने हेतु संकरे तख्तों पर चलना होता है।',
      safetyNote:
        'नौका यात्रा के दौरान जीवनरक्षक जैकेट की उपलब्धता अवश्य जांचें।',
    },
    attractions: [
      {
        slug: 'vembanad-kuttanad-canals',
        kind: 'natural',
        coordinates: { lat: 9.575, lng: 76.415 },
        suggestedDurationMinutes: 180,
        cmsStatus: 'published',
        confidenceLevel: 'verified_cross_checked',
        enName: 'Vembanad Lagoon & Kuttanad Paddy Bunds',
        enSummary:
          'Ramsar-listed coastal wetland and rare agricultural landscape cultivated below sea level.',
        hiName: 'वेम्बनाड झील एवं कुट्टनाड धान क्षेत्र',
        hiSummary:
          'रामसर सूचीबद्ध तटीय आर्द्रभूमि और समुद्र तल से नीचे खेती की अद्वितीय प्रणाली।',
      },
      {
        slug: 'alappuzha-lighthouse-beach',
        kind: 'beach_mountain_adventure',
        coordinates: { lat: 9.4926, lng: 76.3183 },
        suggestedDurationMinutes: 75,
        cmsStatus: 'published',
        confidenceLevel: 'verified_cross_checked',
        enName: 'Alappuzha Maritime Coast & 1862 Lighthouse',
        enSummary:
          'Historic Arabian Sea lighthouse landmark and quiet palm-backed coastline west of town.',
        hiName: 'अलप्पुझा समुद्री तट एवं 1862 प्रकाशस्तंभ',
        hiSummary:
          'अरब सागर के तट पर स्थित 19वीं शताब्दी का ऐतिहासिक प्रकाशस्तंभ और शांत समुद्री किनारा।',
      },
    ],
    experiences: [
      {
        slug: 'swtd-public-canal-ferry',
        experienceKind: 'boat_ferry',
        durationMinutes: 150,
        enTitle: 'State Water Transport Public Canal Journey',
        hiTitle: 'सार्वजनिक नहर नौका यात्रा (SWTD)',
        enDescription:
          'Travel alongside local commuters on Kerala State Water Transport ferries linking Alappuzha to Kottayam or Kainakary.',
        hiDescription:
          'अलप्पुझा से कोट्टायम या कैनाकरी के बीच स्थानीय यात्रियों के साथ राज्य जल परिवहन की किफ़ायती नौका यात्रा।',
        enSafetyGuidance: 'Remain seated while boats dock at narrow village jetties.',
        hiSafetyGuidance: 'घाट पर नाव रुकते समय अपनी सीट पर स्थिर बैठें।',
      },
    ],
    festivals: [
      {
        slug: 'nehru-trophy-boat-race',
        typicalMonths: [8],
        enName: 'Nehru Trophy Vallam Kali (Snake Boat Race)',
        hiName: 'नेहरू ट्रॉफी वल्लम कली (सर्प नौका दौड़)',
        enSignificance:
          'Annual Punnamada Lake tradition featuring 100-foot chundan vallam rowed in rhythmic unison.',
        hiSignificance:
          'पुन्नामाडा झील पर पारंपरिक सौ-फुट लंबी सर्प नौकाओं की ऐतिहासिक सामूहिक दौड़।',
        enVisitorEtiquette: 'Use official spectator pavilions along Punnamada Lake.',
        hiVisitorEtiquette: 'पुन्नामाडा झील पर केवल अधिकृत दर्शक दीर्घा से ही आयोजन देखें।',
      },
    ],
    cuisines: [
      {
        slug: 'kerala-appam-karimeen-sadya',
        courseType: 'main',
        dietaryClassification: 'pescatarian',
        enDishName: 'Appam, Vegetable Stew & Banana-Leaf Sadya',
        hiDishName: 'अप्पम, वेजिटेबल स्टू एवं केले के पत्ते पर सद्या',
        enDescription:
          'Fermented rice-coconut hoppers paired with coconut milk stew or traditional vegetarian sadya.',
        hiDescription: 'नारियल के दूध के स्टू के साथ चावल के अप्पम और पारंपरिक केरल सद्या भोजन।',
        enWhereFound: 'Co-operative toddy-free family kitchens and Alappuzha town cafes.',
        hiWhereFound: 'अलप्पुझा नगर के पारंपरिक पारिवारिक भोजनालय।',
      },
    ],
    seasonalWindows: [
      {
        monthStart: 11,
        monthEnd: 2,
        suitability: 'peak',
        enSummary: 'Dry coastal breeze with lower humidity and clear sunrise over Vembanad.',
        hiSummary: 'न्यूनतम आर्द्रता और शांत झील दृश्यों के लिए सर्वोत्तम समय।',
      },
      {
        monthStart: 6,
        monthEnd: 9,
        suitability: 'pleasant',
        enSummary: 'Monsoon greenery and Ayurvedic wellness season; brief heavy showers occur.',
        hiSummary: 'मानसून हरियाली और आयुर्वेदिक स्वास्थ्य लाभ के लिए प्रसिद्ध मौसम।',
      },
    ],
    relatedSlugs: [
      { targetSlug: 'hampi', relationshipType: 'recommended_route_next', approxDistanceKm: 750 },
    ],
  },
  {
    slug: 'varanasi',
    stateCode: 'UP',
    regionSlug: 'indo-gangetic-plains',
    primaryCategorySlug: 'spiritual',
    categorySlugs: ['spiritual', 'cultural', 'craft', 'culinary', 'heritage'],
    coordinates: { lat: 25.3176, lng: 82.9739 },
    suggestedDaysMin: 2,
    suggestedDaysMax: 3,
    elevationMeters: 81,
    bestSeasonLabelEn: 'November – March (Winter)',
    bestSeasonLabelHi: 'नवंबर – मार्च (शीत ऋतु)',
    isHiddenGem: false,
    hasVirtual3D: true,
    cmsStatus: 'published',
    confidenceLevel: 'verified_cross_checked',
    nearestRailwayStation: 'Varanasi Junction (BSB) / Banaras (BSBS)',
    nearestAirport: 'Lal Bahadur Shastri International Airport (VNS)',
    heroImageObjectKey: 'safarnama/pilot/varanasi-hero.jpg',
    heroImageUrl: '/images/dest_varanasi_ghats_1798546108940.jpg',
    heroAltEn: 'Morning light along the stone riverfront ghats of Varanasi on the Ganga',
    heroAltHi: 'गंगा तट पर वाराणसी के प्रस्तर घाटों का प्रातःकालीन दृश्य',
    dailyBudgetBenchmarksInr: {
      budget: 1700,
      midrange: 4400,
      comfort: 9500,
      noteEn: 'Covers riverfront heritage stays, cycle/auto transit, and local Banarasi meals.',
      noteHi: 'घाट क्षेत्र में आवास, स्थानीय सवारी और बनारसी भोजन का प्रति व्यक्ति अनुमान।',
    },
    en: {
      name: 'Varanasi',
      tagline: 'Historic Ganga riverfront ghats, classical music gharana, and Sarnath heritage',
      overview:
        'An ancient urban and spiritual center along the western crescent bank of the Ganga, paired with the nearby Buddhist archaeological precinct of Sarnath.',
      historySummary:
        'Known historically as Kashi and Banaras, famed for 84 stone ghats, Banarasi handloom silk weaving, and Hindustani classical traditions.',
      gettingThere:
        'Direct rail links into Varanasi Junction / Banaras and flights via Babatpur Airport (~25 km).',
      localEtiquette:
        'Refrain from photographing cremation rituals at Manikarnika and Harishchandra ghats out of respect for families.',
      accessibilityInfo:
        'Old city lanes and riverside steps are narrow and stepped; Namo Ghat offers wider accessible waterfront terraces.',
      safetyNote:
        'Use licensed, life-jacket-equipped river boats and verify weather advisories during monsoon water surges.',
    },
    hi: {
      name: 'वाराणसी',
      tagline: 'गंगा के ऐतिहासिक घाट, शास्त्रीय संगीत परंपरा और सारनाथ की धरोहर',
      overview:
        'गंगा के पश्चिमी तट पर स्थित प्राचीन आध्यात्मिक और सांस्कृतिक नगर, जिसके निकट प्रसिद्ध बौद्ध पुरातात्विक स्थल सारनाथ है।',
      historySummary:
        'काशी और बनारस के नाम से विख्यात यह नगर 84 घाटों की वास्तुकला, बनारसी हथकरघा और शास्त्रीय संगीत का प्रमुख केंद्र है।',
      gettingThere:
        'वाराणसी जंक्शन रेलवे स्टेशन और लाल बहादुर शास्त्री हवाई अड्डे (VNS) से सीधा संपर्क।',
      localEtiquette:
        'मणिकर्णिका और हरिश्चंद्र घाट पर अंत्येष्टि संस्कारों की फोटोग्राफी न करें।',
      accessibilityInfo:
        'प्राचीन गलियाँ संकरी और घाट सीढ़ीदार हैं; नमो घाट पर अधिक सुगम तटवर्ती पथ उपलब्ध हैं।',
      safetyNote:
        'नौका विहार के समय लाइसेंस प्राप्त नाव और लाइफ जैकेट का उपयोग अनिवार्य रूप से करें।',
    },
    attractions: [
      {
        slug: 'sarnath-archaeological-site',
        kind: 'heritage_monument',
        coordinates: { lat: 25.3811, lng: 83.0214 },
        suggestedDurationMinutes: 120,
        cmsStatus: 'published',
        confidenceLevel: 'verified_cross_checked',
        enName: 'Sarnath Archaeological Site & Dhamek Stupa',
        enSummary:
          'Major Buddhist pilgrimage and ASI archaeological complex 10 km north-east of Varanasi.',
        hiName: 'सारनाथ पुरातात्विक स्थल एवं धमेख स्तूप',
        hiSummary:
          'वाराणसी के उत्तर-पूर्व में स्थित प्रमुख बौद्ध तीर्थ एवं भारतीय पुरातत्व सर्वेक्षण स्थल।',
        heritage: {
          dynastyOrPeriod: 'Maurya to Gupta Periods',
          constructionEra: '3rd Century BCE – 6th Century CE',
          unescoStatus: 'tentative',
          architecturalStyle: 'Brick Stupa & Monastic Ruins',
        },
      },
      {
        slug: 'dashashwamedh-assi-ghat-corridor',
        kind: 'spiritual',
        coordinates: { lat: 25.3069, lng: 83.0104 },
        suggestedDurationMinutes: 120,
        cmsStatus: 'published',
        confidenceLevel: 'verified_cross_checked',
        enName: 'Assi to Dashashwamedh Riverfront Ghats',
        enSummary:
          'Continuous pedestrian promenade of carved stone ghats linking morning raga recitals and evening Ganga Aarti.',
        hiName: 'अस्सी से दशाश्वमेध गंगा घाट पथ',
        hiSummary:
          'प्रातःकालीन शास्त्रीय संगीत और सायंकालीन गंगा आरती के लिए प्रसिद्ध ऐतिहासिक घाट श्रृंखला।',
        spiritual: {
          tradition: 'Ganga Riverfront Heritage',
          primaryDeityOrFigure: 'Ganga & Kashi Tradition',
        },
      },
    ],
    experiences: [
      {
        slug: 'banarasi-handloom-weaver-quarters',
        experienceKind: 'craft_workshop',
        durationMinutes: 90,
        enTitle: 'Madanpura & Sarai Mohana Handloom Heritage',
        hiTitle: 'मदनपुरा एवं सराय मोहाना बनारसी हथकरघा अध्ययन',
        enDescription:
          'Learn how jacquard pit-looms weave GI-protected Banarasi brocades and zari textiles.',
        hiDescription:
          'जीआई-संरक्षित बनारसी रेशम और जरी वस्त्रों की पारंपरिक पिट-लूम बुनाई प्रक्रिया जानें।',
        enSafetyGuidance: null,
        hiSafetyGuidance: null,
      },
    ],
    festivals: [
      {
        slug: 'dev-deepawali-varanasi',
        typicalMonths: [11],
        enName: 'Dev Deepawali',
        hiName: 'देव दीपावली',
        enSignificance:
          'Kartik Purnima celebration illuminating all 84 riverfront ghats with earthen oil lamps.',
        hiSignificance:
          'कार्तिक पूर्णिमा पर सभी 84 घाटों पर लाखों मिट्टी के दीपों से प्रकाशित ऐतिहासिक उत्सव।',
        enVisitorEtiquette: 'Arrive early on foot as riverfront streets are pedestrianized.',
        hiVisitorEtiquette: 'घाट मार्ग पैदल होने के कारण समय से पहले पहुंचें।',
      },
    ],
    cuisines: [
      {
        slug: 'banarasi-kachori-malaiyyo',
        courseType: 'snack',
        dietaryClassification: 'vegetarian',
        enDishName: 'Kachori Sabzi, Tamatar Chaat & Winter Malaiyyo',
        hiDishName: 'कचौड़ी सब्ज़ी, टमाटर चाट एवं शीतकालीन मलइयो',
        enDescription:
          'Spiced morning lentil kachoris, tangy spiced tomato chaat, and dew-whipped saffron milk foam in winter.',
        hiDescription:
          'सुबह की गरमागरम कचौड़ी सब्ज़ी, टमाटर चाट और सर्दियों में ओस से तैयार केसरिया मलइयो।',
        enWhereFound: 'Historic stalls near Chowk, Godowlia, and Assi.',
        hiWhereFound: 'चौक, गोदौलिया और अस्सी क्षेत्र के पारंपरिक प्रतिष्ठान।',
      },
    ],
    seasonalWindows: [
      {
        monthStart: 11,
        monthEnd: 3,
        suitability: 'peak',
        enSummary: 'Crisp river mornings ideal for dawn boat walks and heritage lanes.',
        hiSummary: 'प्रातःकालीन घाट भ्रमण और शिल्प गलियों के लिए सुहावना मौसम।',
      },
      {
        monthStart: 7,
        monthEnd: 9,
        suitability: 'monsoon_caution',
        enSummary: 'High Ganga monsoon floodwaters often submerge lower steps; boating may pause.',
        hiSummary: 'मानसून में गंगा जलस्तर बढ़ने से निचले घाट जलमग्न रहते हैं और नौकायन सीमित रहता है।',
      },
    ],
    relatedSlugs: [
      { targetSlug: 'jaipur', relationshipType: 'recommended_route_next', approxDistanceKm: 840 },
    ],
  },
  {
    slug: 'leh-ladakh',
    stateCode: 'LA',
    regionSlug: 'himalayas',
    primaryCategorySlug: 'mountain',
    categorySlugs: ['mountain', 'adventure', 'spiritual', 'eco'],
    coordinates: { lat: 34.1526, lng: 77.5771 },
    suggestedDaysMin: 4,
    suggestedDaysMax: 7,
    elevationMeters: 3524,
    bestSeasonLabelEn: 'June – September (Summer Passes Open)',
    bestSeasonLabelHi: 'जून – सितंबर (ग्रीष्मकालीन मार्ग)',
    isHiddenGem: false,
    hasVirtual3D: false,
    cmsStatus: 'published',
    confidenceLevel: 'verified_cross_checked',
    nearestRailwayStation: 'Jammu Tawi (JAT) / Udhampur (~680 km via highway)',
    nearestAirport: 'Kushok Bakula Rimpochee Airport (IXL)',
    heroImageObjectKey: 'safarnama/pilot/leh-ladakh-hero.jpg',
    heroImageUrl: '/images/dest_ladakh_monastery_1798546109294.jpg',
    heroAltEn: 'High-altitude Tibetan Buddhist monastery perched above sunlit Ladakh mountain valley',
    heroAltHi: 'लद्दाख की ऊँची पर्वत घाटी में स्थित ऐतिहासिक बौद्ध मठ',
    dailyBudgetBenchmarksInr: {
      budget: 2600,
      midrange: 5500,
      comfort: 11000,
      noteEn: 'Includes local homestays, shared highway taxis, permits, and warm Ladakhi meals.',
      noteHi: 'होमस्टे, पहाड़ी टैक्सी, इनर लाइन परमिट और लद्दाखी भोजन का प्रति व्यक्ति अनुमान।',
    },
    en: {
      name: 'Leh-Ladakh',
      tagline: 'Trans-Himalayan cold desert, centuries-old gompas, and high-altitude passes',
      overview:
        'At 3,500+ metres along the upper Indus valley, Ladakh preserves Tibetan Buddhist monastic art, mud-brick architecture, and stark high-altitude lakes.',
      historySummary:
        'Crossroads of historic trans-Himalayan Silk Route caravans and home to 15th–17th century monasteries including Thiksey, Hemis, and Alchi.',
      gettingThere:
        'Year-round flights into Leh Airport (IXL); seasonal road corridors via Srinagar–Kargil and Manali–Atal Tunnel.',
      localEtiquette:
        'Walk clockwise around mani walls and prayer wheels; dress modestly inside active prayer halls and ask before photographing monks.',
      accessibilityInfo:
        'Steep altitude gradients and uneven stone steps prevail across hill monasteries; lower Leh town markets are relatively flat.',
      safetyNote:
        'Mandatory 48-hour acclimatization in Leh (~3,524 m) before crossing passes above 4,000 m; carry reusable water bottles (single-use plastic is restricted).',
    },
    hi: {
      name: 'लेह-लद्दाख',
      tagline: 'ट्रांस-हिमालयी शीत मरुस्थल, प्राचीन बौद्ध मठ और उच्च पर्वतीय दर्रे',
      overview:
        'सिंधु नदी की ऊपरी घाटी में 3,500 मीटर से अधिक ऊँचाई पर स्थित लद्दाख प्राचीन बौद्ध मठों, स्तूपों और उच्च-पर्वतीय झीलों की धरोहर संजोए है।',
      historySummary:
        'ऐतिहासिक रेशम मार्ग का प्रमुख पड़ाव तथा थिकसे, हेमिस और अल्ची जैसे मठों का केंद्र।',
      gettingThere:
        'लेह हवाई अड्डे (IXL) के लिए वर्षभर उड़ानें; ग्रीष्मकाल में श्रीनगर व मनाली से सड़क मार्ग।',
      localEtiquette:
        'मणि दीवारों और प्रार्थना चक्रों की परिक्रमा दक्षिणावर्त करें तथा मठों में मर्यादित व्यवहार रखें।',
      accessibilityInfo:
        'पहाड़ी मठों में खड़ी सीढ़ियाँ और ऊँचाई के कारण चढ़ाई कठिन हो सकती है।',
      safetyNote:
        '4,000 मीटर से ऊपर जाने से पहले लेह में कम से कम 48 घंटे का विश्राम (acclimatization) अनिवार्य है।',
    },
    attractions: [
      {
        slug: 'thiksey-monastery-ladakh',
        kind: 'spiritual',
        coordinates: { lat: 34.0561, lng: 77.6669 },
        suggestedDurationMinutes: 90,
        cmsStatus: 'published',
        confidenceLevel: 'verified_cross_checked',
        enName: 'Thiksey Monastery (Gompa)',
        enSummary:
          'Twelve-storey Gelugpa monastic complex cascading down a rocky ridge above the Indus floodplain.',
        hiName: 'थिकसे मठ (गोम्पा)',
        hiSummary:
          'सिंधु घाटी के ऊपर पहाड़ी पर बारह स्तरों में निर्मित गेलुग्पा परंपरा का भव्य बौद्ध मठ।',
        spiritual: {
          tradition: 'Tibetan Buddhism (Gelugpa)',
          primaryDeityOrFigure: 'Maitreya Buddha',
        },
      },
      {
        slug: 'pangong-tso-lake',
        kind: 'natural',
        coordinates: { lat: 33.7595, lng: 78.6674 },
        suggestedDurationMinutes: 180,
        cmsStatus: 'published',
        confidenceLevel: 'verified_cross_checked',
        enName: 'Pangong Tso High-Altitude Lake',
        enSummary:
          'Endorheic brackish lake at ~4,225 m accessed across the Chang La pass (permit check required).',
        hiName: 'पैंगोंग त्सो झील',
        hiSummary:
          'चांग ला दर्रे के पार ~4,225 मीटर की ऊँचाई पर स्थित रंग बदलती उच्च-पर्वतीय झील।',
      },
    ],
    experiences: [
      {
        slug: 'sham-valley-heritage-monastery-trail',
        experienceKind: 'trek',
        durationMinutes: 240,
        enTitle: 'Lower Indus Valley & Alchi Mural Trail',
        hiTitle: 'निचली सिंधु घाटी एवं अल्ची भित्तिचित्र मार्ग',
        enDescription:
          'Gentle lower-altitude excursion (~3,100 m) ideal for Day 2 acclimatization and 11th-century Kashmiri-style temple art.',
        hiDescription:
          'दूसरे दिन ऊँचाई अनुकूलन के लिए उपयुक्त निचली घाटी यात्रा और 11वीं शताब्दी के भित्तिचित्र दर्शन।',
        enSafetyGuidance: 'Monitor oxygen levels and hydrate regularly during initial 48 hours.',
        hiSafetyGuidance: 'प्रारंभिक 48 घंटों में पर्याप्त पानी पिएँ और थकान होने पर विश्राम करें।',
      },
    ],
    festivals: [
      {
        slug: 'hemis-tsechu',
        typicalMonths: [6, 7],
        enName: 'Hemis Tsechu Festival',
        hiName: 'हेमिस त्सेचु महोत्सव',
        enSignificance:
          'Two-day sacred masked Cham dance festival commemorating Padmasambhava in the courtyard of Hemis Gompa.',
        hiSignificance:
          'हेमिस मठ में गुरु पद्मसंभव को समर्पित पारंपरिक मुखौटा नृत्य (छम) महोत्सव।',
        enVisitorEtiquette: 'Respect courtyard seating boundaries and refrain from flash photography.',
        hiVisitorEtiquette: 'मठ प्रांगण के नियमों का सम्मान करें और फ्लैश फोटोग्राफी से बचें।',
      },
    ],
    cuisines: [
      {
        slug: 'ladakhi-thukpa-skyu-butter-tea',
        courseType: 'main',
        dietaryClassification: 'vegetarian',
        enDishName: 'Skyu, Vegetable Thukpa & Gur-Gur Cha',
        hiDishName: 'स्क्यू, वेज थुकपा एवं गुर-गुर चाय',
        enDescription:
          'Hand-pinched wheat pasta stew simmered with root vegetables alongside salted yak-butter tea.',
        hiDescription: 'सर्द मौसम के लिए पौष्टिक सूप-युक्त स्क्यू और पारंपरिक नमकीन मक्खन चाय।',
        enWhereFound: 'Community women-run cafes in Leh Main Bazaar and homestays.',
        hiWhereFound: 'लेह मुख्य बाज़ार के सामुदायिक कैफे और पारंपरिक होमस्टे।',
      },
    ],
    seasonalWindows: [
      {
        monthStart: 6,
        monthEnd: 9,
        suitability: 'peak',
        enSummary: 'High mountain passes open; crisp daytime sun and clear starry nights.',
        hiSummary: 'पर्वतीय दर्रे खुले रहते हैं; दिन में धूप और सुगम यात्रा स्थितियाँ।',
      },
      {
        monthStart: 11,
        monthEnd: 3,
        suitability: 'extreme_weather',
        enSummary: 'Sub-zero winter temperatures (-15°C to 0°C); road passes closed to Leh.',
        hiSummary: 'कड़ाके की ठंड (-15°C से 0°C); सड़क मार्ग शीतकाल में बंद रहते हैं।',
      },
    ],
    relatedSlugs: [],
  },
  {
    slug: 'cherrapunji-sohra',
    stateCode: 'ML',
    regionSlug: 'northeast-hills',
    primaryCategorySlug: 'eco',
    categorySlugs: ['eco', 'nature', 'adventure', 'rural', 'mountain'].filter((s) =>
      ['eco', 'adventure', 'rural', 'mountain'].includes(s),
    ),
    coordinates: { lat: 25.2702, lng: 91.7323 },
    suggestedDaysMin: 2,
    suggestedDaysMax: 3,
    elevationMeters: 1484,
    bestSeasonLabelEn: 'October – April (Post-Monsoon & Spring)',
    bestSeasonLabelHi: 'अक्टूबर – अप्रैल (मानसूनोत्तर एवं वसंत)',
    isHiddenGem: true,
    hasVirtual3D: false,
    cmsStatus: 'published',
    confidenceLevel: 'verified_cross_checked',
    nearestRailwayStation: 'Guwahati Junction (GHY)',
    nearestAirport: 'Shillong Airport Umroi (SHL) / Guwahati (GAU)',
    heroImageObjectKey: 'safarnama/pilot/sohra-hero.jpg',
    heroImageUrl: '/images/dest_meghalaya_bridges_1798548755994.jpg',
    heroAltEn: 'Woven living root bridge spanning misty emerald forest stream in Meghalaya',
    heroAltHi: 'मेघालय के हरे जंगलों में धुंध भरी धारा पर जीवित जड़ पुल',
    dailyBudgetBenchmarksInr: {
      budget: 2000,
      midrange: 4600,
      comfort: 9000,
      noteEn: 'Covers Khasi community homestays, local shared cabs from Shillong, and trail fees.',
      noteHi: 'खासी सामुदायिक होमस्टे, शिलांग से स्थानीय टैक्सी और ट्रेक शुल्क का अनुमान।',
    },
    en: {
      name: 'Cherrapunji (Sohra)',
      tagline: 'Khasi Hills cloud plateau, limestone karst caves, and living root bio-engineering',
      overview:
        'Perched on the southern edge of the Meghalaya plateau overlooking the Bangladesh plains, Sohra showcases Khasi community-guided Ficus elastica living root bridges and dramatic canyon waterfalls.',
      historySummary:
        'Indigenous Khasi communities developed living root bridges over centuries by training aerial fig roots across monsoon streams—a UNESCO Tentative cultural landscape.',
      gettingThere:
        'Roughly 55 km south of Shillong (~2 hrs by road) and ~150 km from Guwahati rail/air hub.',
      localEtiquette:
        'Walk single-file on living root bridges without carving or hanging weight on young tendrils; carry out all trail waste.',
      accessibilityInfo:
        'Reaching Double Decker Root Bridge in Nongriat involves ~3,500 steep stone steps; plateau viewpoints like Nohkalikai have paved roadside access.',
      safetyNote:
        'Stone steps become slick in mist and rain; carry waterproof layers and hire local Khasi community guides for cave trails.',
    },
    hi: {
      name: 'चेरापूंजी (सोहरा)',
      tagline: 'खासी पहाड़ियों का मेघ-पठार, चूना पत्थर गुफाएँ और जीवित जड़ पुल',
      overview:
        'मेघालय पठार के दक्षिणी किनारे पर स्थित सोहरा (चेरापूंजी) खासी समुदायों द्वारा विकसित जीवित रबर-अंजीर की जड़ों के पुलों और गहरे झरनों के लिए विख्यात है।',
      historySummary:
        'सदियों से खासी ग्रामीणों ने मानसूनी धाराओं के पार जीवित जड़ों को बुनकर टिकाऊ पुल तैयार किए हैं।',
      gettingThere:
        'शिलांग से लगभग 55 किमी दक्षिण (~2 घंटे सड़क मार्ग) और गुवाहाटी से ~150 किमी।',
      localEtiquette:
        'जीवित जड़ पुलों पर पंक्तिबद्ध चलें, कोमल जड़ों को नुकसान न पहुँचाएँ और कचरा वापस साथ ले जाएँ।',
      accessibilityInfo:
        'नोंगरियाट पुल तक लगभग 3,500 सीढ़ियाँ हैं; नोहकलिकाई व्यूपॉइंट तक पक्की सड़क जाती है।',
      safetyNote:
        'कोहरे और वर्षा में सीढ़ियाँ फिसलन भरी होती हैं; गुफा भ्रमण में स्थानीय गाइड की सहायता लें।',
    },
    attractions: [
      {
        slug: 'nongriat-living-root-bridges',
        kind: 'natural',
        coordinates: { lat: 25.2519, lng: 91.6716 },
        suggestedDurationMinutes: 240,
        cmsStatus: 'published',
        confidenceLevel: 'verified_cross_checked',
        enName: 'Nongriat Double-Decker Living Root Bridge',
        enSummary:
          'Community-stewarded two-tier Ficus elastica bio-bridge set deep inside the Tyrna valley forest.',
        hiName: 'नोंगरियाट दो-मंजिला जीवित जड़ पुल',
        hiSummary:
          'तिर्ना घाटी के घने जंगल में समुदाय द्वारा संरक्षित दो-मंजिला जीवित जड़ पुल।',
      },
      {
        slug: 'nohkalikai-falls-sohra',
        kind: 'viewpoint_poi',
        coordinates: { lat: 25.2756, lng: 91.6869 },
        suggestedDurationMinutes: 60,
        cmsStatus: 'published',
        confidenceLevel: 'verified_cross_checked',
        enName: 'Nohkalikai Waterfall & Plateau Rim',
        enSummary:
          'India’s tallest plunge waterfall dropping ~340 metres from the forested Sohra escarpment.',
        hiName: 'नोहकलिकाई जलप्रपात',
        hiSummary:
          'सोहरा पठार से लगभग 340 मीटर नीचे गिरने वाला भारत का सबसे ऊँचा झरना।',
      },
    ],
    experiences: [
      {
        slug: 'mawmluh-arwah-karst-walk',
        experienceKind: 'trek',
        durationMinutes: 90,
        enTitle: 'Arwah Limestone Fossil & Cave Trail',
        hiTitle: 'अरवाह चूना पत्थर जीवाश्म एवं गुफा पथ',
        enDescription:
          'Paved cliffside trail revealing marine fossils and illuminated limestone passages above misty valleys.',
        hiDescription:
          'समुद्री जीवाश्मों और चूना पत्थर की प्राकृतिक संरचनाओं को दर्शाता सुगम पहाड़ी मार्ग।',
        enSafetyGuidance: 'Remain on lit boardwalk paths inside limestone caverns.',
        hiSafetyGuidance: 'गुफा के भीतर प्रकाशयुक्त निर्धारित मार्ग पर ही चलें।',
      },
    ],
    festivals: [
      {
        slug: 'shad-suk-mynsiem-khasi',
        typicalMonths: [4],
        enName: 'Shad Suk Mynsiem (Spring Thanksgiving)',
        hiName: 'शाद सुक मिन्सीम (वसंत उत्सव)',
        enSignificance:
          'Traditional Khasi spring thanksgiving ceremony with handloom attire, drums, and ceremonial dances.',
        hiSignificance:
          'खासी समुदाय का पारंपरिक वसंत धन्यवाद उत्सव, लोक वाद्य और पारंपरिक परिधानों के साथ।',
        enVisitorEtiquette: 'Observe gracefully from designated public perimeter areas.',
        hiVisitorEtiquette: 'निर्धारित दर्शक क्षेत्र से ही सांस्कृतिक नृत्य का आनंद लें।',
      },
    ],
    cuisines: [
      {
        slug: 'khasi-jadoh-dohneiiong',
        courseType: 'main',
        dietaryClassification: 'mixed',
        enDishName: 'Jadoh, Tungrymbai & Sohra Red Rice Meal',
        hiDishName: 'जादोह, तुंगरिमबाई एवं सोहरा लाल चावल भोजन',
        enDescription:
          'Aromatic Khasi hill red rice prepared with local spices, fermented soybean paste, and bamboo-shoot pickles.',
        hiDescription:
          'स्थानीय मसालों, किण्वित सोयाबीन पेस्ट और बांस के अचार के साथ पकाया सुगंधित खासी लाल चावल।',
        enWhereFound: 'Village stalls in Sohra Market and Tyrna.',
        hiWhereFound: 'सोहरा बाज़ार और तिर्ना के स्थानीय पारंपरिक भोजनालय।',
      },
    ],
    seasonalWindows: [
      {
        monthStart: 10,
        monthEnd: 4,
        suitability: 'peak',
        enSummary: 'Clear canyon views and steady waterfall flows ideal for trekking.',
        hiSummary: 'स्पष्ट दृश्य और ट्रेकिंग के लिए आदर्श मानसूनोत्तर मौसम।',
      },
      {
        monthStart: 6,
        monthEnd: 9,
        suitability: 'monsoon_caution',
        enSummary: 'World-record monsoon downpours and dense fog; expect sudden trail closures.',
        hiSummary: 'अत्यधिक मानसूनी वर्षा और घना कोहरा; कई पैदल मार्ग अस्थायी रूप से बंद हो सकते हैं।',
      },
    ],
    relatedSlugs: [],
  },
  {
    slug: 'konark',
    stateCode: 'OD',
    regionSlug: 'coastal-india',
    primaryCategorySlug: 'heritage',
    categorySlugs: ['heritage', 'cultural', 'beach', 'craft'],
    coordinates: { lat: 19.8876, lng: 86.0945 },
    suggestedDaysMin: 1,
    suggestedDaysMax: 2,
    elevationMeters: 12,
    bestSeasonLabelEn: 'October – March (Winter)',
    bestSeasonLabelHi: 'अक्टूबर – मार्च (शीत ऋतु)',
    isHiddenGem: true,
    hasVirtual3D: true,
    cmsStatus: 'published',
    confidenceLevel: 'verified_cross_checked',
    nearestRailwayStation: 'Puri (PURI) / Bhubaneswar (BBS)',
    nearestAirport: 'Biju Patnaik International Airport (BBI)',
    heroImageObjectKey: 'safarnama/pilot/konark-hero.jpg',
    heroImageUrl: '/images/dest_konark_heritage_1798548756501.jpg',
    heroAltEn: 'Intricately carved sandstone chariot wheel of Konark Sun Temple in Odisha',
    heroAltHi: 'ओडिशा के कोणार्क सूर्य मंदिर का नक्काशीदार प्रस्तर रथ चक्र',
    dailyBudgetBenchmarksInr: {
      budget: 1800,
      midrange: 4100,
      comfort: 8200,
      noteEn: 'Covers coastal stay along Puri-Konark Marine Drive, buses/cabs, and Odia meals.',
      noteHi: 'पुरी-कोणार्क मार्ग पर आवास, स्थानीय परिवहन और ओड़िया भोजन का अनुमान।',
    },
    en: {
      name: 'Konark',
      tagline: '13th-century Kalinga sandstone Sun Chariot & Raghurajpur artisan coast',
      overview:
        'Facing the Bay of Bengal, the UNESCO World Heritage Konark Sun Temple was conceived by Eastern Ganga King Narasimhadeva I as a monumental 24-wheeled stone chariot of Surya.',
      historySummary:
        'Built around 1250 CE in Kalinga architectural style; conserved today by the Archaeological Survey of India alongside the adjacent Archaeological Museum.',
      gettingThere:
        'Located 35 km east of Puri along the Konark Marine Drive and ~65 km from Bhubaneswar Airport.',
      localEtiquette:
        'Do not climb onto carved wheel spokes or plinth friezes; purchase authentic Pattachitra scrolls directly from artisan villages.',
      accessibilityInfo:
        'Flat, paved garden walkways surround the Jagamohana pavilion with wheelchair-accessible entry gates.',
      safetyNote:
        'Bay of Bengal currents along Chandrabhaga coast can be strong; swim only where lifeguards are posted.',
    },
    hi: {
      name: 'कोणार्क',
      tagline: '13वीं शताब्दी का कलिंग सूर्य रथ मंदिर एवं रघुराजपुर शिल्प तट',
      overview:
        'बंगाल की खाड़ी के तट पर स्थित यूनेस्को विश्व धरोहर कोणार्क सूर्य मंदिर 13वीं शताब्दी में गंग वंश के राजा नरसिंहदेव प्रथम द्वारा 24 विशाल प्रस्तर पहियों वाले सूर्य रथ के रूप में निर्मित किया गया था।',
      historySummary:
        'लगभग 1250 ई. में कलिंग शैली में निर्मित; आज भारतीय पुरातत्व सर्वेक्षण (ASI) द्वारा संरक्षित।',
      gettingThere:
        'पुरी से मरीन ड्राइव मार्ग द्वारा 35 किमी और भुवनेश्वर हवाई अड्डे से ~65 किमी।',
      localEtiquette:
        'नक्काशीदार रथ चक्रों और मूर्तियों को न छुएँ; रघुराजपुर के कलाकारों से सीधे पट्टचित्र कलाकृतियां लें।',
      accessibilityInfo:
        'जगमोहन मंडप के चारों ओर समतल उद्यान पथ और सुगम प्रवेश द्वार उपलब्ध हैं।',
      safetyNote:
        'चंद्रभागा तट पर समुद्री लहरें तेज हो सकती हैं; तटरक्षक निर्देशों का पालन करें।',
    },
    attractions: [
      {
        slug: 'konark-sun-temple',
        kind: 'heritage_monument',
        coordinates: { lat: 19.8876, lng: 86.0945 },
        suggestedDurationMinutes: 120,
        cmsStatus: 'published',
        confidenceLevel: 'verified_cross_checked',
        enName: 'Konark Sun Temple (Surya Deula)',
        enSummary:
          'UNESCO Kalinga temple monument famous for its 12 pairs of intricately carved sandstone chariot wheels.',
        hiName: 'कोणार्क सूर्य मंदिर',
        hiSummary:
          '24 नक्काशीदार बलुआ पत्थर के चक्रों और कलिंग शिल्प के लिए प्रसिद्ध यूनेस्को विश्व धरोहर।',
        heritage: {
          dynastyOrPeriod: 'Eastern Ganga Dynasty (Narasimhadeva I)',
          constructionEra: 'c. 1250 CE',
          unescoStatus: 'world_heritage',
          architecturalStyle: 'Kalinga (Rekha & Pidha Deula)',
        },
      },
      {
        slug: 'chandrabhaga-marine-coast',
        kind: 'beach_mountain_adventure',
        coordinates: { lat: 19.8665, lng: 86.1137 },
        suggestedDurationMinutes: 60,
        cmsStatus: 'published',
        confidenceLevel: 'verified_cross_checked',
        enName: 'Chandrabhaga Coast & Marine Drive',
        enSummary:
          'Clean coastal stretch east of Konark known for sunrise views over the Bay of Bengal.',
        hiName: 'चंद्रभागा समुद्री तट एवं मरीन ड्राइव',
        hiSummary:
          'बंगाल की खाड़ी में सूर्योदय के दृश्यों के लिए प्रसिद्ध स्वच्छ तटीय क्षेत्र।',
      },
    ],
    experiences: [
      {
        slug: 'raghurajpur-pattachitra-heritage-visit',
        experienceKind: 'craft_workshop',
        durationMinutes: 120,
        enTitle: 'Raghurajpur Heritage Craft Village Walk',
        hiTitle: 'रघुराजपुर विरासत शिल्प ग्राम भ्रमण',
        enDescription:
          'Visit Odisha’s living artisan village between Puri and Konark specializing in palm-leaf etching and Pattachitra scroll painting.',
        hiDescription:
          'पुरी-कोणार्क मार्ग पर पट्टचित्र और ताड़पत्र नक्काशी करने वाले पारंपरिक कलाकारों का गाँव देखें।',
        enSafetyGuidance: null,
        hiSafetyGuidance: null,
      },
    ],
    festivals: [
      {
        slug: 'konark-dance-festival',
        typicalMonths: [12],
        enName: 'Konark Classical Dance & Sand Art Festival',
        hiName: 'कोणार्क शास्त्रीय नृत्य एवं रेत कला महोत्सव',
        enSignificance:
          'December open-air classical Odissi, Bharatanatyam, and Kathak festival against the illuminated Sun Temple.',
        hiSignificance:
          'दिसंबर में सूर्य मंदिर की पृष्ठभूमि में आयोजित ओडिसी व अन्य शास्त्रीय नृत्यों का उत्सव।',
        enVisitorEtiquette: 'Check Odisha Tourism pass guidelines prior to evening shows.',
        hiVisitorEtiquette: 'संध्याकालीन कार्यक्रम हेतु ओडिशा पर्यटन पास निर्देश पहले जांचें।',
      },
    ],
    cuisines: [
      {
        slug: 'odia-dalma-chhena-poda',
        courseType: 'dessert',
        dietaryClassification: 'vegetarian',
        enDishName: 'Odia Dalma & Caramelized Chhena Poda',
        hiDishName: 'ओड़िया डालमा एवं छैना पोड़ा',
        enDescription:
          'Lentil-vegetable stew tempered with roasted cumin and traditional baked cottage cheese dessert wrapped in sal leaves.',
        hiDescription: 'भुने जीरे से तड़की डालमा और साल के पत्तों में सिका पारंपरिक छैना पोड़ा।',
        enWhereFound: 'Puri-Konark heritage kitchens and OTDC Panthanivas outlets.',
        hiWhereFound: 'पुरी-कोणार्क के पारंपरिक भोजनालय एवं ओडिशा पर्यटन पंथनिवास।',
      },
    ],
    seasonalWindows: [
      {
        monthStart: 10,
        monthEnd: 3,
        suitability: 'peak',
        enSummary: 'Mild coastal breeze and winter festival season along the Bay of Bengal.',
        hiSummary: 'सुखद तटीय बयार और कोणार्क नृत्य महोत्सव का सर्वोत्तम समय।',
      },
      {
        monthStart: 5,
        monthEnd: 9,
        suitability: 'monsoon_caution',
        enSummary: 'Humid coastal summers and Bay of Bengal cyclonic rainfall alerts.',
        hiSummary: 'तटीय उमस और बंगाल की खाड़ी में मानसूनी वर्षा व चक्रवात सावधानी।',
      },
    ],
    relatedSlugs: [
      { targetSlug: 'hampi', relationshipType: 'thematic_pair', approxDistanceKm: 1180 },
    ],
  },
  {
    slug: 'kaziranga',
    stateCode: 'AS',
    regionSlug: 'northeast-hills',
    primaryCategorySlug: 'wildlife',
    categorySlugs: ['wildlife', 'eco'],
    coordinates: { lat: 26.5775, lng: 93.1711 },
    suggestedDaysMin: 2,
    suggestedDaysMax: 3,
    elevationMeters: 65,
    bestSeasonLabelEn: 'November – April (Park Open)',
    bestSeasonLabelHi: 'नवंबर – अप्रैल (पार्क खुला)',
    isHiddenGem: false,
    hasVirtual3D: false,
    cmsStatus: 'draft',
    confidenceLevel: 'preliminary',
    nearestRailwayStation: 'Furkating Junction (FKG)',
    nearestAirport: 'Jorhat (JRH) / Guwahati (GAU)',
    heroImageObjectKey: 'safarnama/pilot/kaziranga-draft.jpg',
    heroImageUrl: '/images/dest_kaziranga_wildlife_1798548756197.jpg',
    heroAltEn: 'Draft ecological preview of tall alluvial grasslands and wetlands in Assam',
    heroAltHi: 'असम के ऊँचे घास के मैदानों और आर्द्रभूमि का प्रारूप दृश्य',
    dailyBudgetBenchmarksInr: {
      budget: 2300,
      midrange: 5200,
      comfort: 10500,
      noteEn: 'Draft estimate pending Assam Forest Department seasonal tariff verification.',
      noteHi: 'असम वन विभाग के मौसमी शुल्क सत्यापन से पूर्व का प्रारूप अनुमान।',
    },
    en: {
      name: 'Kaziranga National Park',
      tagline: 'Brahmaputra floodplain wetlands and one-horned rhinoceros sanctuary (Draft)',
      overview:
        'Editorial draft awaiting final seasonal zone verification with Assam Forest Department before public release.',
      historySummary: 'UNESCO World Natural Heritage site in Assam.',
      gettingThere: 'Located along NH-715 between Guwahati and Jorhat.',
      localEtiquette: 'Follow forest range convoy discipline and zero-litter rules.',
      accessibilityInfo: 'Jeep safaris operate across designated forest ranges.',
      safetyNote: 'Park ranges close annually during Brahmaputra monsoon floods.',
    },
    hi: {
      name: 'काजीरंगा राष्ट्रीय उद्यान',
      tagline: 'ब्रह्मपुत्र बाढ़ क्षेत्र और एक सींग वाले गैंडे का अभयारण्य (प्रारूप)',
      overview:
        'असम वन विभाग के साथ मौसमी क्षेत्र सत्यापन के उपरांत प्रकाशन हेतु संपादकीय प्रारूप।',
      historySummary: 'असम में स्थित यूनेस्को विश्व प्राकृतिक धरोहर स्थल।',
      gettingThere: 'गुवाहाटी और जोरहाट के मध्य NH-715 पर स्थित।',
      localEtiquette: 'वन रेंज नियमों और शून्य-कचरा नीति का पालन करें।',
      accessibilityInfo: 'निर्धारित वन रेंजों में जीप सफारी संचालित होती है।',
      safetyNote: 'ब्रह्मपुत्र मानसून बाढ़ के दौरान उद्यान प्रतिवर्ष बंद रहता है।',
    },
    attractions: [
      {
        slug: 'kohora-central-range-kaziranga',
        kind: 'wildlife_protected',
        coordinates: { lat: 26.583, lng: 93.404 },
        suggestedDurationMinutes: 180,
        cmsStatus: 'draft',
        confidenceLevel: 'preliminary',
        enName: 'Kohora Central Range',
        enSummary: 'Central grassland safari range (draft pending seasonal verification).',
        hiName: 'कोहोरा मध्य रेंज',
        hiSummary: 'मध्य घास मैदान सफारी रेंज (मौसमी सत्यापन लंबित प्रारूप)।',
        wildlife: {
          designation: 'national_park',
          flagshipSpeciesEn: 'Indian One-Horned Rhinoceros, Wild Water Buffalo',
          flagshipSpeciesHi: 'भारतीय एक सींग वाला गैंडा, जंगली जल भैंस',
          safariBookingAuthority: 'Assam Forest Department (Official Range Counters)',
        },
      },
    ],
    experiences: [],
    festivals: [],
    cuisines: [],
    seasonalWindows: [
      {
        monthStart: 5,
        monthEnd: 10,
        suitability: 'closed',
        enSummary: 'Closed during monsoon flood season.',
        hiSummary: 'मानसून बाढ़ के दौरान बंद रहता है।',
      },
    ],
    relatedSlugs: [],
  },
];

