import type { Locale } from '@safarnama/shared-types';

export interface WebShellCopy {
  brand: string;
  nav: {
    discover: string;
    destinations: string;
    states: string;
    map: string;
    planner: string;
    assistant: string;
    virtual: string;
    ar: string;
    status: string;
  };
  switchLocaleLabel: string;
  skipToContent: string;
  hero: {
    kicker: string;
    title: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    searchPlaceholder: string;
    searchButton: string;
    featuredCaption: string;
  };
  coverageStrip: Array<{
    value: string;
    label: string;
  }>;
  homeSections: {
    atlasTitle: string;
    atlasSubtitle: string;
    allRegions: string;
    allCategories: string;
    seasonAll: string;
    seasonWinter: string;
    seasonSummer: string;
    seasonMonsoon: string;
    hiddenGemsTitle: string;
    hiddenGemsSubtitle: string;
    themesTitle: string;
    themesSubtitle: string;
    culinaryKicker: string;
    culinaryTitle: string;
    culinaryBody: string;
    journeysTitle: string;
    journeysSubtitle: string;
    launchPlanner: string;
    virtualTitle: string;
    virtualSubtitle: string;
    virtualNotice: string;
    editorialPipelineNote: string;
  };
  destinationsPage: {
    title: string;
    subtitle: string;
    filterState: string;
    filterCategory: string;
    filterRegion: string;
    filterSeason: string;
    resetFilters: string;
    resultsCount: string;
    prevPage: string;
    nextPage: string;
  };
  statesPage: {
    title: string;
    subtitle: string;
    allTypes: string;
    statesOnly: string;
    utsOnly: string;
    searchPlaceholder: string;
    capitalLabel: string;
    publishedLabel: string;
    exploreState: string;
    viewOnMap: string;
  };
  destinationDetail: {
    overviewTitle: string;
    geographyTitle: string;
    historyTitle: string;
    attractionsTitle: string;
    experiencesTitle: string;
    foodTitle: string;
    festivalsTitle: string;
    seasonalTitle: string;
    travelInfoTitle: string;
    budgetTitle: string;
    nearbyTitle: string;
    relatedTitle: string;
    galleryTitle: string;
    sourcesTitle: string;
    virtualTitle: string;
    virtualDesc: string;
    addToPlanner: string;
    viewOnMap: string;
    shareLink: string;
    copiedLink: string;
    unverifiedFeeNotice: string;
    unverifiedHoursNotice: string;
    translationFallbackNotice: string;
    elevationLabel: string;
    railLabel: string;
    airportLabel: string;
    coordinatesLabel: string;
    durationLabel: string;
  };
  mapPage: {
    title: string;
    subtitle: string;
    listToggle: string;
    mapToggle: string;
    stateFilter: string;
    categoryFilter: string;
    radiusLabel: string;
    locateButton: string;
    locateExplainer: string;
    locateDenied: string;
    manualAnchorLabel: string;
    nearbyAttractions: string;
    openDossier: string;
    planHere: string;
  };
  plannerPage: {
    title: string;
    subtitle: string;
    presetsLabel: string;
    originLabel: string;
    destinationsLabel: string;
    daysLabel: string;
    travellersLabel: string;
    paceLabel: string;
    tierLabel: string;
    transportLabel: string;
    accessibilityLabel: string;
    familyLabel: string;
    generateButton: string;
    saveShareButton: string;
    savingLabel: string;
    exportJson: string;
    importJson: string;
    resetLocal: string;
    sharedBanner: string;
    addStopPlaceholder: string;
    addStopButton: string;
    budgetTitle: string;
    routeMapTitle: string;
    estimatedDistance: string;
    nonLiveNotice: string;
  };
  states: {
    loadingTitle: string;
    loadingBody: string;
    errorTitle: string;
    errorRetry: string;
    emptyTitle: string;
    emptyBody: string;
    notFoundTitle: string;
    notFoundBody: string;
    backHome: string;
  };
  statusPage: {
    title: string;
    subtitle: string;
    refreshBtn: string;
    livenessLabel: string;
    readinessLabel: string;
    databaseLabel: string;
    postgisLabel: string;
    openapiLink: string;
  };
  assistantPage: {
    kicker: string;
    title: string;
    subtitle: string;
    inputPlaceholder: string;
    sendButton: string;
    sendingLabel: string;
    originLabel: string;
    tierLabel: string;
    daysLabel: string;
    suggestionsHeading: string;
    citationsHeading: string;
    distinctionHeading: string;
    verifiedLabel: string;
    recommendationLabel: string;
    unavailableLabel: string;
    openInPlanner: string;
    metricsLabel: string;
    ragFallbackBanner: string;
    safetyNotice: string;
    emptyConversationTitle: string;
    emptyConversationBody: string;
  };
  virtualPage: {
    kicker: string;
    title: string;
    subtitle: string;
    scenesHeading: string;
    photo360Tab: string;
    video360Tab: string;
    model3dTab: string;
    webxrVrTab: string;
    audioGuideStart: string;
    audioGuideStop: string;
    ambientToggle: string;
    resetView: string;
    hotspotsTitle: string;
    headsetNoteTitle: string;
    controlsHint: string;
    arStudioLink: string;
    webglUnavailableTitle: string;
    webglUnavailableBody: string;
  };
  arPage: {
    kicker: string;
    title: string;
    subtitle: string;
    monumentsHeading: string;
    capabilitiesTitle: string;
    layersHeading: string;
    extantOnlyLabel: string;
    showInterpretiveLabel: string;
    explodedLabel: string;
    tabletopModeBtn: string;
    cameraModeBtn: string;
    stopCameraBtn: string;
    webxrArBtn: string;
    exportGlbBtn: string;
    cameraConsentNote: string;
    provenanceHeading: string;
    virtualExplorerLink: string;
  };
  footer: {
    tagline: string;
    scope: string;
    phase: string;
    docsLink: string;
    statusLink: string;
  };
}

export const WEB_COPY: Record<Locale, WebShellCopy> = {
  en: {
    brand: 'Safarnama',
    nav: {
      discover: 'Discover',
      destinations: 'Destinations',
      states: 'States & UTs',
      map: 'Map',
      planner: 'Planner',
      assistant: 'AI Guide',
      virtual: '3D & 360°',
      ar: 'Heritage AR',
      status: 'System Status',
    },
    switchLocaleLabel: 'हिन्दी',
    skipToContent: 'Skip to main content',
    hero: {
      kicker: 'Archival India Atlas · 28 States & 8 Union Territories',
      title: 'Discover India’s living heritage, landscapes, and regional journeys',
      subtitle:
        'A bilingual cultural discovery atlas, spatial map workspace, and transparent INR trip planner built around verified geography and editorial provenance—without bookings or commercial clutter.',
      primaryCta: 'Explore Destinations',
      secondaryCta: 'Open Trip Planner',
      searchPlaceholder: 'Search Hampi, Jaipur, Ladakh, Karnataka, Kerala…',
      searchButton: 'Search',
      featuredCaption: 'Featured Dossier · Hampi UNESCO Monument Group, Karnataka',
    },
    coverageStrip: [
      { value: '28', label: 'Indian States Indexed' },
      { value: '08', label: 'Union Territories' },
      { value: '14', label: 'Tourism Themes' },
      { value: 'INR Only', label: 'Information & Planning · Zero Bookings' },
    ],
    homeSections: {
      atlasTitle: 'Explore India by Region, Theme & Season',
      atlasSubtitle:
        'Filter published editorial dossiers dynamically by landscape, cultural category, or travel window.',
      allRegions: 'All Regions',
      allCategories: 'All Themes',
      seasonAll: 'All Seasons',
      seasonWinter: 'Winter (Nov–Feb)',
      seasonSummer: 'Summer (Mar–Jun)',
      seasonMonsoon: 'Monsoon (Jul–Sep)',
      hiddenGemsTitle: 'Hidden Gems & Regional Treasures',
      hiddenGemsSubtitle:
        'Distinctive landscapes, artisan settlements, and architectural marvels beyond crowded hubs.',
      themesTitle: 'Culture, Nature & Spiritual Discovery',
      themesSubtitle:
        'Explore verified monument precincts, coastal backwaters, mountain passes, and living crafts.',
      culinaryKicker: 'Regional Culinary Atlas',
      culinaryTitle: 'From temple towns to Khasi hills: authentic Indian kitchens',
      culinaryBody:
        'Every Safarnama dossier documents local dishes, dietary context, and traditional markets without fabricated pricing or sponsored listings.',
      journeysTitle: 'Curated Multi-Day Travel Journeys',
      journeysSubtitle:
        'Launch any tested regional arc directly in the Safarnama Trip Planner to inspect route order, pacing, and indicative INR budgets.',
      launchPlanner: 'Open in Trip Planner',
      virtualTitle: 'Immersive 3D, 360° & Heritage AR Explorer',
      virtualSubtitle:
        'Inspect architectural heritage through equirectangular 360° studies, interactive Three.js monuments, hardware-checked WebXR VR, and layered AR reconstructions.',
      virtualNotice:
        'Safarnama strictly separates static 360° photos from 360° video, and verified extant stonework from hypothetical upper superstructures.',
      editorialPipelineNote:
        'Editorial Governance Notice: Kaziranga National Park (Assam) remains in editorial review pending seasonal Assam Forest Department range verification and is excluded from public discovery results.',
    },
    destinationsPage: {
      title: 'India Destination Directory',
      subtitle:
        'Browse published bilingual destination monographs across India’s geographical regions and seasons.',
      filterState: 'State / UT',
      filterCategory: 'Tourism Theme',
      filterRegion: 'Geographical Region',
      filterSeason: 'Season',
      resetFilters: 'Reset Filters',
      resultsCount: 'published destination(s)',
      prevPage: 'Previous',
      nextPage: 'Next',
    },
    statesPage: {
      title: 'All 28 States & 8 Union Territories',
      subtitle:
        'Complete federal administrative atlas of India in English and Hindi with capital cities, highlights, and spatial coordinates.',
      allTypes: 'All 36 Territories',
      statesOnly: '28 States',
      utsOnly: '8 Union Territories',
      searchPlaceholder: 'Filter by state, UT, capital, or code…',
      capitalLabel: 'Capital',
      publishedLabel: 'Published Dossiers',
      exploreState: 'Explore Destinations',
      viewOnMap: 'Locate on Map',
    },
    destinationDetail: {
      overviewTitle: 'Overview & Introduction',
      geographyTitle: 'Location & Geographical Context',
      historyTitle: 'History & Cultural Significance',
      attractionsTitle: 'Major Attractions & Monuments',
      experiencesTitle: 'Curated Experiences & Walks',
      foodTitle: 'Local Food & Culinary Heritage',
      festivalsTitle: 'Festivals & Seasonal Traditions',
      seasonalTitle: 'Best Time to Visit & Weather Windows',
      travelInfoTitle: 'Getting There, Etiquette & Safety',
      budgetTitle: 'Indicative Daily Budget Benchmarks (INR)',
      nearbyTitle: 'Nearby Destinations in Reach',
      relatedTitle: 'Recommended Connected Circuits',
      galleryTitle: 'Documentary Media & Attribution',
      sourcesTitle: 'Editorial Sources & Provenance',
      virtualTitle: 'Virtual 3D, 360° & Heritage AR Studio',
      virtualDesc:
        'Explore verified monument courtyards in the Virtual Explorer or inspect extant vs. interpretive architectural layers in the Heritage AR Studio.',
      addToPlanner: 'Plan Journey with this Stop',
      viewOnMap: 'Explore on Interactive Map',
      shareLink: 'Copy Share URL',
      copiedLink: 'Link copied',
      unverifiedFeeNotice:
        'Entry ticket pricing is not hardcoded here; verify current tariffs on official ASI or state tourism portals.',
      unverifiedHoursNotice:
        'Opening hours vary by season and trust calendar; confirm official timings prior to arrival.',
      translationFallbackNotice:
        'Some fields fell back to English because verified Hindi review is in progress.',
      elevationLabel: 'Elevation',
      railLabel: 'Nearest Railhead',
      airportLabel: 'Nearest Airport',
      coordinatesLabel: 'Coordinates',
      durationLabel: 'Suggested Stay',
    },
    mapPage: {
      title: 'Interactive India Atlas & Nearby Explorer',
      subtitle:
        'Discover destinations and attractions spatially using MapLibre vector rendering, radius filtering, and privacy-first location tools.',
      listToggle: 'Directory List',
      mapToggle: 'Interactive Map',
      stateFilter: 'Filter by State / UT',
      categoryFilter: 'Tourism Theme',
      radiusLabel: 'Nearby Radius',
      locateButton: 'Use My Location',
      locateExplainer:
        'Location is used once in your browser only to center the map and measure nearby distance—never stored on our servers.',
      locateDenied:
        'Browser location unavailable or denied. Select a hub city below to calculate nearby attractions manually.',
      manualAnchorLabel: 'Anchor Hub',
      nearbyAttractions: 'Attractions Within Reach',
      openDossier: 'Read Dossier',
      planHere: 'Add to Planner',
    },
    plannerPage: {
      title: 'Intelligent India Trip Planner',
      subtitle:
        'Order multi-region stops geographically, verify daily sightseeing pace, inspect corridor distances, and review itemized INR budget assumptions.',
      presetsLabel: 'Curated Regional Arcs',
      originLabel: 'Origin Hub',
      destinationsLabel: 'Destinations to Include',
      daysLabel: 'Total Days',
      travellersLabel: 'Travellers',
      paceLabel: 'Daily Pace',
      tierLabel: 'Budget Tier',
      transportLabel: 'Primary Transit',
      accessibilityLabel: 'Prioritize accessible pathways',
      familyLabel: 'Family-friendly pacing',
      generateButton: 'Generate Ordered Itinerary',
      saveShareButton: 'Save & Create Share Link',
      savingLabel: 'Saving…',
      exportJson: 'Export JSON',
      importJson: 'Import JSON',
      resetLocal: 'Reset Draft',
      sharedBanner: 'Viewing a read-only shared Safarnama itinerary. Generate or duplicate to customize.',
      addStopPlaceholder: 'Custom stop title (e.g. Local craft bazaar)…',
      addStopButton: 'Add Stop',
      budgetTitle: 'Indicative INR Budget Breakdown',
      routeMapTitle: 'Geographic Route Sequence',
      estimatedDistance: 'Estimated Route Distance',
      nonLiveNotice: 'Corridor times and distances are planning estimates (not live road traffic).',
    },
    states: {
      loadingTitle: 'Loading platform view',
      loadingBody: 'Preparing verified Safarnama records.',
      errorTitle: 'Unable to load requested data',
      errorRetry: 'Try again',
      emptyTitle: 'No matching records found',
      emptyBody: 'Adjust your region, theme, or search query to explore more of India.',
      notFoundTitle: 'Page not found',
      notFoundBody: 'The requested Safarnama route or destination monograph was not found.',
      backHome: 'Return to Discover',
    },
    statusPage: {
      title: 'Backend Health & PostGIS Readiness',
      subtitle:
        'Live diagnostic check connecting the Next.js frontend to the NestJS Fastify /api/v1 endpoints.',
      refreshBtn: 'Refresh Status',
      livenessLabel: 'API Liveness',
      readinessLabel: 'Database Readiness',
      databaseLabel: 'PostgreSQL Connection',
      postgisLabel: 'PostGIS Extension',
      openapiLink: 'Open API Docs (/api/docs)',
    },
    assistantPage: {
      kicker: 'Grounded RAG & Itinerary Synthesis · Zero Bookings',
      title: 'Safarnama AI Travel Guide',
      subtitle:
        'Ask in English or Hindi about Indian heritage sites, regional journeys, hidden gems, and budget-aware routes—grounded strictly in verified editorial records.',
      inputPlaceholder: 'Ask about Hampi, Ladakh, monsoon trails, or a 4-day heritage route…',
      sendButton: 'Ask Guide',
      sendingLabel: 'Synthesizing…',
      originLabel: 'Starting Hub',
      tierLabel: 'Budget Tier',
      daysLabel: 'Duration',
      suggestionsHeading: 'Suggested Questions & Safety Probes',
      citationsHeading: 'Editorial Sources & Provenance',
      distinctionHeading: 'Epistemic Boundaries',
      verifiedLabel: 'Verified Facts',
      recommendationLabel: 'Planning Suggestions',
      unavailableLabel: 'Unverified / Excluded',
      openInPlanner: 'Open in Trip Planner',
      metricsLabel: 'Turn Telemetry',
      ragFallbackBanner:
        'Live Gemini text generation is awaiting a server-side GEMINI_API_KEY. Deterministic editorial RAG retrieval, source citations, and validated route/INR previews below remain live.',
      safetyNotice:
        'Inputs are screened for prompt injection and personal details (phone, email, Aadhaar/PAN) are redacted before AI synthesis.',
      emptyConversationTitle: 'Start a grounded India travel conversation',
      emptyConversationBody:
        'Choose a sample prompt below or ask your own question. Every factual historical claim is linked to published Safarnama records.',
    },
    virtualPage: {
      kicker: 'Phase 7 · Multi-Modality Spatial Explorer',
      title: 'Virtual Explorer: 360° Studies, 3D Monuments & WebXR',
      subtitle:
        'Switch between equirectangular courtyard photography, interactive Three.js heritage structures, audio narration, and hardware-verified WebXR VR.',
      scenesHeading: 'Monument Scenes',
      photo360Tab: '360° Photo',
      video360Tab: '360° Video',
      model3dTab: 'Interactive 3D',
      webxrVrTab: 'WebXR VR',
      audioGuideStart: 'Play Narration',
      audioGuideStop: 'Stop Audio',
      ambientToggle: 'Ambient Sound',
      resetView: 'Reset View',
      hotspotsTitle: 'Architectural Hotspots',
      headsetNoteTitle: 'WebXR & External Headset Readiness',
      controlsHint: 'Drag or Arrow keys to look · Keys 1–3 focus hotspots · R resets camera · H hides dock',
      arStudioLink: 'Open AR Reconstruction Studio',
      webglUnavailableTitle: 'Interactive 3D Canvas Unavailable',
      webglUnavailableBody:
        'Hardware WebGL could not be initialized on this device; study notes, hotspots, and static plate details remain accessible below.',
    },
    arPage: {
      kicker: 'Phase 8 · Layered Heritage AR & Tabletop 3D',
      title: 'Heritage AR & Interpretive Reconstruction Studio',
      subtitle:
        'Separate surviving ASI/UNESCO-verified masonry from hypothetical architectural superstructures, inspect in tabletop 3D or experimental camera overlay, or export standard .glb files.',
      monumentsHeading: 'Heritage Studies',
      capabilitiesTitle: 'Hardware & Browser Capabilities',
      layersHeading: 'Archaeological Layer Separation',
      extantOnlyLabel: 'Verified Extant Masonry',
      showInterpretiveLabel: 'Show Interpretive Superstructure',
      explodedLabel: 'Exploded Layer Separation',
      tabletopModeBtn: '3D Tabletop Study',
      cameraModeBtn: 'Camera Overlay (Experimental)',
      stopCameraBtn: 'Stop Camera',
      webxrArBtn: 'Launch WebXR AR',
      exportGlbBtn: 'Export .GLB Model',
      cameraConsentNote:
        'Camera frames stay 100% on-device for AR surface alignment—never uploaded, recorded, or stored.',
      provenanceHeading: 'Archival Provenance & Disclaimers',
      virtualExplorerLink: 'View 360° Courtyard in Virtual Explorer',
    },
    footer: {
      tagline: 'Safarnama — India Tourism Discovery, Interactive Atlas & AI Travel Platform',
      scope: 'Information, discovery, virtual heritage exploration, and planning only. Safarnama does not book tickets, stays, or process payments.',
      phase: 'Phases 0–8 · Discovery, Planner, Grounded AI, 3D/VR & Heritage AR',
      docsLink: 'API Docs',
      statusLink: 'System Status',
    },
  },
  hi: {
    brand: 'सफ़रनामा',
    nav: {
      discover: 'खोजें',
      destinations: 'गंतव्य',
      states: 'राज्य एवं केंद्र शासित',
      map: 'मानचित्र',
      planner: 'यात्रा योजनाकार',
      assistant: 'AI मार्गदर्शक',
      virtual: '3D एवं 360°',
      ar: 'विरासत AR',
      status: 'सिस्टम स्थिति',
    },
    switchLocaleLabel: 'English',
    skipToContent: 'मुख्य सामग्री पर जाएं',
    hero: {
      kicker: 'अभिलेखीय भारत एटलस · 28 राज्य एवं 8 केंद्र शासित प्रदेश',
      title: 'भारत की जीवंत विरासत, प्रकृति और क्षेत्रीय यात्राओं की खोज करें',
      subtitle:
        'सत्यापित भूगोल, संपादकीय प्रामाणिकता, संवादात्मक मानचित्र और पारदर्शी INR बजट अनुमानों पर आधारित द्विभाषी भारत पर्यटन प्लेटफ़ॉर्म—बिना किसी बुकिंग या विज्ञापन के।',
      primaryCta: 'गंतव्य देखें',
      secondaryCta: 'यात्रा योजना बनाएं',
      searchPlaceholder: 'हम्पी, जयपुर, लद्दाख, कर्नाटक, केरल खोजें…',
      searchButton: 'खोजें',
      featuredCaption: 'प्रमुख लेख · हम्पी यूनेस्को स्मारक समूह, कर्नाटक',
    },
    coverageStrip: [
      { value: '28', label: 'भारतीय राज्य' },
      { value: '08', label: 'केंद्र शासित प्रदेश' },
      { value: '14', label: 'पर्यटन विषय' },
      { value: 'INR अनुमान', label: 'केवल जानकारी एवं योजना · कोई बुकिंग नहीं' },
    ],
    homeSections: {
      atlasTitle: 'क्षेत्र, विषय और ऋतु के अनुसार भारत खोजें',
      atlasSubtitle:
        'भौगोलिक क्षेत्र, सांस्कृतिक श्रेणी या उपयुक्त मौसम के अनुसार प्रकाशित गंतव्य फ़िल्टर करें।',
      allRegions: 'सभी क्षेत्र',
      allCategories: 'सभी विषय',
      seasonAll: 'सभी मौसम',
      seasonWinter: 'शीत ऋतु (नवं–फ़र)',
      seasonSummer: 'ग्रीष्म (मार्च–जून)',
      seasonMonsoon: 'मानसून (जुलाई–सितं)',
      hiddenGemsTitle: 'अनछुए रत्न एवं क्षेत्रीय धरोहर',
      hiddenGemsSubtitle:
        'भीड़भाड़ से दूर विशिष्ट परिदृश्य, शिल्प ग्राम और स्थापत्य चमत्कार।',
      themesTitle: 'संस्कृति, प्रकृति एवं आध्यात्मिक अन्वेषण',
      themesSubtitle:
        'संरक्षित स्मारक परिसर, तटीय बैकवाटर, पर्वतीय दर्रे और जीवंत शिल्प परंपराएँ।',
      culinaryKicker: 'क्षेत्रीय पाक विरासत',
      culinaryTitle: 'मंदिर नगरों से खासी पहाड़ियों तक: भारत की प्रामाणिक रसोई',
      culinaryBody:
        'प्रत्येक सफ़रनामा गंतव्य में स्थानीय व्यंजन, आहार वर्गीकरण और पारंपरिक बाजारों का बिना किसी प्रायोजित प्रचार के विवरण है।',
      journeysTitle: 'क्यूरेटेड बहु-दिवसीय यात्रा परिपथ',
      journeysSubtitle:
        'यात्रा क्रम, दैनिक गति और अनुमानित INR बजट देखने के लिए किसी भी परिपथ को यात्रा योजनाकार में खोलें।',
      launchPlanner: 'योजनाकार में खोलें',
      virtualTitle: 'आभासी 3D, 360° एवं विरासत AR अन्वेषक',
      virtualSubtitle:
        '360° पैनोरमा अध्ययन, संवादात्मक Three.js स्मारक मॉडल, हार्डवेयर-सत्यापित WebXR VR और परतों वाले AR पुनर्निर्माण का अनुभव करें।',
      virtualNotice:
        'सफ़रनामा स्थिर 360° फ़ोटो को 360° वीडियो से तथा जीवित ऐतिहासिक ढांचे को अनुमानित शिखर परतों से स्पष्ट रूप से अलग रखता है।',
      editorialPipelineNote:
        'संपादकीय सूचना: काजीरंगा राष्ट्रीय उद्यान (असम) वर्तमान में असम वन विभाग के मौसमी सत्यापन की प्रतीक्षा में प्रारूप अवस्था में है और सार्वजनिक खोज सूची से बाहर रखा गया है।',
    },
    destinationsPage: {
      title: 'भारत गंतव्य निर्देशिका',
      subtitle:
        'भारत के विभिन्न भौगोलिक क्षेत्रों और ऋतुओं के लिए प्रकाशित द्विभाषी यात्रा विवरण देखें।',
      filterState: 'राज्य / केंद्र शासित प्रदेश',
      filterCategory: 'पर्यटन विषय',
      filterRegion: 'भौगोलिक क्षेत्र',
      filterSeason: 'मौसम',
      resetFilters: 'फ़िल्टर रीसेट करें',
      resultsCount: 'प्रकाशित गंतव्य',
      prevPage: 'पिछला',
      nextPage: 'अगला',
    },
    statesPage: {
      title: 'सभी 28 राज्य एवं 8 केंद्र शासित प्रदेश',
      subtitle:
        'राजधानियों, प्रमुख आकर्षणों और स्थानिक निर्देशांकों सहित संपूर्ण भारत का द्विभाषी प्रशासनिक एटलस।',
      allTypes: 'सभी 36 क्षेत्र',
      statesOnly: '28 राज्य',
      utsOnly: '8 केंद्र शासित प्रदेश',
      searchPlaceholder: 'राज्य, केंद्र शासित प्रदेश, राजधानी या कोड से खोजें…',
      capitalLabel: 'राजधानी',
      publishedLabel: 'प्रकाशित गंतव्य',
      exploreState: 'गंतव्य देखें',
      viewOnMap: 'मानचित्र पर देखें',
    },
    destinationDetail: {
      overviewTitle: 'परिचय एवं अवलोकन',
      geographyTitle: 'स्थिति एवं भौगोलिक संदर्भ',
      historyTitle: 'इतिहास एवं सांस्कृतिक महत्व',
      attractionsTitle: 'प्रमुख आकर्षण एवं स्मारक',
      experiencesTitle: 'विशिष्ट अनुभव एवं पैदल यात्राएँ',
      foodTitle: 'स्थानीय भोजन एवं पाक परंपरा',
      festivalsTitle: 'उत्सव एवं मौसमी परंपराएँ',
      seasonalTitle: 'यात्रा का सर्वोत्तम समय एवं मौसम',
      travelInfoTitle: 'पहुँच मार्ग, शिष्टाचार एवं सुरक्षा',
      budgetTitle: 'सांकेतिक दैनिक बजट मानक (INR)',
      nearbyTitle: 'निकटवर्ती दर्शनीय गंतव्य',
      relatedTitle: 'अनुशंसित संबद्ध यात्रा परिपथ',
      galleryTitle: 'अभिलेखीय चित्र एवं श्रेय',
      sourcesTitle: 'संपादकीय स्रोत एवं प्रामाणिकता',
      virtualTitle: 'आभासी 3D, 360° एवं विरासत AR स्टूडियो',
      virtualDesc:
        'आभासी अन्वेषक में प्रांगण का 360°/3D दृश्य देखें या विरासत AR स्टूडियो में जीवित व व्याख्यात्मक वास्तुकला परतों की तुलना करें।',
      addToPlanner: 'यात्रा योजना में जोड़ें',
      viewOnMap: 'मानचित्र पर देखें',
      shareLink: 'लिंक कॉपी करें',
      copiedLink: 'लिंक कॉपी हुआ',
      unverifiedFeeNotice:
        'प्रवेश शुल्क यहाँ अनुमानित नहीं किया गया है; कृपया यात्रा से पूर्व आधिकारिक ASI या राज्य पर्यटन पोर्टल जांचें।',
      unverifiedHoursNotice:
        'खुलने का समय मौसम के अनुसार बदलता है; कृपया प्रस्थान से पूर्व आधिकारिक समय की पुष्टि करें।',
      translationFallbackNotice:
        'कुछ विवरण अंग्रेज़ी में प्रदर्शित हैं क्योंकि हिंदी संपादकीय समीक्षा प्रगति पर है।',
      elevationLabel: 'ऊँचाई',
      railLabel: 'निकटतम रेलवे स्टेशन',
      airportLabel: 'निकटतम हवाई अड्डा',
      coordinatesLabel: 'निर्देशांक',
      durationLabel: 'सुझावित अवधि',
    },
    mapPage: {
      title: 'संवादात्मक भारत मानचित्र एवं निकटवर्ती खोज',
      subtitle:
        'MapLibre मानचित्र, त्रिज्या फ़िल्टर और गोपनीयता-प्रथम लोकेशन विकल्पों के माध्यम से गंतव्य व आकर्षण खोजें।',
      listToggle: 'सूची दृश्य',
      mapToggle: 'मानचित्र दृश्य',
      stateFilter: 'राज्य / केंद्र शासित चुनें',
      categoryFilter: 'पर्यटन विषय',
      radiusLabel: 'निकटता त्रिज्या',
      locateButton: 'मेरी वर्तमान स्थिति चुनें',
      locateExplainer:
        'आपका स्थान केवल ब्राउज़र में दूरी मापने हेतु उपयोग किया जाता है—इसे हमारे सर्वर पर संग्रहीत नहीं किया जाता।',
      locateDenied:
        'ब्राउज़र लोकेशन उपलब्ध नहीं है। दूरी देखने के लिए नीचे कोई प्रमुख नगर चुनें।',
      manualAnchorLabel: 'केंद्र नगर चुनें',
      nearbyAttractions: 'निकटवर्ती आकर्षण',
      openDossier: 'विवरण पढ़ें',
      planHere: 'योजना में जोड़ें',
    },
    plannerPage: {
      title: 'बुद्धिमत्तापूर्ण भारत यात्रा योजनाकार',
      subtitle:
        'भौगोलिक क्रम में पड़ाव व्यवस्थित करें, दैनिक गति संतुलन जांचें, दूरी का अनुमान लगाएं और पारदर्शी INR बजट देखें।',
      presetsLabel: 'तैयार क्षेत्रीय परिपथ',
      originLabel: 'प्रस्थान नगर',
      destinationsLabel: 'शामिल गंतव्य',
      daysLabel: 'कुल दिन',
      travellersLabel: 'यात्री संख्या',
      paceLabel: 'दैनिक गति',
      tierLabel: 'बजट स्तर',
      transportLabel: 'प्रमुख परिवहन',
      accessibilityLabel: 'सुगम मार्गों को प्राथमिकता दें',
      familyLabel: 'पारिवारिक अनुकूल गति',
      generateButton: 'क्रमबद्ध यात्रा कार्यक्रम बनाएं',
      saveShareButton: 'सहेजें एवं साझा लिंक बनाएं',
      savingLabel: 'सहेजा जा रहा है…',
      exportJson: 'JSON निर्यात',
      importJson: 'JSON आयात',
      resetLocal: 'ड्राफ्ट रीसेट',
      sharedBanner: 'आप साझा की गई सफ़रनामा यात्रा योजना (केवल पढ़ने योग्य) देख रहे हैं।',
      addStopPlaceholder: 'कस्टम पड़ाव जोड़ें (जैसे स्थानीय बाज़ार)…',
      addStopButton: 'पड़ाव जोड़ें',
      budgetTitle: 'अनुमानित INR बजट विवरण',
      routeMapTitle: 'भौगोलिक यात्रा क्रम मानचित्र',
      estimatedDistance: 'अनुमानित कुल दूरी',
      nonLiveNotice: 'दूरी व समय केवल योजना अनुमान हैं (लाइव ट्रैफ़िक डेटा नहीं)।',
    },
    states: {
      loadingTitle: 'सामग्री लोड हो रही है',
      loadingBody: 'सत्यापित सफ़रनामा विवरण तैयार किए जा रहे हैं।',
      errorTitle: 'अनुरोधित डेटा लोड नहीं हो सका',
      errorRetry: 'पुनः प्रयास करें',
      emptyTitle: 'कोई उपयुक्त रिकॉर्ड नहीं मिला',
      emptyBody: 'अधिक गंतव्य देखने के लिए क्षेत्र, विषय या खोज शब्द बदलें।',
      notFoundTitle: 'पृष्ठ नहीं मिला',
      notFoundBody: 'अनुरोधित सफ़रनामा मार्ग या गंतव्य पृष्ठ उपलब्ध नहीं है।',
      backHome: 'मुख्य पृष्ठ पर लौटें',
    },
    statusPage: {
      title: 'बैकएंड स्वास्थ्य एवं PostGIS तत्परता',
      subtitle: 'Next.js फ्रंटएंड से NestJS Fastify /api/v1 एंडपॉइंट की जीवंत जांच।',
      refreshBtn: 'स्थिति ताज़ा करें',
      livenessLabel: 'API सक्रियता',
      readinessLabel: 'डेटाबेस तत्परता',
      databaseLabel: 'PostgreSQL कनेक्शन',
      postgisLabel: 'PostGIS एक्सटेंशन',
      openapiLink: 'OpenAPI दस्तावेज़ (/api/docs)',
    },
    assistantPage: {
      kicker: 'सत्यापित RAG एवं यात्रा संश्लेषण · कोई बुकिंग नहीं',
      title: 'सफ़रनामा AI यात्रा मार्गदर्शक',
      subtitle:
        'भारतीय विरासत स्थलों, क्षेत्रीय यात्रा परिपथों, अनछुए रत्नों और बजट-अनुकूल योजनाओं के बारे में हिंदी या अंग्रेज़ी में पूछें—केवल सत्यापित स्रोतों पर आधारित।',
      inputPlaceholder: 'हम्पी, लद्दाख, मानसून मार्ग या 4-दिवसीय विरासत यात्रा के बारे में पूछें…',
      sendButton: 'सवाल पूछें',
      sendingLabel: 'तैयार किया जा रहा है…',
      originLabel: 'प्रस्थान नगर',
      tierLabel: 'बजट स्तर',
      daysLabel: 'यात्रा अवधि',
      suggestionsHeading: 'सुझाए गए प्रश्न एवं सुरक्षा परीक्षण',
      citationsHeading: 'संपादकीय स्रोत एवं प्रामाणिकता',
      distinctionHeading: 'जानकारी की सीमाएँ',
      verifiedLabel: 'सत्यापित तथ्य',
      recommendationLabel: 'नियोजन सुझाव',
      unavailableLabel: 'असत्यापित / अप्राप्य',
      openInPlanner: 'यात्रा योजनाकार में खोलें',
      metricsLabel: 'प्रतिक्रिया टेलीमेट्री',
      ragFallbackBanner:
        'लाइव Gemini उत्तर निर्माण के लिए सर्वर पर GEMINI_API_KEY आवश्यक है। नीचे सत्यापित संपादकीय RAG खोज, स्रोत उद्धरण और मान्य यात्रा/INR बजट पूर्वावलोकन सक्रिय हैं।',
      safetyNotice:
        'प्रॉम्प्ट इंजेक्शन की जांच की जाती है और व्यक्तिगत विवरण (ईमेल, फ़ोन, आधार/पैन) AI तक भेजने से पहले हटा दिए जाते हैं।',
      emptyConversationTitle: 'सत्यापित भारत यात्रा संवाद शुरू करें',
      emptyConversationBody:
        'नीचे दिया कोई नमूना प्रश्न चुनें या अपना प्रश्न लिखें। हर ऐतिहासिक तथ्य प्रकाशित सफ़रनामा अभिलेखों से जुड़ा है।',
    },
    virtualPage: {
      kicker: 'चरण 7 · बहु-आयामी स्थानिक अन्वेषक',
      title: 'आभासी अन्वेषक: 360° दृश्य, 3D स्मारक एवं WebXR',
      subtitle:
        '360° प्रांगण फोटोग्राफी, संवादात्मक Three.js स्मारक संरचनाओं, ऑडियो विवरण और हार्डवेयर-सत्यापित WebXR VR के बीच सहजता से स्विच करें।',
      scenesHeading: 'स्मारक दृश्य',
      photo360Tab: '360° फ़ोटो',
      video360Tab: '360° वीडियो',
      model3dTab: 'संवादात्मक 3D',
      webxrVrTab: 'WebXR VR',
      audioGuideStart: 'ऑडियो विवरण सुनें',
      audioGuideStop: 'ऑडियो रोकें',
      ambientToggle: 'परिवेश ध्वनि',
      resetView: 'दृश्य रीसेट करें',
      hotspotsTitle: 'वास्तुकला केंद्र बिंदु',
      headsetNoteTitle: 'WebXR एवं बाहरी हेडसेट तत्परता',
      controlsHint: 'देखने के लिए ड्रैग या तीर कुंजी दबाएँ · 1–3 हॉटस्पॉट · R रीसेट · H पैनल छिपाएँ',
      arStudioLink: 'AR पुनर्निर्माण स्टूडियो खोलें',
      webglUnavailableTitle: 'संवादात्मक 3D कैनवास उपलब्ध नहीं',
      webglUnavailableBody:
        'इस डिवाइस पर हार्डवेयर WebGL प्रारंभ नहीं हो सका; अध्ययन नोट्स, हॉटस्पॉट और विवरण नीचे उपलब्ध हैं।',
    },
    arPage: {
      kicker: 'चरण 8 · स्तरीय विरासत AR एवं टेबलटॉप 3D',
      title: 'विरासत AR एवं व्याख्यात्मक पुनर्निर्माण स्टूडियो',
      subtitle:
        'जीवित ASI/UNESCO सत्यापित संरचना को संभावित ऐतिहासिक शिखर परतों से अलग देखें, टेबलटॉप 3D या प्रयोगात्मक कैमरा ओवरले में जांचें, या .glb फ़ाइल निर्यात करें।',
      monumentsHeading: 'विरासत अध्ययन',
      capabilitiesTitle: 'उपकरण एवं ब्राउज़र क्षमताएँ',
      layersHeading: 'पुरातत्व परत पृथक्करण',
      extantOnlyLabel: 'केवल सत्यापित जीवित ढांचा',
      showInterpretiveLabel: 'अनुमानित शिखर परत दिखाएँ',
      explodedLabel: 'विस्तारित परत दूरी',
      tabletopModeBtn: '3D टेबलटॉप अध्ययन',
      cameraModeBtn: 'कैमरा ओवरले (प्रयोगात्मक)',
      stopCameraBtn: 'कैमरा बंद करें',
      webxrArBtn: 'WebXR AR शुरू करें',
      exportGlbBtn: '.GLB मॉडल डाउनलोड',
      cameraConsentNote:
        'कैमरा फ़्रेम केवल आपके डिवाइस पर AR सतह संरेखण हेतु रहते हैं—कभी अपलोड या संग्रहीत नहीं होते।',
      provenanceHeading: 'अभिलेखीय स्रोत एवं स्पष्टीकरण',
      virtualExplorerLink: 'आभासी अन्वेषक में 360° प्रांगण देखें',
    },
    footer: {
      tagline: 'सफ़रनामा — भारत पर्यटन खोज, मानचित्र एटलस एवं AI यात्रा प्लेटफ़ॉर्म',
      scope: 'केवल जानकारी, खोज, आभासी विरासत अन्वेषण और यात्रा योजना। सफ़रनामा कोई टिकट, आवास बुकिंग या भुगतान नहीं करता।',
      phase: 'चरण 0–8 · खोज, योजनाकार, AI मार्गदर्शक, 3D/VR एवं विरासत AR',
      docsLink: 'API दस्तावेज़',
      statusLink: 'सिस्टम स्थिति',
    },
  },
};

export function resolveLocale(raw: string): Locale {
  return raw === 'hi' ? 'hi' : 'en';
}

export function buildSwitchedLocalePath(
  pathname: string,
  targetLocale: Locale,
  searchParamsString?: string,
): string {
  const normalized = pathname || '/';
  const replaced = /^\/(en|hi)(?=\/|$)/.test(normalized)
    ? normalized.replace(/^\/(en|hi)(?=\/|$)/, `/${targetLocale}`)
    : `/${targetLocale}${normalized.startsWith('/') ? normalized : `/${normalized}`}`;
  const cleanSearch = searchParamsString?.trim().replace(/^\?/, '');
  return cleanSearch ? `${replaced}?${cleanSearch}` : replaced;
}
