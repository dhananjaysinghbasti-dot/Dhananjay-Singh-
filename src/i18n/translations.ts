import type { LanguageCode } from '../types/qr';

export interface TranslationBundle {
  appName: string;
  tagline: string;
  nav: {
    home: string;
    scanner: string;
    barcode: string;
    generator: string;
    upi: string;
    business: string;
    history: string;
    customize: string;
    downloads: string;
    profile: string;
    settings: string;
    privacy: string;
    admin: string;
    login: string;
  };
  home: {
    heroTitle: string;
    heroSubtitle: string;
    openScanner: string;
    createQr: string;
    totalScans: string;
    generatedCodes: string;
    threatsBlocked: string;
    currentPlan: string;
    quickTools: string;
    recentScans: string;
    viewAll: string;
    noScansYet: string;
  };
  scanner: {
    title: string;
    barcodeTitle: string;
    startCamera: string;
    stopCamera: string;
    uploadGallery: string;
    flashlight: string;
    zoom: string;
    autoDetect: string;
    securityCheck: string;
    safeVerdict: string;
    warningVerdict: string;
    dangerVerdict: string;
    openLink: string;
    copyResult: string;
    shareResult: string;
    scanAnother: string;
    permissionHint: string;
  };
  upi: {
    title: string;
    subtitle: string;
    upiIdLabel: string;
    merchantLabel: string;
    amountLabel: string;
    noteLabel: string;
    openUpiApp: string;
    saveImage: string;
    disclaimerTitle: string;
    disclaimerBody: string;
  };
  common: {
    save: string;
    downloadPng: string;
    downloadJpg: string;
    downloadSvg: string;
    printQr: string;
    customizeStyle: string;
    searchPlaceholder: string;
    deleteAll: string;
    signInGoogle: string;
    signOut: string;
    continueGuest: string;
    languageLabel: string;
  };
}

export const LANGUAGE_NAMES: Record<LanguageCode, string> = {
  en: 'English',
  hi: 'हिन्दी (Hindi)',
  mr: 'मराठी (Marathi)',
  es: 'Español (Spanish)',
  fr: 'Français (French)',
};

export const TRANSLATIONS: Record<LanguageCode, TranslationBundle> = {
  en: {
    appName: 'QR SCANNER PRO',
    tagline: 'Precision Optical Scanner & Enterprise QR Studio',
    nav: {
      home: 'Dashboard',
      scanner: 'QR Scanner',
      barcode: 'Barcode Scanner',
      generator: 'QR Generator',
      upi: 'UPI Payment QR',
      business: 'Business QR',
      history: 'Scan History',
      customize: 'QR Studio',
      downloads: 'My Downloads',
      profile: 'Profile & Plans',
      settings: 'Settings',
      privacy: 'Privacy Policy',
      admin: 'Admin Console',
      login: 'Sign In',
    },
    home: {
      heroTitle: 'Scan, verify, and publish precision QR codes in seconds.',
      heroSubtitle:
        'Real-time camera & barcode scanning with built-in URL threat inspection, NPCI UPI payment links, and high-resolution print studio.',
      openScanner: 'Open Live Scanner',
      createQr: 'Create QR Code',
      totalScans: 'Total Scans',
      generatedCodes: 'Generated Codes',
      threatsBlocked: 'Security Alerts',
      currentPlan: 'Active Plan',
      quickTools: 'Direct Tools',
      recentScans: 'Recent Scan Activity',
      viewAll: 'View History',
      noScansYet: 'No scans recorded yet. Launch the camera scanner or upload an image.',
    },
    scanner: {
      title: 'Live QR Code Scanner',
      barcodeTitle: 'Retail & Logistics Barcode Scanner',
      startCamera: 'Start Camera',
      stopCamera: 'Stop Camera',
      uploadGallery: 'Scan from Gallery',
      flashlight: 'Flashlight',
      zoom: 'Optical Zoom',
      autoDetect: 'Auto-Detect Active',
      securityCheck: 'Security Inspection',
      safeVerdict: 'Verified Safe Format',
      warningVerdict: 'Caution Required',
      dangerVerdict: 'High Risk Blocked',
      openLink: 'Open Verified Link',
      copyResult: 'Copy Content',
      shareResult: 'Share',
      scanAnother: 'Scan Next Code',
      permissionHint: 'Allow camera permission when prompted, or upload a QR image from your gallery.',
    },
    upi: {
      title: 'UPI Payment QR Generator',
      subtitle: 'Generate standard NPCI UPI intent QR codes for shops, freelancers, and invoices.',
      upiIdLabel: 'UPI ID (VPA)',
      merchantLabel: 'Payee / Business Name',
      amountLabel: 'Amount (INR)',
      noteLabel: 'Payment Description',
      openUpiApp: 'Open in UPI App',
      saveImage: 'Save & Download UPI QR',
      disclaimerTitle: 'Payment Verification Notice',
      disclaimerBody:
        'Important: Scanning a QR code or opening a UPI app does not confirm payment success. Always verify settled funds through an authorized payment gateway, bank webhook, or official merchant app.',
    },
    common: {
      save: 'Save to Cloud',
      downloadPng: 'Download PNG',
      downloadJpg: 'Download JPG',
      downloadSvg: 'Download SVG',
      printQr: 'Print Sheet',
      customizeStyle: 'Customize in Studio',
      searchPlaceholder: 'Search scanned payloads, UPI IDs, or formats...',
      deleteAll: 'Clear All',
      signInGoogle: 'Sign in with Google',
      signOut: 'Sign Out',
      continueGuest: 'Continue as Guest',
      languageLabel: 'Application Language',
    },
  },
  hi: {
    appName: 'QR SCANNER PRO',
    tagline: 'सुरक्षित क्यूआर स्कैनर और बिज़नेस क्यूआर स्टूडियो',
    nav: {
      home: 'डैशबोर्ड',
      scanner: 'क्यूआर स्कैनर',
      barcode: 'बारकोड स्कैनर',
      generator: 'क्यूआर जनरेटर',
      upi: 'यूपीआई पेमेंट QR',
      business: 'बिज़नेस QR',
      history: 'स्कैन इतिहास',
      customize: 'क्यूआर स्टूडियो',
      downloads: 'मेरे डाउनलोड',
      profile: 'प्रोफ़ाइल और प्लान',
      settings: 'सेटिंग्स',
      privacy: 'गोपनीयता नीति',
      admin: 'एडमिन पैनल',
      login: 'लॉगिन करें',
    },
    home: {
      heroTitle: 'सेकंडों में सुरक्षित QR कोड स्कैन करें, जांचें और बनाएं।',
      heroSubtitle:
        'रीयल-टाइम कैमरा और बारकोड स्कैनिंग, संदिग्ध लिंक सुरक्षा जांच, NPCI यूपीआई पेमेंट QR और हाई-रिज़ॉल्यूशन प्रिंट स्टूडियो।',
      openScanner: 'कैमरा स्कैनर खोलें',
      createQr: 'नया QR कोड बनाएं',
      totalScans: 'कुल स्कैन',
      generatedCodes: 'बनाए गए QR',
      threatsBlocked: 'सुरक्षा चेतावनियाँ',
      currentPlan: 'सक्रिय प्लान',
      quickTools: 'त्वरित टूल्स',
      recentScans: 'हाल के स्कैन',
      viewAll: 'पूरा इतिहास देखें',
      noScansYet: 'अभी तक कोई स्कैन नहीं हुआ है। कैमरा स्कैनर शुरू करें या गैलरी से फ़ोटो चुनें।',
    },
    scanner: {
      title: 'लाइव क्यूआर कोड स्कैनर',
      barcodeTitle: 'रिटेल और बारकोड स्कैनर',
      startCamera: 'कैमरा शुरू करें',
      stopCamera: 'कैमरा बंद करें',
      uploadGallery: 'गैलरी से स्कैन करें',
      flashlight: 'फ़्लैशलाइट',
      zoom: 'ज़ूम नियंत्रण',
      autoDetect: 'ऑटो-डिटेक्ट सक्रिय',
      securityCheck: 'सुरक्षा जांच परिणाम',
      safeVerdict: 'सुरक्षित प्रारूप',
      warningVerdict: 'सावधानी आवश्यक',
      dangerVerdict: 'संदिग्ध लिंक अवरुद्ध',
      openLink: 'लिंक खोलें',
      copyResult: 'कॉपी करें',
      shareResult: 'शेयर करें',
      scanAnother: 'अगला कोड स्कैन करें',
      permissionHint: 'कैमरा अनुमति दें या अपनी गैलरी से QR इमेज अपलोड करें।',
    },
    upi: {
      title: 'यूपीआई पेमेंट QR जनरेटर',
      subtitle: 'दुकानों, व्यापारियों और बिलों के लिए मानक NPCI यूपीआई पेमेंट QR बनाएं।',
      upiIdLabel: 'यूपीआई आईडी (VPA)',
      merchantLabel: 'व्यापारी / प्राप्तकर्ता का नाम',
      amountLabel: 'राशि (INR ₹)',
      noteLabel: 'भुगतान विवरण',
      openUpiApp: 'यूपीआई ऐप में खोलें',
      saveImage: 'UPI QR डाउनलोड करें',
      disclaimerTitle: 'भुगतान सत्यापन सूचना',
      disclaimerBody:
        'महत्वपूर्ण: केवल QR स्कैन करने या UPI ऐप खोलने से भुगतान सफल नहीं माना जाता। भुगतान की पुष्टि हमेशा अधिकृत पेमेंट गेटवे या बैंक स्टेटमेंट से करें।',
    },
    common: {
      save: 'सेव करें',
      downloadPng: 'PNG डाउनलोड',
      downloadJpg: 'JPG डाउनलोड',
      downloadSvg: 'SVG डाउनलोड',
      printQr: 'प्रिंट शीट',
      customizeStyle: 'स्टूडियो में सजाएं',
      searchPlaceholder: 'स्कैन इतिहास, UPI ID या फ़ॉर्मैट खोजें...',
      deleteAll: 'सभी हटाएं',
      signInGoogle: 'Google से साइन इन करें',
      signOut: 'लॉगआउट',
      continueGuest: 'अतिथि के रूप में जारी रखें',
      languageLabel: 'ऐप की भाषा',
    },
  },
  mr: {
    appName: 'QR SCANNER PRO',
    tagline: 'सुरक्षित QR स्कॅनर आणि बिझनेस QR स्टुडिओ',
    nav: {
      home: 'डॅशबोर्ड',
      scanner: 'QR स्कॅनर',
      barcode: 'बारकोड स्कॅनर',
      generator: 'QR जनरेटर',
      upi: 'UPI पेमेंट QR',
      business: 'बिझनेस QR',
      history: 'स्कॅन इतिहास',
      customize: 'QR स्टुडिओ',
      downloads: 'माझे डाउनलोड',
      profile: 'प्रोफाइल आणि प्लॅन',
      settings: 'सेटिंग्ज',
      privacy: 'गोपनीयता धोरण',
      admin: 'अॅडमिन पॅनेल',
      login: 'साइन इन',
    },
    home: {
      heroTitle: 'काही सेकंदात सुरक्षित QR कोड स्कॅन करा आणि तयार करा.',
      heroSubtitle:
        'कॅमेरा आणि बारकोड स्कॅनिंग, संशयास्पद लिंक तपासणी, UPI पेमेंट आणि प्रिंट स्टुडिओ.',
      openScanner: 'स्कॅनर सुरू करा',
      createQr: 'QR कोड तयार करा',
      totalScans: 'एकूण स्कॅन',
      generatedCodes: 'तयार केलेले QR',
      threatsBlocked: 'सुरक्षा सूचना',
      currentPlan: 'सक्रिय प्लॅन',
      quickTools: 'त्वरित साधने',
      recentScans: 'अलीकडील स्कॅन',
      viewAll: 'सर्व पहा',
      noScansYet: 'अद्याप कोणतेही स्कॅन नाहीत.',
    },
    scanner: {
      title: 'लाइव्ह QR कोड स्कॅनर',
      barcodeTitle: 'बारकोड स्कॅनर',
      startCamera: 'कॅमेरा सुरू करा',
      stopCamera: 'कॅमेरा थांबवा',
      uploadGallery: 'गॅलरीमधून स्कॅन करा',
      flashlight: 'फ्लॅशलाइट',
      zoom: 'झूम',
      autoDetect: 'ऑटो-डिटेक्ट',
      securityCheck: 'सुरक्षा तपासणी',
      safeVerdict: 'सुरक्षित',
      warningVerdict: 'सावधगिरी बाळगा',
      dangerVerdict: 'धोकादायक लिंक अवरोधित',
      openLink: 'लिंक उघडा',
      copyResult: 'कॉपी करा',
      shareResult: 'शेअर करा',
      scanAnother: 'पुढील स्कॅन',
      permissionHint: 'कॅमेरा परवानगी द्या किंवा गॅलरीमधून फोटो निवडा.',
    },
    upi: {
      title: 'UPI पेमेंट QR जनरेटर',
      subtitle: 'दुकाने आणि व्यवसायासाठी प्रमाणित UPI QR तयार करा.',
      upiIdLabel: 'UPI आयडी (VPA)',
      merchantLabel: 'व्यापाऱ्याचे नाव',
      amountLabel: 'रक्कम (INR ₹)',
      noteLabel: 'पेमेंट तपशील',
      openUpiApp: 'UPI अॅपमध्ये उघडा',
      saveImage: 'UPI QR डाउनलोड करा',
      disclaimerTitle: 'पेमेंट पडताळणी सूचना',
      disclaimerBody:
        'महत्त्वाचे: केवळ QR स्कॅन केल्याने किंवा UPI अॅप उघडल्याने पेमेंट पूर्ण होत नाही. बँक किंवा अधिकृत पेमेंट गेटवेद्वारे पेमेंटची खात्री करा.',
    },
    common: {
      save: 'जतन करा',
      downloadPng: 'PNG डाउनलोड',
      downloadJpg: 'JPG डाउनलोड',
      downloadSvg: 'SVG डाउनलोड',
      printQr: 'प्रिंट करा',
      customizeStyle: 'स्टुडिओमध्ये बदला',
      searchPlaceholder: 'इतिहास शोधा...',
      deleteAll: 'सर्व हटवा',
      signInGoogle: 'Google ने साइन इन करा',
      signOut: 'साइन आउट',
      continueGuest: 'अतिथी म्हणून सुरू ठेवा',
      languageLabel: 'भाषा निवडा',
    },
  },
  es: {
    appName: 'QR SCANNER PRO',
    tagline: 'Escáner Óptico Seguro y Estudio QR Empresarial',
    nav: {
      home: 'Panel',
      scanner: 'Escáner QR',
      barcode: 'Escáner Barras',
      generator: 'Generador QR',
      upi: 'Pago UPI QR',
      business: 'QR Negocios',
      history: 'Historial',
      customize: 'Estudio QR',
      downloads: 'Descargas',
      profile: 'Perfil y Planes',
      settings: 'Ajustes',
      privacy: 'Privacidad',
      admin: 'Admin',
      login: 'Iniciar Sesión',
    },
    home: {
      heroTitle: 'Escanea, verifica y publica códigos QR de precisión en segundos.',
      heroSubtitle:
        'Escaneo de cámara y códigos de barras en tiempo real con inspección de seguridad de enlaces y estudio de impresión.',
      openScanner: 'Abrir Escáner',
      createQr: 'Crear Código QR',
      totalScans: 'Escaneos Totales',
      generatedCodes: 'Códigos Creados',
      threatsBlocked: 'Alertas de Seguridad',
      currentPlan: 'Plan Activo',
      quickTools: 'Herramientas Rápidas',
      recentScans: 'Actividad Reciente',
      viewAll: 'Ver Todo',
      noScansYet: 'Aún no hay escaneos registrados.',
    },
    scanner: {
      title: 'Escáner QR en Vivo',
      barcodeTitle: 'Escáner de Códigos de Barras',
      startCamera: 'Iniciar Cámara',
      stopCamera: 'Detener Cámara',
      uploadGallery: 'Escanear de Galería',
      flashlight: 'Linterna',
      zoom: 'Zoom Óptico',
      autoDetect: 'Detección Automática',
      securityCheck: 'Inspección de Seguridad',
      safeVerdict: 'Formato Seguro',
      warningVerdict: 'Precaución Requerida',
      dangerVerdict: 'Riesgo Alto Bloqueado',
      openLink: 'Abrir Enlace Verificado',
      copyResult: 'Copiar',
      shareResult: 'Compartir',
      scanAnother: 'Escanear Siguiente',
      permissionHint: 'Permite acceso a la cámara o sube una imagen desde tu galería.',
    },
    upi: {
      title: 'Generador de Pago UPI QR',
      subtitle: 'Genera enlaces de pago UPI estándar para comercios y facturas.',
      upiIdLabel: 'ID de UPI (VPA)',
      merchantLabel: 'Nombre del Comercio',
      amountLabel: 'Monto (INR)',
      noteLabel: 'Nota de Pago',
      openUpiApp: 'Abrir en App UPI',
      saveImage: 'Descargar QR UPI',
      disclaimerTitle: 'Aviso de Verificación de Pago',
      disclaimerBody:
        'Importante: Escanear un QR o abrir una app UPI no confirma el éxito del pago. Verifique siempre mediante su pasarela de pagos o banco.',
    },
    common: {
      save: 'Guardar',
      downloadPng: 'Descargar PNG',
      downloadJpg: 'Descargar JPG',
      downloadSvg: 'Descargar SVG',
      printQr: 'Imprimir',
      customizeStyle: 'Personalizar en Estudio',
      searchPlaceholder: 'Buscar historial...',
      deleteAll: 'Borrar Todo',
      signInGoogle: 'Iniciar con Google',
      signOut: 'Cerrar Sesión',
      continueGuest: 'Continuar como Invitado',
      languageLabel: 'Idioma de la App',
    },
  },
  fr: {
    appName: 'QR SCANNER PRO',
    tagline: 'Scanner Optique Sécurisé & Studio QR Entreprise',
    nav: {
      home: 'Tableau de Bord',
      scanner: 'Scanner QR',
      barcode: 'Code-Barres',
      generator: 'Générateur QR',
      upi: 'Paiement UPI QR',
      business: 'QR Entreprise',
      history: 'Historique',
      customize: 'Studio QR',
      downloads: 'Téléchargements',
      profile: 'Profil & Offres',
      settings: 'Paramètres',
      privacy: 'Confidentialité',
      admin: 'Administration',
      login: 'Connexion',
    },
    home: {
      heroTitle: 'Scannez, vérifiez et publiez des QR codes haute précision.',
      heroSubtitle:
        'Scan caméra et codes-barres en temps réel avec inspection de sécurité des liens et studio d’impression haute résolution.',
      openScanner: 'Ouvrir le Scanner',
      createQr: 'Créer un QR Code',
      totalScans: 'Scans Totaux',
      generatedCodes: 'Codes Créés',
      threatsBlocked: 'Alertes Sécurité',
      currentPlan: 'Offre Active',
      quickTools: 'Outils Directs',
      recentScans: 'Scans Récents',
      viewAll: 'Tout Voir',
      noScansYet: 'Aucun scan enregistré pour le moment.',
    },
    scanner: {
      title: 'Scanner QR en Direct',
      barcodeTitle: 'Scanner Code-Barres',
      startCamera: 'Démarrer Caméra',
      stopCamera: 'Arrêter Caméra',
      uploadGallery: 'Scanner une Image',
      flashlight: 'Lampe Torche',
      zoom: 'Zoom',
      autoDetect: 'Détection Auto',
      securityCheck: 'Analyse de Sécurité',
      safeVerdict: 'Format Vérifié Sûr',
      warningVerdict: 'Prudence Requise',
      dangerVerdict: 'Risque Élevé Bloqué',
      openLink: 'Ouvrir le Lien',
      copyResult: 'Copier',
      shareResult: 'Partager',
      scanAnother: 'Scanner Suivant',
      permissionHint: 'Autorisez la caméra ou importez une image de votre galerie.',
    },
    upi: {
      title: 'Générateur Paiement UPI QR',
      subtitle: 'Générez des QR codes UPI standard pour vos encaissements.',
      upiIdLabel: 'Identifiant UPI (VPA)',
      merchantLabel: 'Nom du Bénéficiaire',
      amountLabel: 'Montant (INR)',
      noteLabel: 'Libellé du Paiement',
      openUpiApp: 'Ouvrir App UPI',
      saveImage: 'Télécharger QR UPI',
      disclaimerTitle: 'Avis de Vérification de Paiement',
      disclaimerBody:
        'Important : Scanner un QR code ou ouvrir une app UPI ne confirme pas la réussite du paiement. Vérifiez toujours la réception via votre banque.',
    },
    common: {
      save: 'Enregistrer',
      downloadPng: 'Télécharger PNG',
      downloadJpg: 'Télécharger JPG',
      downloadSvg: 'Télécharger SVG',
      printQr: 'Imprimer',
      customizeStyle: 'Personnaliser',
      searchPlaceholder: 'Rechercher dans l’historique...',
      deleteAll: 'Tout Effacer',
      signInGoogle: 'Connexion avec Google',
      signOut: 'Déconnexion',
      continueGuest: 'Continuer en Invité',
      languageLabel: 'Langue de l’Application',
    },
  },
};
