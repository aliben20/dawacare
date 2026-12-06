import type { Locale } from "@/lib/types";

/**
 * Storefront copy added for the full shopping experience.
 *
 * Kept separate from the operational dictionary so customer-facing marketing
 * copy can evolve without touching admin/auth labels. Every string exists in
 * French, Arabic and English; Arabic is written for a right-to-left layout.
 */
export interface StorefrontCopy {
  common: {
    products: string;
    product: string;
    from: string;
    days: string;
    free: string;
    close: string;
    previous: string;
    next: string;
    all: string;
    price: string;
    quantity: string;
    reset: string;
    apply: string;
    optional: string;
    loading: string;
    error: string;
    empty: string;
  };
  header: {
    deliverTo: string;
    chooseWilaya: string;
    searchPlaceholder: string;
    searchAll: string;
    allCategories: string;
    account: string;
    cart: string;
    menu: string;
    close: string;
    help: string;
    call: string;
    shop: string;
    categories: string;
    delivery: string;
    commitments: string;
    contact: string;
  };
  location: {
    title: string;
    body: string;
    search: string;
    all: string;
    selected: string;
    none: string;
    close: string;
  };
  mega: {
    title: string;
    body: string;
    view: string;
    all: string;
    newArrivals: string;
    delivery: string;
    commitments: string;
    helpTitle: string;
    helpBody: string;
    helpCta: string;
  };
  home: {
    heroEyebrow: string;
    heroTitle: string;
    heroAccent: string;
    heroBody: string;
    heroCta: string;
    heroSecondary: string;
    heroPoint1: string;
    heroPoint2: string;
    heroPoint3: string;
    heroCardEyebrow: string;
    heroCardTitle: string;
    heroCardBody: string;
    service1Title: string;
    service1Body: string;
    service2Title: string;
    service2Body: string;
    service3Title: string;
    service3Body: string;
    service4Title: string;
    service4Body: string;
    categoriesEyebrow: string;
    categoriesTitle: string;
    categoriesBody: string;
    categoriesCta: string;
    featuredEyebrow: string;
    featuredTitle: string;
    featuredBody: string;
    featuredCta: string;
    newEyebrow: string;
    newTitle: string;
    newBody: string;
    newCta: string;
    editorialEyebrow: string;
    editorialTitle: string;
    editorialBody: string;
    editorial1Title: string;
    editorial1Body: string;
    editorial1Cta: string;
    editorial2Title: string;
    editorial2Body: string;
    editorial2Cta: string;
    stepsEyebrow: string;
    stepsTitle: string;
    stepsBody: string;
    step1Title: string;
    step1Body: string;
    step2Title: string;
    step2Body: string;
    step3Title: string;
    step3Body: string;
    step4Title: string;
    step4Body: string;
    deliveryCta: string;
    safetyEyebrow: string;
    safetyTitle: string;
    safetyBody: string;
    safety1Title: string;
    safety1Body: string;
    safety2Title: string;
    safety2Body: string;
    safety3Title: string;
    safety3Body: string;
    faqEyebrow: string;
    faqTitle: string;
    faqBody: string;
    faq1Q: string;
    faq1A: string;
    faq2Q: string;
    faq2A: string;
    faq3Q: string;
    faq3A: string;
    faq4Q: string;
    faq4A: string;
    calloutEyebrow: string;
    calloutTitle: string;
    calloutBody: string;
    calloutCta: string;
    heroNote: string;
    categoriesCount: string;
    newBadge: string;
    deliveryStatWilayas: string;
    deliveryStatFee: string;
    deliveryStatTime: string;
    deliveryStatPayment: string;
    deliveryFrom: string;
    deliveryDays: string;
    deliveryPreviewNote: string;
    faqMore: string;
    editorialTag: string;
    editorial3Title: string;
    editorial3Body: string;
    editorial3Cta: string;
  };
  shop: {
    offersTitle: string;
    offersBody: string;
    filters: string;
    sort: string;
    sortFeatured: string;
    sortNewest: string;
    sortPriceAsc: string;
    sortPriceDesc: string;
    availability: string;
    inStockOnly: string;
    clear: string;
    categories: string;
    results: string;
    apply: string;
    allCategories: string;
    refine: string;
    priceRange: string;
    minPrice: string;
    maxPrice: string;
    applyFilters: string;
  };
  productPage: {
    deliveryEstimate: string;
    deliveryEstimateBody: string;
    secure: string;
    secureBody: string;
    advice: string;
    adviceBody: string;
    adviceCta: string;
    sku: string;
    share: string;
    copyLink: string;
    copied: string;
  };
  category: {
    breadcrumb: string;
    products: string;
    viewAll: string;
    empty: string;
    sortBy: string;
  };
  footer: {
    shopTitle: string;
    helpTitle: string;
    companyTitle: string;
    contactTitle: string;
    allProducts: string;
    newArrivals: string;
    faq: string;
    terms: string;
    privacy: string;
    regulatory: string;
    about: string;
    payment: string;
    rights: string;
    prices: string;
    follow: string;
  };
  pages: {
    deliveryTitle: string;
    deliveryBody: string;
    deliveryTableTitle: string;
    deliveryNote: string;
    contactTitle: string;
    contactBody: string;
    contactPhone: string;
    contactEmail: string;
    contactWhatsapp: string;
    contactHours: string;
    contactHoursValue: string;
    contactAddress: string;
    contactAddressValue: string;
    contactNotice: string;
    contactPreviewNote: string;
    legalTitle: string;
    legalBody: string;
    legalPrescriptionTitle: string;
    legalPrescriptionBody: string;
    legalPrivacyTitle: string;
    legalPrivacyBody: string;
    legalTermsTitle: string;
    legalTermsBody: string;
    legalReturnsTitle: string;
    legalReturnsBody: string;
    deliveryCoverage: string;
    deliverySearch: string;
    deliveryAll: string;
    deliveryNoResults: string;
    deliveryMin: string;
    deliveryFree: string;
    deliveryPreviewNote: string;
    contactUnavailable: string;
    contactWhatsappCta: string;
    legalContactCta: string;
  };
}

const fr: StorefrontCopy = {
  common: {
    products: "produits",
    product: "produit",
    from: "À partir de",
    days: "jours",
    free: "Offerte",
    close: "Fermer",
    previous: "Précédent",
    next: "Suivant",
    all: "Tout",
    price: "Prix",
    quantity: "Quantité",
    reset: "Réinitialiser",
    apply: "Appliquer",
    optional: "facultatif",
    loading: "Chargement…",
    error: "Une erreur est survenue.",
    empty: "Aucun résultat."
  },
  header: {
    deliverTo: "Livrer à",
    chooseWilaya: "Choisir ma wilaya",
    searchPlaceholder: "Rechercher un médicament, un soin, une marque…",
    searchAll: "Tout le catalogue",
    allCategories: "Toutes les catégories",
    account: "Mon compte",
    cart: "Panier",
    menu: "Menu",
    close: "Fermer",
    help: "Besoin de conseil ?",
    call: "Appeler la pharmacie",
    shop: "La boutique",
    categories: "Catégories",
    delivery: "Livraison",
    commitments: "Nos engagements",
    contact: "Contact"
  },
  location: {
    title: "Où souhaitez-vous être livré ?",
    body: "Choisissez votre wilaya pour voir les frais et délais indicatifs.",
    search: "Rechercher une wilaya…",
    all: "Toutes les wilayas",
    selected: "Wilaya sélectionnée",
    none: "Aucune wilaya sélectionnée",
    close: "Fermer"
  },
  mega: {
    title: "Nos rayons",
    body: "Parcourez les produits autorisés à la vente en ligne.",
    view: "Voir le rayon",
    all: "Toute la boutique",
    newArrivals: "Nouveautés",
    delivery: "Livraison en Algérie",
    commitments: "Nos engagements",
    helpTitle: "Un doute sur un produit ?",
    helpBody: "Notre équipe vous accompagne pour trouver l’essentiel adapté à votre besoin.",
    helpCta: "Nous contacter"
  },
  home: {
    heroEyebrow: "LA PHARMACIE, EN TOUTE SIMPLICITÉ",
    heroTitle: "Prenez soin de vous.",
    heroAccent: "En toute confiance.",
    heroBody:
      "Une sélection de produits de santé, de bien-être et de parapharmacie, avec un accompagnement attentif et une livraison organisée dans toute l’Algérie.",
    heroCta: "Découvrir la boutique",
    heroSecondary: "Explorer les rayons",
    heroPoint1: "69 wilayas couvertes",
    heroPoint2: "Paiement à la livraison",
    heroPoint3: "Confirmation par téléphone",
    heroCardEyebrow: "SÉLECTION DAWACARE",
    heroCardTitle: "Les essentiels du quotidien",
    heroCardBody: "Des produits choisis avec soin, selon le stock réel de la pharmacie.",
    service1Title: "Sélection attentive",
    service1Body: "Des produits référencés avec soin",
    service2Title: "Livraison organisée",
    service2Body: "À domicile ou en point relais",
    service3Title: "Paiement à la livraison",
    service3Body: "Vous payez à la réception",
    service4Title: "Équipe à votre écoute",
    service4Body: "Confirmation humaine de chaque commande",
    categoriesEyebrow: "NOS RAYONS",
    categoriesTitle: "Trouvez l’essentiel, par univers",
    categoriesBody:
      "Des rayons clairs pour parcourir les produits autorisés à la vente en ligne et composer votre commande.",
    categoriesCta: "Voir toute la boutique",
    featuredEyebrow: "SÉLECTION",
    featuredTitle: "Les essentiels DAWACARE",
    featuredBody: "Une sélection de produits disponibles dans notre catalogue, selon le stock réel.",
    featuredCta: "Tout voir",
    newEyebrow: "NOUVEAUTÉS",
    newTitle: "Derniers arrivés",
    newBody: "Les produits récemment ajoutés au catalogue de la pharmacie.",
    newCta: "Voir les nouveautés",
    editorialEyebrow: "NOS UNIVERS",
    editorialTitle: "Des rayons pensés pour le quotidien",
    editorialBody: "Prendre soin de soi, accompagner les tout-petits, soutenir son équilibre.",
    editorial1Title: "Prendre soin de soi",
    editorial1Body: "Des soins simples et bien choisis pour la peau, le corps et le soleil.",
    editorial1Cta: "Découvrir les soins",
    editorial2Title: "Bien grandir",
    editorial2Body: "Les essentiels doux pour les tout-petits et leurs parents.",
    editorial2Cta: "Découvrir bébé & maman",
    stepsEyebrow: "COMMENT COMMANDER",
    stepsTitle: "Quatre étapes, une confirmation humaine",
    stepsBody: "De la sélection à la livraison, chaque commande est vérifiée par notre équipe.",
    step1Title: "Choisissez vos produits",
    step1Body: "Ajoutez vos essentiels au panier et vérifiez la disponibilité.",
    step2Title: "Indiquez votre wilaya",
    step2Body: "Les frais et le délai s’affichent selon votre zone.",
    step3Title: "Confirmation par téléphone",
    step3Body: "Notre équipe vérifie votre commande avant préparation.",
    step4Title: "Livraison et paiement",
    step4Body: "Vous payez à la réception, à domicile ou en point relais.",
    deliveryCta: "Voir les détails de livraison",
    safetyEyebrow: "UN CADRE CLAIR",
    safetyTitle: "Une pharmacie, un catalogue maîtrisé",
    safetyBody:
      "Nous ne vendons en ligne que les produits autorisés. Les médicaments sur ordonnance et les produits réglementés restent disponibles avec l’accompagnement de la pharmacie.",
    safety1Title: "Catalogue maîtrisé",
    safety1Body: "Chaque produit est classé selon sa réglementation.",
    safety2Title: "Stock vérifié",
    safety2Body: "La disponibilité est contrôlée au moment de la commande.",
    safety3Title: "Données protégées",
    safety3Body: "Vos informations servent uniquement à traiter votre commande.",
    faqEyebrow: "QUESTIONS FRÉQUENTES",
    faqTitle: "Tout savoir avant de commander",
    faqBody: "Les réponses aux questions les plus courantes sur la commande et la livraison.",
    faq1Q: "Quels sont les délais de livraison ?",
    faq1A:
      "Ils dépendent de votre wilaya : 24 à 48 h pour Alger et ses environs, 2 à 4 jours pour la plupart des wilayas, 4 à 7 jours pour le Grand Sud. Le délai exact s’affiche au moment de la commande.",
    faq2Q: "Puis-je payer à la livraison ?",
    faq2A:
      "Oui. Le paiement à la livraison est le mode proposé. Aucun paiement n’est prélevé en ligne.",
    faq3Q: "Puis-je commander un médicament sur ordonnance ?",
    faq3A:
      "Non. Les médicaments sur ordonnance et les produits réglementés ne sont pas vendus en ligne. Contactez la pharmacie pour un accompagnement.",
    faq4Q: "Comment ma commande est-elle confirmée ?",
    faq4A:
      "Après l’envoi, notre équipe vous appelle pour vérifier les produits, l’adresse et le mode de livraison. La commande reste en attente jusqu’à cette confirmation.",
    calloutEyebrow: "LA BOUTIQUE DAWACARE",
    calloutTitle: "Des essentiels sélectionnés avec attention.",
    calloutBody:
      "Notre catalogue évolue selon les disponibilités et les produits autorisés à la vente en ligne.",
    calloutCta: "Explorer le catalogue",
    heroNote: "Catalogue vérifié, commande confirmée par un pharmacien.",
    categoriesCount: "produits",
    newBadge: "Nouveau",
    deliveryStatWilayas: "Wilayas desservies",
    deliveryStatFee: "Frais de livraison",
    deliveryStatTime: "Délai indicatif",
    deliveryStatPayment: "Paiement",
    deliveryFrom: "à partir de",
    deliveryDays: "jours",
    deliveryPreviewNote:
      "Aperçu local : les frais et délais affichés sont indicatifs et seront confirmés par la pharmacie.",
    faqMore: "Une autre question ? Contactez-nous",
    editorialTag: "Univers",
    editorial3Title: "Le quotidien bien organisé",
    editorial3Body: "Hygiène, premiers soins et essentiels pour toute la famille.",
    editorial3Cta: "Découvrir l’hygiène"
  },
  shop: {
    offersTitle: "Offres & sélection",
    offersBody:
      "Retrouvez les produits mis en avant par la pharmacie, tant que les stocks le permettent.",
    filters: "Filtrer",
    sort: "Trier par",
    sortFeatured: "Sélection",
    sortNewest: "Nouveautés",
    sortPriceAsc: "Prix croissant",
    sortPriceDesc: "Prix décroissant",
    availability: "Disponibilité",
    inStockOnly: "En stock uniquement",
    clear: "Réinitialiser",
    categories: "Catégories",
    results: "produits",
    apply: "Appliquer",
    allCategories: "Toutes les catégories",
    refine: "Affiner la sélection",
    priceRange: "Fourchette de prix",
    minPrice: "Prix min.",
    maxPrice: "Prix max.",
    applyFilters: "Appliquer les filtres"
  },
  productPage: {
    deliveryEstimate: "Livraison estimée",
    deliveryEstimateBody:
      "Les frais et le délai exacts sont calculés à la commande selon votre wilaya.",
    secure: "Commande vérifiée",
    secureBody: "Notre équipe confirme chaque commande par téléphone avant préparation.",
    advice: "Un doute sur ce produit ?",
    adviceBody:
      "Notre équipe peut vous aider à vérifier l’usage, le dosage ou la compatibilité avant de commander.",
    adviceCta: "Demander conseil",
    sku: "Référence",
    share: "Partager",
    copyLink: "Copier le lien",
    copied: "Lien copié"
  },
  category: {
    breadcrumb: "Rayon",
    products: "produits dans ce rayon",
    viewAll: "Voir toute la boutique",
    empty: "Les produits de ce rayon seront affichés dès leur publication.",
    sortBy: "Trier par"
  },
  footer: {
    shopTitle: "La boutique",
    helpTitle: "Aide & livraison",
    companyTitle: "DAWACARE",
    contactTitle: "Nous joindre",
    allProducts: "Tous les produits",
    newArrivals: "Nouveautés",
    faq: "Questions fréquentes",
    terms: "Conditions d’utilisation",
    privacy: "Confidentialité",
    regulatory: "Informations réglementaires",
    about: "Nos engagements",
    payment: "Paiement à la livraison",
    rights: "Tous droits réservés.",
    prices: "Prix en DZD · Algérie",
    follow: "Suivre la pharmacie"
  },
  pages: {
    deliveryTitle: "Livraison en Algérie",
    deliveryBody:
      "Nous livrons dans les 69 wilayas d’Algérie, à domicile ou en point relais. Les frais et délais exacts sont confirmés avant l’expédition.",
    deliveryTableTitle: "Zones et délais indicatifs",
    deliveryNote:
      "Les montants affichés sont indicatifs. Le tarif exact est calculé au moment de la commande selon votre wilaya et votre commune.",
    contactTitle: "Nous joindre",
    contactBody:
      "Une question sur un produit, une commande ou une livraison ? Notre équipe vous répond pendant les horaires d’ouverture.",
    contactPhone: "Téléphone",
    contactEmail: "E-mail",
    contactWhatsapp: "WhatsApp",
    contactHours: "Horaires",
    contactHoursValue: "Du samedi au jeudi, 9 h – 17 h",
    contactAddress: "Adresse",
    contactAddressValue: "Coordonnées communiquées après configuration de la pharmacie.",
    contactNotice:
      "Les coordonnées affichées ici sont celles configurées par la pharmacie. Elles ne sont pas inventées.",
    contactPreviewNote:
      "Aperçu local : ces coordonnées sont des valeurs de démonstration. La pharmacie doit renseigner ses vraies coordonnées dans l’administration.",
    legalTitle: "Informations légales",
    legalBody:
      "DAWACARE est une pharmacie en ligne algérienne. Les commandes sont vérifiées par l’équipe de la pharmacie avant préparation.",
    legalPrescriptionTitle: "Médicaments sur ordonnance",
    legalPrescriptionBody:
      "Les médicaments sur ordonnance et les produits réglementés ne sont pas vendus en ligne. Ils restent disponibles avec l’accompagnement de la pharmacie.",
    legalPrivacyTitle: "Données personnelles",
    legalPrivacyBody:
      "Les informations fournies servent à traiter la commande, organiser la livraison et assurer le suivi. Elles ne sont pas revendues.",
    legalTermsTitle: "Conditions de commande",
    legalTermsBody:
      "La commande est enregistrée puis confirmée par téléphone. Le paiement est effectué à la livraison. Les prix sont affichés en DZD.",
    legalReturnsTitle: "Retours et réclamations",
    legalReturnsBody:
      "Pour toute réclamation, contactez la pharmacie avec votre numéro de commande. Les produits de santé ne peuvent être repris que dans les conditions prévues par la réglementation.",
    deliveryCoverage: "Wilayas desservies",
    deliverySearch: "Rechercher une wilaya…",
    deliveryAll: "Toutes les wilayas",
    deliveryNoResults: "Aucune wilaya ne correspond à cette recherche.",
    deliveryMin: "Commande minimum",
    deliveryFree: "Livraison offerte dès",
    deliveryPreviewNote:
      "Aperçu local : ces tarifs proviennent du jeu de démonstration. La pharmacie doit configurer ses zones réelles dans l’administration.",
    contactUnavailable:
      "Les coordonnées de la pharmacie ne sont pas encore configurées. Elles apparaîtront ici dès qu’elles seront renseignées dans l’administration.",
    contactWhatsappCta: "Ouvrir WhatsApp",
    legalContactCta: "Nous contacter"
  }
};

const ar: StorefrontCopy = {
  common: {
    products: "منتجات",
    product: "منتج",
    from: "ابتداءً من",
    days: "أيام",
    free: "مجاني",
    close: "إغلاق",
    previous: "السابق",
    next: "التالي",
    all: "الكل",
    price: "السعر",
    quantity: "الكمية",
    reset: "إعادة تعيين",
    apply: "تطبيق",
    optional: "اختياري",
    loading: "جارٍ التحميل…",
    error: "حدث خطأ.",
    empty: "لا توجد نتائج."
  },
  header: {
    deliverTo: "التوصيل إلى",
    chooseWilaya: "اختر ولايتك",
    searchPlaceholder: "ابحث عن دواء، عناية، علامة…",
    searchAll: "كل الكتالوج",
    allCategories: "كل الأقسام",
    account: "حسابي",
    cart: "السلة",
    menu: "القائمة",
    close: "إغلاق",
    help: "تحتاج نصيحة؟",
    call: "اتصل بالصيدلية",
    shop: "المتجر",
    categories: "الأقسام",
    delivery: "التوصيل",
    commitments: "التزاماتنا",
    contact: "اتصل بنا"
  },
  location: {
    title: "أين تريد أن نوصّل طلبك؟",
    body: "اختر ولايتك لمعرفة الرسوم والمدة التقريبية.",
    search: "ابحث عن ولاية…",
    all: "كل الولايات",
    selected: "الولاية المختارة",
    none: "لم يتم اختيار ولاية",
    close: "إغلاق"
  },
  mega: {
    title: "أقسامنا",
    body: "تصفح المنتجات المسموح ببيعها عبر الإنترنت.",
    view: "زيارة القسم",
    all: "كل المتجر",
    newArrivals: "وصل حديثًا",
    delivery: "التوصيل في الجزائر",
    commitments: "التزاماتنا",
    helpTitle: "لديك سؤال عن منتج؟",
    helpBody: "يساعدك فريقنا في اختيار الأساسيات المناسبة لاحتياجك.",
    helpCta: "اتصل بنا"
  },
  home: {
    heroEyebrow: "الصيدلية، بكل بساطة",
    heroTitle: "اعتنِ بنفسك.",
    heroAccent: "بكل ثقة.",
    heroBody:
      "تشكيلة من منتجات الصحة والعناية والبارافارماسي، مع مرافقة لطيفة وتوصيل منظم في كل أنحاء الجزائر.",
    heroCta: "اكتشف المتجر",
    heroSecondary: "تصفح الأقسام",
    heroPoint1: "69 ولاية",
    heroPoint2: "الدفع عند الاستلام",
    heroPoint3: "تأكيد هاتفي",
    heroCardEyebrow: "اختيار دواء كير",
    heroCardTitle: "أساسيات كل يوم",
    heroCardBody: "منتجات مختارة بعناية، حسب المخزون الفعلي للصيدلية.",
    service1Title: "اختيار بعناية",
    service1Body: "منتجات مدرجة بعناية",
    service2Title: "توصيل منظم",
    service2Body: "إلى المنزل أو نقطة الاستلام",
    service3Title: "الدفع عند الاستلام",
    service3Body: "تدفع عند التوصيل",
    service4Title: "فريق يستمع إليك",
    service4Body: "تأكيد بشري لكل طلب",
    categoriesEyebrow: "أقسامنا",
    categoriesTitle: "اعثر على ما تحتاجه حسب القسم",
    categoriesBody: "أقسام واضحة لتصفح المنتجات المسموح ببيعها عبر الإنترنت وتكوين طلبك.",
    categoriesCta: "كل المتجر",
    featuredEyebrow: "اختيار",
    featuredTitle: "أساسيات دواء كير",
    featuredBody: "منتجات متوفرة في كتالوجنا، حسب المخزون الفعلي.",
    featuredCta: "عرض الكل",
    newEyebrow: "وصل حديثًا",
    newTitle: "آخر الإضافات",
    newBody: "المنتجات المضافة حديثًا إلى كتالوج الصيدلية.",
    newCta: "اكتشف الجديد",
    editorialEyebrow: "عوالمنا",
    editorialTitle: "أقسام مصممة لحاجاتك اليومية",
    editorialBody: "اعتنِ بنفسك، رافق صغارك، وادعم توازنك.",
    editorial1Title: "اعتنِ بنفسك",
    editorial1Body: "عناية بسيطة ومختارة للبشرة والجسم والشمس.",
    editorial1Cta: "اكتشف العناية",
    editorial2Title: "كبر بصحة",
    editorial2Body: "أساسيات لطيفة للصغار وأمهاتهم.",
    editorial2Cta: "اكتشف الطفل والأم",
    stepsEyebrow: "كيف تطلب",
    stepsTitle: "أربع خطوات وتأكيد بشري",
    stepsBody: "من الاختيار إلى التوصيل، يتحقق فريقنا من كل طلب.",
    step1Title: "اختر منتجاتك",
    step1Body: "أضف أساسياتك إلى السلة وتحقق من التوفر.",
    step2Title: "حدد ولايتك",
    step2Body: "تظهر الرسوم والمدة حسب منطقتك.",
    step3Title: "تأكيد هاتفي",
    step3Body: "يتحقق فريقنا من طلبك قبل التحضير.",
    step4Title: "التوصيل والدفع",
    step4Body: "تدفع عند الاستلام، في المنزل أو نقطة الاستلام.",
    deliveryCta: "تفاصيل التوصيل",
    safetyEyebrow: "إطار واضح",
    safetyTitle: "صيدلية، كتالوج محكم",
    safetyBody:
      "نبيع عبر الإنترنت المنتجات المسموح بها فقط. تبقى الأدوية بوصفة طبية والمنتجات المنظمة متاحة بمرافقة الصيدلية.",
    safety1Title: "كتالوج محكم",
    safety1Body: "كل منتج مصنف حسب تنظيمه.",
    safety2Title: "مخزون محقق",
    safety2Body: "يتم التحقق من التوفر عند الطلب.",
    safety3Title: "بيانات محمية",
    safety3Body: "تُستخدم معلوماتك فقط لمعالجة طلبك.",
    faqEyebrow: "أسئلة شائعة",
    faqTitle: "كل ما تحتاج معرفته قبل الطلب",
    faqBody: "إجابات عن الأسئلة الأكثر شيوعًا حول الطلب والتوصيل.",
    faq1Q: "ما هي مدة التوصيل؟",
    faq1A:
      "تختلف حسب الولاية: 24 إلى 48 ساعة للجزائر وضواحيها، 2 إلى 4 أيام لمعظم الولايات، و4 إلى 7 أيام للجنوب الكبير. تظهر المدة الدقيقة عند الطلب.",
    faq2Q: "هل يمكنني الدفع عند الاستلام؟",
    faq2A: "نعم. الدفع عند الاستلام هو الخيار المتاح. لا يتم خصم أي مبلغ عبر الإنترنت.",
    faq3Q: "هل يمكنني طلب دواء بوصفة طبية؟",
    faq3A:
      "لا. لا تُباع الأدوية بوصفة طبية والمنتجات المنظمة عبر الإنترنت. اتصل بالصيدلية للحصول على مرافقة.",
    faq4Q: "كيف يتم تأكيد طلبي؟",
    faq4A:
      "بعد الإرسال، يتصل بك فريقنا للتحقق من المنتجات والعنوان وطريقة التوصيل. يبقى الطلب قيد الانتظار حتى هذا التأكيد.",
    calloutEyebrow: "متجر دواء كير",
    calloutTitle: "أساسيات مختارة بعناية.",
    calloutBody: "يتطور كتالوجنا حسب التوفر والمنتجات المسموح ببيعها عبر الإنترنت.",
    calloutCta: "استكشف الكتالوج",
    heroNote: "كتالوج محقق، وطلب مؤكد من طرف الصيدلي.",
    categoriesCount: "منتجات",
    newBadge: "جديد",
    deliveryStatWilayas: "الولايات المشمولة",
    deliveryStatFee: "رسوم التوصيل",
    deliveryStatTime: "المدة التقريبية",
    deliveryStatPayment: "الدفع",
    deliveryFrom: "ابتداءً من",
    deliveryDays: "أيام",
    deliveryPreviewNote:
      "معاينة محلية: الرسوم والمدد المعروضة تقريبية وسيتم تأكيدها من طرف الصيدلية.",
    faqMore: "سؤال آخر؟ اتصل بنا",
    editorialTag: "عالم",
    editorial3Title: "يومك منظّم",
    editorial3Body: "النظافة والإسعافات الأولية وأساسيات العائلة.",
    editorial3Cta: "اكتشف النظافة"
  },
  shop: {
    offersTitle: "عروض واختيارات",
    offersBody: "تعرّف على المنتجات التي اختارتها الصيدلية، حسب توفر المخزون.",
    filters: "تصفية",
    sort: "ترتيب حسب",
    sortFeatured: "اختيار",
    sortNewest: "الأحدث",
    sortPriceAsc: "السعر تصاعدي",
    sortPriceDesc: "السعر تنازلي",
    availability: "التوفر",
    inStockOnly: "المتوفر فقط",
    clear: "إعادة تعيين",
    categories: "الأقسام",
    results: "منتجات",
    apply: "تطبيق",
    allCategories: "كل الأقسام",
    refine: "تضييق الاختيار",
    priceRange: "نطاق السعر",
    minPrice: "أدنى سعر",
    maxPrice: "أقصى سعر",
    applyFilters: "تطبيق التصفية"
  },
  productPage: {
    deliveryEstimate: "التوصيل المتوقع",
    deliveryEstimateBody: "تُحسب الرسوم والمدة الدقيقة عند الطلب حسب ولايتك.",
    secure: "طلب محقق",
    secureBody: "يتحقق فريقنا من كل طلب هاتفيًا قبل التحضير.",
    advice: "لديك سؤال عن هذا المنتج؟",
    adviceBody: "يمكن لفريقنا مساعدتك في التحقق من الاستخدام أو الجرعة أو التوافق قبل الطلب.",
    adviceCta: "اطلب نصيحة",
    sku: "المرجع",
    share: "مشاركة",
    copyLink: "نسخ الرابط",
    copied: "تم نسخ الرابط"
  },
  category: {
    breadcrumb: "القسم",
    products: "منتجات في هذا القسم",
    viewAll: "كل المتجر",
    empty: "ستظهر منتجات هذا القسم عند نشرها.",
    sortBy: "ترتيب حسب"
  },
  footer: {
    shopTitle: "المتجر",
    helpTitle: "المساعدة والتوصيل",
    companyTitle: "دواء كير",
    contactTitle: "اتصل بنا",
    allProducts: "كل المنتجات",
    newArrivals: "وصل حديثًا",
    faq: "أسئلة شائعة",
    terms: "شروط الاستخدام",
    privacy: "الخصوصية",
    regulatory: "معلومات تنظيمية",
    about: "التزاماتنا",
    payment: "الدفع عند الاستلام",
    rights: "جميع الحقوق محفوظة.",
    prices: "الأسعار بالدينار الجزائري · الجزائر",
    follow: "تابع الصيدلية"
  },
  pages: {
    deliveryTitle: "التوصيل في الجزائر",
    deliveryBody:
      "نوصّل إلى 69 ولاية في الجزائر، إلى المنزل أو نقطة الاستلام. يتم تأكيد الرسوم والمدة الدقيقة قبل الإرسال.",
    deliveryTableTitle: "المناطق والمدد التقريبية",
    deliveryNote:
      "المبالغ المعروضة تقريبية. يُحسب السعر الدقيق عند الطلب حسب ولايتك وبلديتك.",
    contactTitle: "اتصل بنا",
    contactBody: "سؤال عن منتج أو طلب أو توصيل؟ يجيبك فريقنا خلال ساعات العمل.",
    contactPhone: "الهاتف",
    contactEmail: "البريد الإلكتروني",
    contactWhatsapp: "واتساب",
    contactHours: "ساعات العمل",
    contactHoursValue: "من السبت إلى الخميس، 9:00 – 17:00",
    contactAddress: "العنوان",
    contactAddressValue: "تُنشر بيانات الاتصال بعد إعداد الصيدلية.",
    contactNotice: "بيانات الاتصال المعروضة هي التي أعدّتها الصيدلية. لم يتم اختراعها.",
    contactPreviewNote:
      "معاينة محلية: بيانات الاتصال هذه تجريبية. يجب على الصيدلية إدخال بياناتها الحقيقية في لوحة الإدارة.",
    legalTitle: "معلومات قانونية",
    legalBody:
      "دواء كير صيدلية جزائرية على الإنترنت. يتم التحقق من الطلبات من طرف فريق الصيدلية قبل التحضير.",
    legalPrescriptionTitle: "الأدوية بوصفة طبية",
    legalPrescriptionBody:
      "لا تُباع الأدوية بوصفة طبية والمنتجات المنظمة عبر الإنترنت. تبقى متاحة بمرافقة الصيدلية.",
    legalPrivacyTitle: "البيانات الشخصية",
    legalPrivacyBody:
      "تُستخدم المعلومات المقدمة لمعالجة الطلب وتنظيم التوصيل والمتابعة. لا تُباع لأطراف أخرى.",
    legalTermsTitle: "شروط الطلب",
    legalTermsBody:
      "يُسجّل الطلب ثم يُؤكد هاتفيًا. يتم الدفع عند التوصيل. الأسعار معروضة بالدينار الجزائري.",
    legalReturnsTitle: "الإرجاع والشكاوى",
    legalReturnsBody:
      "لأي شكوى، اتصل بالصيدلية مع رقم طلبك. لا يمكن إرجاع منتجات الصحة إلا وفق الشروط المنصوص عليها في التنظيم.",
    deliveryCoverage: "الولايات المشمولة",
    deliverySearch: "ابحث عن ولاية…",
    deliveryAll: "كل الولايات",
    deliveryNoResults: "لا توجد ولاية مطابقة لهذا البحث.",
    deliveryMin: "الحد الأدنى للطلب",
    deliveryFree: "توصيل مجاني ابتداءً من",
    deliveryPreviewNote:
      "معاينة محلية: هذه الأسعار من بيانات العرض. يجب على الصيدلية إعداد مناطق التوصيل الحقيقية في الإدارة.",
    contactUnavailable:
      "بيانات اتصال الصيدلية غير معدّة بعد. ستظهر هنا بمجرد إدخالها في الإدارة.",
    contactWhatsappCta: "فتح واتساب",
    legalContactCta: "اتصل بنا"
  }
};

const en: StorefrontCopy = {
  common: {
    products: "products",
    product: "product",
    from: "From",
    days: "days",
    free: "Free",
    close: "Close",
    previous: "Previous",
    next: "Next",
    all: "All",
    price: "Price",
    quantity: "Quantity",
    reset: "Reset",
    apply: "Apply",
    optional: "optional",
    loading: "Loading…",
    error: "Something went wrong.",
    empty: "No results."
  },
  header: {
    deliverTo: "Deliver to",
    chooseWilaya: "Choose your wilaya",
    searchPlaceholder: "Search a medicine, skincare, brand…",
    searchAll: "Whole catalogue",
    allCategories: "All categories",
    account: "My account",
    cart: "Cart",
    menu: "Menu",
    close: "Close",
    help: "Need advice?",
    call: "Call the pharmacy",
    shop: "Shop",
    categories: "Categories",
    delivery: "Delivery",
    commitments: "Our commitments",
    contact: "Contact"
  },
  location: {
    title: "Where should we deliver?",
    body: "Choose your wilaya to see indicative fees and times.",
    search: "Search a wilaya…",
    all: "All wilayas",
    selected: "Selected wilaya",
    none: "No wilaya selected",
    close: "Close"
  },
  mega: {
    title: "Our departments",
    body: "Browse the products approved for online sale.",
    view: "View department",
    all: "Whole shop",
    newArrivals: "New arrivals",
    delivery: "Delivery in Algeria",
    commitments: "Our commitments",
    helpTitle: "Unsure about a product?",
    helpBody: "Our team helps you find the essentials suited to your needs.",
    helpCta: "Contact us"
  },
  home: {
    heroEyebrow: "PHARMACY, MADE SIMPLE",
    heroTitle: "Take care of yourself.",
    heroAccent: "With confidence.",
    heroBody:
      "A considered selection of health, wellbeing and parapharmacy products, with attentive support and organised delivery across Algeria.",
    heroCta: "Explore the shop",
    heroSecondary: "Browse departments",
    heroPoint1: "69 wilayas covered",
    heroPoint2: "Cash on delivery",
    heroPoint3: "Phone confirmation",
    heroCardEyebrow: "DAWACARE SELECTION",
    heroCardTitle: "Everyday essentials",
    heroCardBody: "Products chosen with care, based on the pharmacy’s real stock.",
    service1Title: "Considered selection",
    service1Body: "Products referenced with care",
    service2Title: "Organised delivery",
    service2Body: "Home or pickup point",
    service3Title: "Cash on delivery",
    service3Body: "You pay on receipt",
    service4Title: "A team that listens",
    service4Body: "Human confirmation of every order",
    categoriesEyebrow: "OUR DEPARTMENTS",
    categoriesTitle: "Find the essentials, by department",
    categoriesBody:
      "Clear departments to browse products approved for online sale and build your order.",
    categoriesCta: "View the whole shop",
    featuredEyebrow: "SELECTION",
    featuredTitle: "DAWACARE essentials",
    featuredBody: "A selection of products available in our catalogue, based on real stock.",
    featuredCta: "View all",
    newEyebrow: "NEW ARRIVALS",
    newTitle: "Recently added",
    newBody: "The latest products added to the pharmacy catalogue.",
    newCta: "See what’s new",
    editorialEyebrow: "OUR WORLD",
    editorialTitle: "Departments designed for everyday life",
    editorialBody: "Care for yourself, support little ones, and look after your balance.",
    editorial1Title: "Care for yourself",
    editorial1Body: "Simple, well-chosen care for skin, body and sun.",
    editorial1Cta: "Discover skincare",
    editorial2Title: "Grow well",
    editorial2Body: "Gentle essentials for little ones and their parents.",
    editorial2Cta: "Discover baby & mother",
    stepsEyebrow: "HOW TO ORDER",
    stepsTitle: "Four steps, one human confirmation",
    stepsBody: "From selection to delivery, every order is checked by our team.",
    step1Title: "Choose your products",
    step1Body: "Add your essentials to the cart and check availability.",
    step2Title: "Set your wilaya",
    step2Body: "Fees and timing appear for your area.",
    step3Title: "Phone confirmation",
    step3Body: "Our team checks your order before preparation.",
    step4Title: "Delivery and payment",
    step4Body: "You pay on receipt, at home or at a pickup point.",
    deliveryCta: "See delivery details",
    safetyEyebrow: "A CLEAR FRAMEWORK",
    safetyTitle: "A pharmacy with a controlled catalogue",
    safetyBody:
      "We only sell approved products online. Prescription medicines and regulated products remain available with the pharmacy’s support.",
    safety1Title: "Controlled catalogue",
    safety1Body: "Every product is classified according to its regulation.",
    safety2Title: "Verified stock",
    safety2Body: "Availability is checked when the order is placed.",
    safety3Title: "Protected data",
    safety3Body: "Your information is only used to process your order.",
    faqEyebrow: "FREQUENTLY ASKED",
    faqTitle: "Everything you need before ordering",
    faqBody: "Answers to the most common questions about ordering and delivery.",
    faq1Q: "What are the delivery times?",
    faq1A:
      "They depend on your wilaya: 24–48 h for Algiers and nearby, 2–4 days for most wilayas, 4–7 days for the deep south. The exact time appears at checkout.",
    faq2Q: "Can I pay on delivery?",
    faq2A: "Yes. Cash on delivery is the available option. No payment is taken online.",
    faq3Q: "Can I order a prescription medicine?",
    faq3A:
      "No. Prescription medicines and regulated products are not sold online. Contact the pharmacy for support.",
    faq4Q: "How is my order confirmed?",
    faq4A:
      "After submission, our team calls you to check the products, address and delivery method. The order stays pending until that confirmation.",
    calloutEyebrow: "THE DAWACARE SHOP",
    calloutTitle: "Essentials selected with care.",
    calloutBody:
      "Our catalogue evolves with availability and the products approved for online sale.",
    calloutCta: "Explore the catalogue",
    heroNote: "Checked catalogue, order confirmed by a pharmacist.",
    categoriesCount: "products",
    newBadge: "New",
    deliveryStatWilayas: "Wilayas served",
    deliveryStatFee: "Delivery fee",
    deliveryStatTime: "Indicative time",
    deliveryStatPayment: "Payment",
    deliveryFrom: "from",
    deliveryDays: "days",
    deliveryPreviewNote:
      "Local preview: fees and times shown are indicative and will be confirmed by the pharmacy.",
    faqMore: "Another question? Contact us",
    editorialTag: "World",
    editorial3Title: "Everyday life, organised",
    editorial3Body: "Hygiene, first aid and essentials for the whole family.",
    editorial3Cta: "Discover hygiene"
  },
  shop: {
    offersTitle: "Offers & selection",
    offersBody:
      "Explore the products the pharmacy has chosen to highlight, while stock lasts.",
    filters: "Filter",
    sort: "Sort by",
    sortFeatured: "Selection",
    sortNewest: "Newest",
    sortPriceAsc: "Price: low to high",
    sortPriceDesc: "Price: high to low",
    availability: "Availability",
    inStockOnly: "In stock only",
    clear: "Reset",
    categories: "Categories",
    results: "products",
    apply: "Apply",
    allCategories: "All categories",
    refine: "Refine selection",
    priceRange: "Price range",
    minPrice: "Min price",
    maxPrice: "Max price",
    applyFilters: "Apply filters"
  },
  productPage: {
    deliveryEstimate: "Estimated delivery",
    deliveryEstimateBody:
      "Exact fees and timing are calculated at checkout based on your wilaya.",
    secure: "Checked order",
    secureBody: "Our team confirms every order by phone before preparation.",
    advice: "Unsure about this product?",
    adviceBody:
      "Our team can help you check usage, dosage or compatibility before ordering.",
    adviceCta: "Ask for advice",
    sku: "Reference",
    share: "Share",
    copyLink: "Copy link",
    copied: "Link copied"
  },
  category: {
    breadcrumb: "Department",
    products: "products in this department",
    viewAll: "View the whole shop",
    empty: "Products in this department will appear once published.",
    sortBy: "Sort by"
  },
  footer: {
    shopTitle: "Shop",
    helpTitle: "Help & delivery",
    companyTitle: "DAWACARE",
    contactTitle: "Contact us",
    allProducts: "All products",
    newArrivals: "New arrivals",
    faq: "Frequently asked",
    terms: "Terms of use",
    privacy: "Privacy",
    regulatory: "Regulatory information",
    about: "Our commitments",
    payment: "Cash on delivery",
    rights: "All rights reserved.",
    prices: "Prices in DZD · Algeria",
    follow: "Follow the pharmacy"
  },
  pages: {
    deliveryTitle: "Delivery in Algeria",
    deliveryBody:
      "We deliver to all 69 wilayas of Algeria, at home or to a pickup point. Exact fees and timing are confirmed before dispatch.",
    deliveryTableTitle: "Indicative zones and times",
    deliveryNote:
      "Displayed amounts are indicative. The exact fee is calculated at checkout based on your wilaya and commune.",
    contactTitle: "Contact us",
    contactBody:
      "A question about a product, an order or delivery? Our team replies during opening hours.",
    contactPhone: "Phone",
    contactEmail: "Email",
    contactWhatsapp: "WhatsApp",
    contactHours: "Opening hours",
    contactHoursValue: "Saturday to Thursday, 9 am – 5 pm",
    contactAddress: "Address",
    contactAddressValue: "Details are published once the pharmacy is configured.",
    contactNotice:
      "The contact details shown here are those configured by the pharmacy. They are not invented.",
    contactPreviewNote:
      "Local preview: these details are demonstration values. The pharmacy must enter its real details in the admin.",
    legalTitle: "Legal information",
    legalBody:
      "DAWACARE is an Algerian online pharmacy. Orders are checked by the pharmacy team before preparation.",
    legalPrescriptionTitle: "Prescription medicines",
    legalPrescriptionBody:
      "Prescription medicines and regulated products are not sold online. They remain available with the pharmacy’s support.",
    legalPrivacyTitle: "Personal data",
    legalPrivacyBody:
      "The information you provide is used to process the order, organise delivery and provide support. It is not sold.",
    legalTermsTitle: "Order terms",
    legalTermsBody:
      "The order is recorded and then confirmed by phone. Payment is made on delivery. Prices are shown in DZD.",
    legalReturnsTitle: "Returns and complaints",
    legalReturnsBody:
      "For any complaint, contact the pharmacy with your order number. Health products can only be returned under the conditions set by regulation.",
    deliveryCoverage: "Wilayas served",
    deliverySearch: "Search a wilaya…",
    deliveryAll: "All wilayas",
    deliveryNoResults: "No wilaya matches this search.",
    deliveryMin: "Minimum order",
    deliveryFree: "Free delivery from",
    deliveryPreviewNote:
      "Local preview: these rates come from the demonstration dataset. The pharmacy must configure its real zones in the admin.",
    contactUnavailable:
      "The pharmacy contact details are not configured yet. They will appear here once entered in the admin.",
    contactWhatsappCta: "Open WhatsApp",
    legalContactCta: "Contact us"
  }
};

export const storefrontCopy: Record<Locale, StorefrontCopy> = { fr, ar, en };

export function getStorefrontCopy(locale: Locale): StorefrontCopy {
  return storefrontCopy[locale];
}
