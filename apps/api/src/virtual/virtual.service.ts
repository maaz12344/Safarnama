import { Injectable } from '@nestjs/common';
import type { ArReconstructionDto, VirtualSceneDto } from '@safarnama/shared-types';

const VIRTUAL_SCENES: VirtualSceneDto[] = [
  {
    id: 'scene-hampi-vittala',
    slug: 'hampi-vittala-courtyard',
    destinationSlug: 'hampi',
    titleEn: 'Vittala Temple & Stone Chariot Courtyard',
    titleHi: 'विट्ठल मंदिर एवं पाषाण रथ प्रांगण',
    locationLabelEn: 'Hampi UNESCO World Heritage Site · Karnataka',
    locationLabelHi: 'हम्पी यूनेस्को विश्व धरोहर स्थल · कर्नाटक',
    availableModalities: ['photo_360', 'interactive_3d', 'webxr_vr', 'external_headset'],
    activeModalityDefault: 'photo_360',
    panoramaImageUrl: '/images/panoramas/hampi-360.jpg',
    video360Available: false,
    video360NoteEn:
      'Licensed 360-degree equirectangular video is not yet published for Hampi; Safarnama never disguises static panoramas as 360 video.',
    video360NoteHi:
      'हम्पी के लिए लाइसेंस-प्राप्त 360-डिग्री वीडियो अभी प्रकाशित नहीं है; सफ़रनामा स्थिर पैनोरमा को वीडियो के रूप में प्रस्तुत नहीं करता।',
    archetype3d: 'hampi_chariot',
    creatorAttribution: 'Safarnama Digital Heritage Archive',
    licenseCode: 'CC-BY-4.0',
    mediaDisclosureEn:
      'Dual-modality study view: (1) Panoramic Courtyard Plate mapped onto an interactive equirectangular sphere, and (2) Procedural Three.js Granite Monument Reconstruction. Neither is a substitute for on-site LiDAR conservation.',
    mediaDisclosureHi:
      'दोहरा अध्ययन दृश्य: (1) इंटरैक्टिव पैनोरमिक स्फीयर पर मानचित्रित प्रांगण प्लेट, और (2) थ्री-जेएस ग्रेनाइट स्मारक 3D पुनर्निर्माण।',
    audioGuideEn:
      'You are standing inside the sixteenth-century Vittala courtyard in Vijayanagara. Carved from grey-gold local granite, the Garuda Shrine stone chariot and the resonant musical pillars of the Mahamandapa anchor the sacred east-west axis.',
    audioGuideHi:
      'आप सोलहवीं सदी के विजयनगर स्थित विट्ठल मंदिर प्रांगण में खड़े हैं। स्थानीय ग्रेनाइट से निर्मित गरुड़ पाषाण रथ और संगीतमय स्तंभों वाला महामंडप इस प्रांगण की मुख्य धुरी हैं।',
    externalHeadsetNoteEn:
      'WebXR immersive-vr is enabled automatically only when navigator.xr detects an active VR headset runtime (e.g. Meta Quest Browser or SteamVR). Standalone mobile screens use touch 360° + 3D inspect mode.',
    externalHeadsetNoteHi:
      'WebXR VR केवल तभी सक्रिय होता है जब ब्राउज़र वास्तविक VR हेडसेट हार्डवेयर की पुष्टि करे; अन्य डिवाइस 360° और 3D निरीक्षण मोड का उपयोग करते हैं।',
    hotspots: [
      {
        id: 'hs-hampi-chariot',
        yawDeg: 0,
        pitchDeg: -5,
        position3d: [0, 1.35, 0],
        titleEn: 'Garuda Stone Chariot Core',
        titleHi: 'गरुड़ पाषाण रथ केंद्र',
        detailEn:
          'Built during Krishnadevaraya’s reign to house Garuda facing the Vittala sanctum; modular granite blocks are joined with tongue-and-groove precision.',
        detailHi:
          'कृष्णदेवराय के शासनकाल में निर्मित गरुड़ मंदिर; इसके ग्रेनाइट खंड सटीक जोड़ तकनीक से स्थापित हैं।',
        verificationTag: 'verified_history',
      },
      {
        id: 'hs-hampi-wheels',
        yawDeg: 35,
        pitchDeg: -14,
        position3d: [1.35, 0.55, 0.65],
        titleEn: 'Lotus-Spoked Granite Wheels',
        titleHi: 'कमल-अरा युक्त ग्रेनाइट पहिये',
        detailEn:
          'Four sculpted wheels frame the chariot plinth; ASI conservation notes modern stone stabilization wedges beneath the rims.',
        detailHi:
          'चार नक्काशीदार पहिये रथ पीठिका के दोनों ओर स्थित हैं; ASI द्वारा संरक्षण हेतु इन्हें स्थिर किया गया है।',
        verificationTag: 'architectural_observation',
      },
      {
        id: 'hs-hampi-mandapa',
        yawDeg: -55,
        pitchDeg: 4,
        position3d: [-1.5, 1.8, -0.8],
        titleEn: 'Musical Pillar Alignment',
        titleHi: 'संगीतमय स्तंभ विन्यास',
        detailEn:
          'The Ranga Mandapa features 56 colonnette pillars; visitors are asked not to strike stone surfaces to preserve acoustic integrity.',
        detailHi:
          'रंग मंडप में 56 संगीतमय उप-स्तंभ हैं; संरक्षण हेतु आगंतुकों से स्तंभों को न थपथपाने का अनुरोध किया जाता है।',
        verificationTag: 'visitor_advisory',
      },
    ],
  },
  {
    id: 'scene-konark-jagamohana',
    slug: 'konark-sun-temple-courtyard',
    destinationSlug: 'konark',
    titleEn: 'Konark Surya Temple & Chariot Plinth',
    titleHi: 'कोणार्क सूर्य मंदिर एवं रथ पीठिका',
    locationLabelEn: 'Konark UNESCO Monument · Puri Coast, Odisha',
    locationLabelHi: 'कोणार्क यूनेस्को स्मारक · पुरी तट, ओडिशा',
    availableModalities: ['photo_360', 'interactive_3d', 'webxr_vr', 'external_headset'],
    activeModalityDefault: 'photo_360',
    panoramaImageUrl: '/images/panoramas/konark-360.jpg',
    video360Available: false,
    video360NoteEn:
      'Licensed 360-degree equirectangular video is pending coastal ASI aerial clearance.',
    video360NoteHi:
      'तटीय ASI अनुमति प्रतीक्षारत होने के कारण 360° वीडियो अभी उपलब्ध नहीं है।',
    archetype3d: 'konark_temple',
    creatorAttribution: 'Safarnama Kalinga Heritage Study',
    licenseCode: 'CC-BY-4.0',
    mediaDisclosureEn:
      'Combines an archival panoramic study plate with an interactive 3D Kalinga stepped pidha massing model clearly separating the extant Jagamohana from the fallen main sanctum.',
    mediaDisclosureHi:
      'यह दृश्य एक अभिलेखीय पैनोरमिक प्लेट को संवादात्मक 3D कलिंग पिढा मॉडल के साथ जोड़ता है।',
    audioGuideEn:
      'Conceived in the thirteenth century under Narasimhadeva I, the Konark Sun Temple renders Surya’s cosmic chariot in weathered khondalite sandstone, ringed by twenty-four sculpted sundial wheels along its high platform.',
    audioGuideHi:
      'नरसिंहदेव प्रथम के काल में तेरहवीं सदी में निर्मित कोणार्क सूर्य मंदिर सूर्य देव के ब्रह्मांडीय रथ का रूप है, जिसके चारों ओर चौबीस नक्काशीदार धूपघड़ी पहिये बने हैं।',
    externalHeadsetNoteEn:
      'Hardware WebXR VR activates only on compliant headset browsers; standard screens use full keyboard/touch 360° + 3D orbit controls.',
    externalHeadsetNoteHi:
      'WebXR VR केवल समर्थित हेडसेट ब्राउज़र पर सक्रिय होता है; सामान्य स्क्रीन पर कीबोर्ड एवं स्पर्श 360°/3D नियंत्रण उपलब्ध हैं।',
    hotspots: [
      {
        id: 'hs-konark-wheels',
        yawDeg: 18,
        pitchDeg: -10,
        position3d: [1.45, 0.72, 0.9],
        titleEn: '24 Sundial Chariot Wheels',
        titleHi: '24 धूपघड़ी रथ चक्र',
        detailEn:
          'Twelve pairs of eight-spoked khondalite wheels aligned to cast shadow-time readings across beaded medallions.',
        detailHi:
          'आठ मुख्य अरों वाले बारह जोड़ी चक्र जो सूर्य की छाया से समय दर्शाते हैं।',
        verificationTag: 'verified_history',
      },
      {
        id: 'hs-konark-pidha',
        yawDeg: -12,
        pitchDeg: 14,
        position3d: [0, 2.3, 0],
        titleEn: 'Jagamohana Stepped Pidha Tiers',
        titleHi: 'जगमोहन की सीढ़ीदार पिढा संरचना',
        detailEn:
          'Three horizontal cornice tiers topped by an amalaka crown; interior filled with sand by colonial-era engineers in 1903 for stability.',
        detailHi:
          'तीन क्षैतिज स्तरों वाली पिढा छत, जिसे 1903 में संरचनात्मक सुरक्षा के लिए रेत से भरा गया था।',
        verificationTag: 'verified_history',
      },
      {
        id: 'hs-konark-sanctum-note',
        yawDeg: 70,
        pitchDeg: 6,
        position3d: [-1.4, 1.4, -0.4],
        titleEn: 'Collapsed Main Rekha Deula Plinth',
        titleHi: 'ध्वस्त मुख्य रेखा देउल पीठिका',
        detailEn:
          'Only the lower walls remain of the original western sanctuary tower; ASI studies caution against unverified height claims.',
        detailHi:
          'पश्चिमी मुख्य गर्भगृह की केवल निचली दीवारें शेष हैं; मूल ऊँचाई ऐतिहासिक अनुमान पर आधारित है।',
        verificationTag: 'architectural_observation',
      },
    ],
  },
  {
    id: 'scene-ladakh-pangong',
    slug: 'ladakh-pangong-monastic-ridge',
    destinationSlug: 'leh-ladakh',
    titleEn: 'Pangong High-Altitude Basin & Chorten Ridge',
    titleHi: 'पैंगोंग उच्च-ऊँचाई झील एवं स्तूप कटक',
    locationLabelEn: 'Ladakh Union Territory · ~4,225 m ASL',
    locationLabelHi: 'लद्दाख केंद्र शासित प्रदेश · ~4,225 मीटर ऊँचाई',
    availableModalities: ['photo_360', 'interactive_3d', 'webxr_vr', 'external_headset'],
    activeModalityDefault: 'photo_360',
    panoramaImageUrl: '/images/panoramas/ladakh-360.jpg',
    video360Available: false,
    video360NoteEn:
      'High-altitude drone 360 video requires Indian civil aviation & border permit verification and is not included.',
    video360NoteHi:
      'उच्च-ऊँचाई 360 वीडियो के लिए विमानन एवं सीमा अनुमति आवश्यक होने से यह अभी शामिल नहीं है।',
    archetype3d: 'ladakh_chorten',
    creatorAttribution: 'Safarnama Himalayan Study Archive',
    licenseCode: 'CC-BY-4.0',
    mediaDisclosureEn:
      'Displays a daylight panoramic lakeside study alongside a procedural Three.js Himalayan Chorten & prayer-stone courtyard model.',
    mediaDisclosureHi:
      'झील के दिन के पैनोरमा के साथ हिमालयी स्तूप एवं मणि-पत्थर प्रांगण का 3D मॉडल प्रदर्शित है।',
    audioGuideEn:
      'Sitting above four thousand meters in the trans-Himalayan rainshadow, Ladakh’s monasteries and whitewashed chortens are engineered from rammed earth, sun-dried mudbrick, and local willow-poplar timber.',
    audioGuideHi:
      'चार हजार मीटर से अधिक ऊँचाई पर स्थित लद्दाख के मठ और श्वेत स्तूप स्थानीय मिट्टी की ईंटों और विलो-चिनार की लकड़ी की पारंपरिक कारीगरी से निर्मित होते हैं।',
    externalHeadsetNoteEn:
      'WebXR headset viewing activates only on hardware with immersive-vr support. Standard devices explore smoothly via touch or mouse.',
    externalHeadsetNoteHi:
      'WebXR हेडसेट मोड केवल संगत VR उपकरणों पर सक्रिय होता है।',
    hotspots: [
      {
        id: 'hs-ladakh-chorten',
        yawDeg: -22,
        pitchDeg: 4,
        position3d: [0, 1.8, 0],
        titleEn: 'Whitewashed Kadam Chorten Geometry',
        titleHi: 'श्वेत कदम स्तूप ज्यामिति',
        detailEn:
          'Stepped throne base, rounded bumpa dome, and thirteen-ringed spire symbolic of Ladakhi Buddhist stupa proportion canons.',
        detailHi:
          'सीढ़ीदार आधार, गोलाकार बुंपा गुंबद और तेरह छल्लों वाला शिखर लद्दाखी स्तूप परंपरा का प्रतीक है।',
        verificationTag: 'verified_history',
      },
      {
        id: 'hs-ladakh-acclimatize',
        yawDeg: 28,
        pitchDeg: -4,
        position3d: [1.3, 0.9, 0.5],
        titleEn: 'Acclimatization & Altitude Advisory',
        titleHi: 'ऊँचाई अनुकूलन परामर्श',
        detailEn:
          'Rest 48 hours in Leh (~3,524 m) before crossing passes above 4,200 m; carry warm windproof layers year-round.',
        detailHi:
          '4,200 मीटर से ऊँचे दर्रों से पहले लेह में 48 घंटे विश्राम और अनुकूलन आवश्यक है।',
        verificationTag: 'visitor_advisory',
      },
    ],
  },
];

const AR_RECONSTRUCTIONS: ArReconstructionDto[] = [
  {
    id: 'ar-hampi-chariot',
    slug: 'hampi-garuda-chariot-ar',
    destinationSlug: 'hampi',
    archetype3d: 'hampi_chariot',
    titleEn: 'Vittala Garuda Stone Chariot & Lost Brick Tower Study',
    titleHi: 'विट्ठल गरुड़ पाषाण रथ एवं लुप्त ईंट शिखर अध्ययन',
    eraLabelEn: '16th Century CE · Vijayanagara Empire',
    eraLabelHi: '16वीं शताब्दी · विजयनगर साम्राज्य',
    dimensionsMeters: { width: 3.1, depth: 3.8, height: 5.4 },
    recommendedSurfaceEn: 'Flat well-lit indoor table or outdoor stone courtyard (minimum 1.5 m clear space).',
    recommendedSurfaceHi: 'समतल अच्छी रोशनी वाली मेज़ या खुला आँगन (न्यूनतम 1.5 मीटर स्थान)।',
    lightingGuidanceEn: 'Avoid harsh direct overhead glare so warm granite carving reliefs remain legible.',
    lightingGuidanceHi: 'पत्थर की नक्काशी स्पष्ट दिखने के लिए संतुलित प्राकृतिक प्रकाश चुनें।',
    provenanceSources: [
      {
        title: 'Hampi Group of Monuments Archaeological Dossier',
        publisher: 'Archaeological Survey of India (ASI) / UNESCO',
        reliability: 'official',
      },
      {
        title: 'Vijayanagara Architecture Documentation Project (19th-Century Archival Plates)',
        publisher: 'ASI Photo Archives / George Michell Monograph',
        reliability: 'institutional',
      },
    ],
    licenseCode: 'CC-BY-4.0',
    creatorAttribution: 'Safarnama Heritage Reconstruction Studio',
    hasHypotheticalReconstruction: true,
    historicalAccuracyNoticeEn:
      'Archaeological distinction: The granite chariot body, wheels, and elephant plinth are extant verified masonry. The upper brick-and-stucco shikhara tower (dismantled ~19th century) is rendered exclusively as an interpretive archival hypothesis based on early colonial photographs.',
    historicalAccuracyNoticeHi:
      'ऐतिहासिक स्पष्टता: ग्रेनाइट रथ शरीर, पहिये और हाथी पीठिका आज भी मौजूद सत्यापित ढांचा हैं। ऊपरी ईंट-चूना शिखर (19वीं सदी में हटाया गया) केवल पुराने अभिलेखीय चित्रों पर आधारित एक व्याख्यात्मक परिकल्पना के रूप में दिखाया गया है।',
    layers: [
      {
        id: 'layer-hampi-extant',
        layerKind: 'verified_extant',
        titleEn: 'Verified Extant Granite Shrine & Wheels',
        titleHi: 'सत्यापित वर्तमान ग्रेनाइट रथ एवं चक्र',
        descriptionEn:
          'Surviving 16th-century carved grey-gold granite chamber, four lotus-spoked stone wheels, and front elephant balustrades.',
        descriptionHi:
          '16वीं सदी का जीवित ग्रेनाइट गर्भगृह, चार नक्काशीदार पहिये और सामने स्थित हाथियों की मूर्तियाँ।',
        sourceCitation: 'ASI Hampi Circle Conservation Survey',
      },
      {
        id: 'layer-hampi-hypothetical',
        layerKind: 'interpretive_reconstruction',
        titleEn: 'Hypothetical Brick & Stucco Vimana Tower (c. 1856 Plates)',
        titleHi: 'अनुमानित ईंट एवं चूना शिखर (ऐतिहासिक परिकल्पना)',
        descriptionEn:
          'Tiered Dravida-Vijayanagara stucco superstructure visible in Alexander Greenlaw’s 1856 calotype photographs before dismantling; ornamental colors and niche figures are interpretive.',
        descriptionHi:
          '1856 के ऐतिहासिक चित्रों में दिखने वाले द्रविड़-विजयनगर शिखर की संभावित रूपरेखा; सटीक रंग व सूक्ष्म मूर्तियाँ व्याख्यात्मक हैं।',
        sourceCitation: 'Archival Calotype Comparative Study (Interpretive)',
      },
    ],
  },
  {
    id: 'ar-konark-temple',
    slug: 'konark-rekha-deula-ar',
    destinationSlug: 'konark',
    archetype3d: 'konark_temple',
    titleEn: 'Konark Surya Jagamohana & Hypothetical Main Vimana',
    titleHi: 'कोणार्क जगमोहन एवं संभावित मुख्य विमान पुनर्निर्माण',
    eraLabelEn: '13th Century CE · Eastern Ganga Dynasty',
    eraLabelHi: '13वीं शताब्दी · पूर्वी गंग राजवंश',
    dimensionsMeters: { width: 12.0, depth: 16.5, height: 14.2 },
    recommendedSurfaceEn: 'Level tabletop surface with high visual texture contrast.',
    recommendedSurfaceHi: 'स्पष्ट बनावट वाली समतल मेज़ या फर्श।',
    lightingGuidanceEn: 'Balanced daylight or warm indoor lighting improves khondalite shadow depth.',
    lightingGuidanceHi: 'संतुलित दिन का प्रकाश मॉडल की परतों को स्पष्ट दिखाता है।',
    provenanceSources: [
      {
        title: 'Sun Temple, Konârak World Heritage Dossier',
        publisher: 'UNESCO / Archaeological Survey of India',
        reliability: 'official',
      },
    ],
    licenseCode: 'CC-BY-4.0',
    creatorAttribution: 'Safarnama Heritage Reconstruction Studio',
    hasHypotheticalReconstruction: true,
    historicalAccuracyNoticeEn:
      'Archaeological distinction: The stepped Jagamohana audience hall and 24 chariot-wheel plinth are extant verified structures. The western Rekha Deula sanctuary spire collapsed centuries ago; its curvilinear height and kalasha finial shown in the optional interpretive layer are scholarly hypotheses derived from Kalinga silpasastra proportions.',
    historicalAccuracyNoticeHi:
      'ऐतिहासिक स्पष्टता: सीढ़ीदार जगमोहन मंडप और 24 चक्रों वाली पीठिका जीवित सत्यापित संरचनाएं हैं। पश्चिमी मुख्य विमान सदियों पहले ढह गया था; इसका वक्र शिखर केवल कलिंग शिल्पशास्त्र के अनुपात पर आधारित एक शैक्षणिक अनुमान है।',
    layers: [
      {
        id: 'layer-konark-extant',
        layerKind: 'verified_extant',
        titleEn: 'Verified Extant Jagamohana & Chariot Platform',
        titleHi: 'सत्यापित वर्तमान जगमोहन एवं रथ मंच',
        descriptionEn:
          'Surviving 3-tiered pidha deula roof with fluted amalaka and twenty-four carved sundial wheels along the khondalite terrace.',
        descriptionHi:
          'तीन स्तरों वाला जीवित पिढा छत ढांचा और रथ के नक्काशीदार धूपघड़ी पहिये।',
        sourceCitation: 'ASI Bhubaneswar Circle Documentation',
      },
      {
        id: 'layer-konark-hypothetical',
        layerKind: 'interpretive_reconstruction',
        titleEn: 'Interpretive 13th-Century Rekha Deula Sanctuary Spire',
        titleHi: 'अनुमानित 13वीं सदी का मुख्य रेखा देउल शिखर',
        descriptionEn:
          'Hypothetical reconstruction of the lost western sanctum tower aligned along the Jagamohana east-west axis based on comparative Odisha temple geometry.',
        descriptionHi:
          'ओडिशा की समकालीन मंदिर स्थापत्य ज्यामिति के आधार पर लुप्त पश्चिमी मुख्य शिखर की संभावित आकृति।',
        sourceCitation: 'Comparative Kalinga Architectural Hypothesis (Non-Extant)',
      },
    ],
  },
  {
    id: 'ar-ladakh-chorten',
    slug: 'ladakh-chorten-courtyard-ar',
    destinationSlug: 'leh-ladakh',
    archetype3d: 'ladakh_chorten',
    titleEn: 'Ladakhi Stupa & Timber Balcony Joinery Assembly',
    titleHi: 'लद्दाखी स्तूप एवं काष्ठ छज्जा संरचना अध्ययन',
    eraLabelEn: '15th–17th Century CE · Namgyal Himalayan Vernacular',
    eraLabelHi: '15वीं–17वीं शताब्दी · हिमालयी नामग्याल स्थापत्य',
    dimensionsMeters: { width: 4.0, depth: 4.0, height: 5.1 },
    recommendedSurfaceEn: 'Flat indoor desk or courtyard stone plinth.',
    recommendedSurfaceHi: 'समतल मेज़ या आँगन की सतह।',
    lightingGuidanceEn: 'Avoid overly dark rooms so whitewashed lime plaster does not clip specular highlights.',
    lightingGuidanceHi: 'सफेद चूने की सतह के विवरण हेतु सामान्य रोशनी रखें।',
    provenanceSources: [
      {
        title: 'Leh Palace & Himalayan Monastic Vernacular Records',
        publisher: 'ASI Leh Circle / INTACH Ladakh Chapter',
        reliability: 'official',
      },
    ],
    licenseCode: 'CC-BY-4.0',
    creatorAttribution: 'Safarnama Heritage Reconstruction Studio',
    hasHypotheticalReconstruction: true,
    historicalAccuracyNoticeEn:
      'Constructive note: The stepped stone base, bumpa dome, and mudbrick enclosure represent documented Ladakhi monastic canons. The optional timber rabse balcony & prayer-banner assembly demonstrates typical vernacular joinery reconstructed for educational inspection.',
    historicalAccuracyNoticeHi:
      'निर्माण टिप्पणी: सीढ़ीदार आधार और बुंपा गुंबद सत्यापित लद्दाखी स्तूप मानकों पर आधारित हैं, जबकि काष्ठ छज्जा पारंपरिक जोड़ तकनीक के शैक्षणिक प्रदर्शन हेतु जोड़ा गया है।',
    layers: [
      {
        id: 'layer-ladakh-extant',
        layerKind: 'verified_extant',
        titleEn: 'Masonry Throne Base & Whitewashed Bumpa',
        titleHi: 'पाषाण आधार एवं श्वेत बुंपा गुंबद',
        descriptionEn:
          'Traditional Tibetan-Ladakhi stupa proportions rendered in lime-plastered mudbrick over interlocking stone rubble.',
        descriptionHi:
          'चूना-लेपित मिट्टी की ईंटों और पत्थर से बना पारंपरिक लद्दाखी स्तूप ढांचा।',
        sourceCitation: 'INTACH / ASI Leh Architectural Inventory',
      },
      {
        id: 'layer-ladakh-timber',
        layerKind: 'interpretive_reconstruction',
        titleEn: 'Educational Timber Rabse & Finial Overlay',
        titleHi: 'शैक्षणिक काष्ठ छज्जा एवं कलश विवरण',
        descriptionEn:
          'Interpretive assembly illustrating carved willow-poplar corbels, thirteen spire rings, and wind-horse finial detailing.',
        descriptionHi:
          'विलो-चिनार की लकड़ी के छज्जे, तेरह शिखर वलयों और कलश निर्माण की व्याख्यात्मक परत।',
        sourceCitation: 'Himalayan Vernacular Carpentry Study (Interpretive)',
      },
    ],
  },
];

@Injectable()
export class VirtualService {
  getVirtualScenes(): VirtualSceneDto[] {
    return VIRTUAL_SCENES;
  }

  getArReconstructions(): ArReconstructionDto[] {
    return AR_RECONSTRUCTIONS;
  }
}
