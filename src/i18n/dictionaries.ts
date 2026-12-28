export type Locale = "en" | "hi";

export interface Dictionary {
  brand: {
    name: string;
    tagline: string;
    subline: string;
  };
  nav: {
    explore: string;
    districts: string;
    artisans: string;
    wholesale: string;
    verify: string;
    signIn: string;
    bag: string;
    demo: string;
    workspace: string;
    signOut: string;
    about: string;
  };
  hero: {
    headlineLine1: string;
    headlineLine2: string;
    subcopy: string;
    ctaPrimary: string;
    ctaSecondary: string;
    caption: string;
  };
  home: {
    featuredTitle: string;
    featuredSubtitle: string;
    viewAll: string;
    districtsTitle: string;
    districtsSubtitle: string;
    passportTitle: string;
    passportSubtitle: string;
    passportCta: string;
    makerStoryLabel: string;
    makerStoryCta: string;
    wholesaleTitle: string;
    wholesaleSubtitle: string;
    wholesaleCta: string;
  };
  marketplace: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    filters: string;
    clearFilters: string;
    district: string;
    craft: string;
    material: string;
    maxPrice: string;
    maxLeadTime: string;
    wholesaleOnly: string;
    sortBy: string;
    resultsCount: string;
    addToBag: string;
    viewPassport: string;
    requestWholesale: string;
    noResults: string;
  };
  artisan: {
    home: string;
    myProducts: string;
    newRequests: string;
    myOrders: string;
    capacity: string;
    passports: string;
    earnings: string;
    profile: string;
    todayAttention: string;
    arrivedOrders: string;
    upcomingDeadlines: string;
    expectedPayments: string;
    setPrice: string;
    acceptProposal: string;
    downloadQr: string;
    updateStage: string;
    addProduct: string;
    orderStatus: string;
    counterOffer: string;
    decline: string;
    saveChanges: string;
    hindiHelper: string;
  };
  common: {
    demoBanner: string;
    connectedBanner: string;
    illustrativeNote: string;
    loading: string;
    error: string;
    save: string;
    cancel: string;
    viewDetails: string;
  };
}

export const dictionaries: Record<Locale, Dictionary> = {
  en: {
    brand: {
      name: "TAANA",
      tagline: "Made by hand. Known by name.",
      subline: "Craft Commerce & Provenance · Uttar Pradesh",
    },
    nav: {
      explore: "Explore Crafts",
      districts: "Districts",
      artisans: "Artisans",
      wholesale: "Wholesale",
      verify: "Verify a Product",
      signIn: "Sign In",
      bag: "Shopping Bag",
      demo: "Demo Tour",
      workspace: "Workspace",
      signOut: "Sign Out",
      about: "About",
    },
    hero: {
      headlineLine1: "Made by hand.",
      headlineLine2: "Known by name.",
      subcopy:
        "Discover the crafts of Uttar Pradesh, meet the people behind them, and trace each piece back to its workshop.",
      ctaPrimary: "Explore the Collection",
      ctaSecondary: "Verify a Product",
      caption: "Lucknow Chikankari · Hand embroidery on sage-green cotton · Illustrative editorial photograph",
    },
    home: {
      featuredTitle: "Selected pieces from Lucknow and beyond",
      featuredSubtitle:
        "Each piece links to a workshop profile, transparent material notes, and a scannable Craft Passport.",
      viewAll: "View full catalogue",
      districtsTitle: "Eight craft districts of Uttar Pradesh",
      districtsSubtitle:
        "Centered on Lucknow Chikankari, spanning seven secondary demonstration districts under ODOP.",
      passportTitle: "Every physical piece can carry its own record",
      passportSubtitle:
        "A Craft Passport separates self-declared workshop notes, cooperative review, and independent verification—never claiming authenticity from a database lookup alone.",
      passportCta: "Open a sample passport",
      makerStoryLabel: "Workshop Story · Sample Record",
      makerStoryCta: "Read workshop profile",
      wholesaleTitle: "Capacity-aware wholesale across workshops",
      wholesaleSubtitle:
        "When a boutique needs 60 kurtas in 30 days and one workshop can craft 8 per week, our deterministic engine splits demand across eligible collectives without double booking.",
      wholesaleCta: "Submit a wholesale brief",
    },
    marketplace: {
      title: "The Craft Collection",
      subtitle: "Direct-from-workshop pieces prepared for individual collectors and international wholesale buyers.",
      searchPlaceholder: "Search kurtas, silk, brass, Lucknow…",
      filters: "Filters",
      clearFilters: "Clear all",
      district: "District",
      craft: "Craft",
      material: "Material",
      maxPrice: "Maximum price",
      maxLeadTime: "Max lead time (days)",
      wholesaleOnly: "Wholesale eligible",
      sortBy: "Sort by",
      resultsCount: "pieces",
      addToBag: "Add to Bag",
      viewPassport: "View Craft Passport",
      requestWholesale: "Request Wholesale Quote",
      noResults: "No pieces match these filters. Clear a filter to view the collection.",
    },
    artisan: {
      home: "Home",
      myProducts: "My Products",
      newRequests: "New Requests",
      myOrders: "My Orders",
      capacity: "Production Capacity",
      passports: "QR Passports",
      earnings: "Earnings",
      profile: "Profile",
      todayAttention: "What needs attention today",
      arrivedOrders: "New orders & requests",
      upcomingDeadlines: "Upcoming deadlines",
      expectedPayments: "Expected payouts (demo)",
      setPrice: "Set price",
      acceptProposal: "Accept proposal",
      downloadQr: "Download QR code",
      updateStage: "Update work status",
      addProduct: "Add new piece",
      orderStatus: "Work status",
      counterOffer: "Send counteroffer",
      decline: "Decline",
      saveChanges: "Save changes",
      hindiHelper: "You can write short notes in Hindi or English.",
    },
    common: {
      demoBanner:
        "Local demonstration mode · Backed by embedded PostgreSQL sample records. No real payments processed.",
      connectedBanner: "Connected mode · PostgreSQL database active.",
      illustrativeNote: "Fictional demonstration record · Illustrative imagery",
      loading: "Loading…",
      error: "Something went wrong",
      save: "Save",
      cancel: "Cancel",
      viewDetails: "View details",
    },
  },
  hi: {
    brand: {
      name: "ता ना",
      tagline: "हाथ से बना। नाम से पहचाना।",
      subline: "शिल्प वाणिज्य और उद्गम प्रमाण · उत्तर प्रदेश",
    },
    nav: {
      explore: "शिल्प देखें",
      districts: "जिले",
      artisans: "कारीगर",
      wholesale: "थोक ऑर्डर",
      verify: "उत्पाद जांचें",
      signIn: "लॉग इन",
      bag: "शॉपिंग बैग",
      demo: "डेमो टूर",
      workspace: "कार्यक्षेत्र",
      signOut: "लॉग आउट",
      about: "हमारे बारे में",
    },
    hero: {
      headlineLine1: "हाथ से बना।",
      headlineLine2: "नाम से पहचाना।",
      subcopy:
        "उत्तर प्रदेश के पारंपरिक शिल्प देखें, उन्हें बनाने वाले कारीगरों से मिलें और हर वस्तु की कार्यशाला तक पहचान जांचें।",
      ctaPrimary: "संग्रह देखें",
      ctaSecondary: "उत्पाद जांचें",
      caption: "लखनऊ चिकनकारी · सेज-ग्रीन सूती कपड़े पर हाथ की कढ़ाई · निदर्शनात्मक चित्र",
    },
    home: {
      featuredTitle: "लखनऊ और प्रदेश के चुनिंदा शिल्प",
      featuredSubtitle:
        "हर उत्पाद एक कार्यशाला, सामग्री के पारदर्शी विवरण और स्कैन करने योग्य क्राफ्ट पासपोर्ट से जुड़ा है।",
      viewAll: "पूरा संग्रह देखें",
      districtsTitle: "उत्तर प्रदेश के आठ शिल्प जिले",
      districtsSubtitle:
        "लखनऊ चिकनकारी को केंद्र में रखकर, ओडीओपी के अंतर्गत सात अन्य जिलों का प्रदर्शन।",
      passportTitle: "हर वस्तु का अपना डिजिटल रिकॉर्ड",
      passportSubtitle:
        "क्राफ्ट पासपोर्ट स्व-घोषित विवरण, सहकारी समीक्षा और स्वतंत्र जांच को अलग-अलग दिखाता है।",
      passportCta: "नमूना पासपोर्ट देखें",
      makerStoryLabel: "कार्यशाला की कहानी · डेमो रिकॉर्ड",
      makerStoryCta: "कार्यशाला प्रोफ़ाइल देखें",
      wholesaleTitle: "क्षमता के अनुसार थोक आवंटन",
      wholesaleSubtitle:
        "जब एक बुटीक को 30 दिन में 60 कुर्ते चाहिए और एक कार्यशाला हफ्ते में केवल 8 बना सकती है, तो TAANA काम को कई कार्यशालाओं में सही ढंग से बांटता है।",
      wholesaleCta: "थोक अनुरोध भेजें",
    },
    marketplace: {
      title: "शिल्प संग्रह",
      subtitle: "व्यक्तिगत खरीदारों और अंतरराष्ट्रीय थोक खरीदारों के लिए सीधे कार्यशाला से तैयार वस्तुएं।",
      searchPlaceholder: "कुर्ता, सिल्क, पीतल, लखनऊ खोजें…",
      filters: "फ़िल्टर",
      clearFilters: "सभी हटाएं",
      district: "जिला",
      craft: "शिल्प",
      material: "सामग्री",
      maxPrice: "अधिकतम कीमत",
      maxLeadTime: "अधिकतम समय (दिन)",
      wholesaleOnly: "थोक ऑर्डर के लिए उपलब्ध",
      sortBy: "क्रमबद्ध करें",
      resultsCount: "वस्तुएं",
      addToBag: "बैग में जोड़ें",
      viewPassport: "क्राफ्ट पासपोर्ट देखें",
      requestWholesale: "थोक कोटेशन मांगें",
      noResults: "इन फ़िल्टर से कोई वस्तु नहीं मिली। पूरा संग्रह देखने के लिए फ़िल्टर हटाएं।",
    },
    artisan: {
      home: "होम",
      myProducts: "मेरे उत्पाद",
      newRequests: "नए ऑर्डर",
      myOrders: "मेरे काम",
      capacity: "उत्पादन क्षमता",
      passports: "क्यूआर पासपोर्ट",
      earnings: "कमाई",
      profile: "प्रोफ़ाइल",
      todayAttention: "आज किन कामों पर ध्यान देना है",
      arrivedOrders: "नए ऑर्डर और प्रस्ताव",
      upcomingDeadlines: "आगामी समय-सीमा",
      expectedPayments: "अपेक्षित भुगतान (डेमो)",
      setPrice: "कीमत तय करें",
      acceptProposal: "प्रस्ताव स्वीकार करें",
      downloadQr: "क्यूआर कोड डाउनलोड करें",
      updateStage: "काम की स्थिति बदलें",
      addProduct: "नया उत्पाद जोड़ें",
      orderStatus: "काम की स्थिति",
      counterOffer: "नई कीमत सुझाएं",
      decline: "अस्वीकार करें",
      saveChanges: "बदलाव सहेजें",
      hindiHelper: "आप विवरण हिंदी या अंग्रेज़ी में लिख सकते हैं।",
    },
    common: {
      demoBanner:
        "स्थानीय डेमो मोड · एम्बेडेड PostgreSQL नमूना डेटा पर आधारित। कोई वास्तविक भुगतान नहीं होता।",
      connectedBanner: "कनेक्टेड मोड · PostgreSQL डेटाबेस सक्रिय।",
      illustrativeNote: "काल्पनिक डेमो रिकॉर्ड · निदर्शनात्मक चित्र",
      loading: "लोड हो रहा है…",
      error: "कुछ त्रुटि हुई",
      save: "सहेजें",
      cancel: "रद्द करें",
      viewDetails: "विवरण देखें",
    },
  },
};
