import type { DeliveryCitySlug } from "@/lib/locations";

export const CITY_PAGE_SLUGS = [
  "tanger",
  "rabat",
  "berrechid",
  "el-jadida",
] as const satisfies readonly DeliveryCitySlug[];

export type CityPageSlug = (typeof CITY_PAGE_SLUGS)[number];
export type CityPageLocale = "fr" | "en" | "ar";

interface CityLocaleContent {
  metaDescription: string;
  heroTitle: string;
  intro: string;
  airport: string | null;
  deliveryNotes: string;
  whyHere: [string, string];
  faq: { question: string; answer: string }[];
}

type CityContentEntry = {
  ready: boolean;
} & Record<CityPageLocale, CityLocaleContent>;

export const CITY_CONTENT = {
  tanger: {
    ready: false,
    fr: {
      metaDescription:
        "TODO content : location voiture à Tanger, livrée en ville et à l’Aéroport Ibn Battouta. Détails à compléter avant prise en charge avec Kelvo Cars.",
      heroTitle: "Location de voiture à Tanger",
      intro:
        "TODO content : présentation de la location de voiture à Tanger et informations utiles pour votre séjour.",
      airport: "Aéroport Ibn Battouta",
      deliveryNotes:
        "TODO content : modalités de livraison à Tanger et à l'aéroport.",
      whyHere: [
        "TODO content : informations locales pour préparer vos déplacements à Tanger.",
        "TODO content : conseils pratiques à compléter avec les détails propres à la ville.",
      ],
      faq: [
        {
          question: "Comment organiser une livraison à Tanger ?",
          answer: "TODO content : les détails de livraison seront ajoutés.",
        },
        {
          question: "La voiture peut-elle être livrée à l'aéroport ?",
          answer: "TODO content : les modalités de livraison à l'aéroport seront précisées.",
        },
        {
          question: "Comment envoyer une demande de location ?",
          answer: "TODO content : les étapes de réservation seront ajoutées.",
        },
      ],
    },
    en: {
      metaDescription:
        "TODO content: car rental in Tangier, delivered in the city and at Ibn Battouta Airport. Local details will help you plan pickup with Kelvo Cars.",
      heroTitle: "Car rental in Tangier",
      intro:
        "TODO content: an introduction to car rental in Tangier and useful information for your stay.",
      airport: "Ibn Battouta Airport",
      deliveryNotes:
        "TODO content: delivery details for Tangier and its airport.",
      whyHere: [
        "TODO content: local information to help you plan trips around Tangier.",
        "TODO content: practical guidance to be completed with city-specific details.",
      ],
      faq: [
        {
          question: "How can I arrange delivery in Tangier?",
          answer: "TODO content: delivery details will be added.",
        },
        {
          question: "Can the car be delivered to the airport?",
          answer: "TODO content: airport delivery details will be added.",
        },
        {
          question: "How do I send a rental request?",
          answer: "TODO content: reservation steps will be added.",
        },
      ],
    },
    ar: {
      metaDescription:
        "محتوى TODO: كراء سيارة في طنجة مع التوصيل داخل المدينة وإلى مطار ابن بطوطة. ستضاف تفاصيل محلية لمساعدتك في التخطيط للاستلام من Kelvo Cars قريبًا.",
      heroTitle: "كراء سيارة في طنجة",
      intro:
        "محتوى TODO: مقدمة عن كراء السيارات في طنجة ومعلومات مفيدة لإقامتك.",
      airport: "مطار ابن بطوطة",
      deliveryNotes: "محتوى TODO: تفاصيل التوصيل في طنجة وإلى المطار.",
      whyHere: [
        "محتوى TODO: معلومات محلية للمساعدة في التخطيط لتنقلاتك في طنجة.",
        "محتوى TODO: نصائح عملية ستكتمل بتفاصيل خاصة بالمدينة.",
      ],
      faq: [
        {
          question: "كيف يمكن ترتيب التوصيل في طنجة؟",
          answer: "محتوى TODO: ستضاف تفاصيل التوصيل.",
        },
        {
          question: "هل يمكن توصيل السيارة إلى المطار؟",
          answer: "محتوى TODO: ستضاف تفاصيل التوصيل إلى المطار.",
        },
        {
          question: "كيف أرسل طلب كراء؟",
          answer: "محتوى TODO: ستضاف خطوات الحجز.",
        },
      ],
    },
  },
  rabat: {
    ready: false,
    fr: {
      metaDescription:
        "TODO content : location voiture à Rabat, livrée en ville et à l’Aéroport Rabat-Salé. Détails à compléter avant prise en charge avec Kelvo Cars.",
      heroTitle: "Location de voiture à Rabat",
      intro:
        "TODO content : présentation de la location de voiture à Rabat et informations utiles pour votre séjour.",
      airport: "Aéroport Rabat-Salé",
      deliveryNotes:
        "TODO content : modalités de livraison à Rabat et à l'aéroport.",
      whyHere: [
        "TODO content : informations locales pour préparer vos déplacements à Rabat.",
        "TODO content : conseils pratiques à compléter avec les détails propres à la ville.",
      ],
      faq: [
        {
          question: "Comment organiser une livraison à Rabat ?",
          answer: "TODO content : les détails de livraison seront ajoutés.",
        },
        {
          question: "La voiture peut-elle être livrée à l'aéroport ?",
          answer: "TODO content : les modalités de livraison à l'aéroport seront précisées.",
        },
        {
          question: "Comment envoyer une demande de location ?",
          answer: "TODO content : les étapes de réservation seront ajoutées.",
        },
      ],
    },
    en: {
      metaDescription:
        "TODO content: car rental in Rabat, delivered in the city and at Rabat-Salé Airport. Local details will help you plan pickup with Kelvo Cars.",
      heroTitle: "Car rental in Rabat",
      intro:
        "TODO content: an introduction to car rental in Rabat and useful information for your stay.",
      airport: "Rabat-Salé Airport",
      deliveryNotes:
        "TODO content: delivery details for Rabat and its airport.",
      whyHere: [
        "TODO content: local information to help you plan trips around Rabat.",
        "TODO content: practical guidance to be completed with city-specific details.",
      ],
      faq: [
        {
          question: "How can I arrange delivery in Rabat?",
          answer: "TODO content: delivery details will be added.",
        },
        {
          question: "Can the car be delivered to the airport?",
          answer: "TODO content: airport delivery details will be added.",
        },
        {
          question: "How do I send a rental request?",
          answer: "TODO content: reservation steps will be added.",
        },
      ],
    },
    ar: {
      metaDescription:
        "محتوى TODO: كراء سيارة في الرباط مع التوصيل داخل المدينة وإلى مطار الرباط سلا. ستضاف تفاصيل محلية لمساعدتك في التخطيط للاستلام من Kelvo Cars قريبًا.",
      heroTitle: "كراء سيارة في الرباط",
      intro:
        "محتوى TODO: مقدمة عن كراء السيارات في الرباط ومعلومات مفيدة لإقامتك.",
      airport: "مطار الرباط سلا",
      deliveryNotes: "محتوى TODO: تفاصيل التوصيل في الرباط وإلى المطار.",
      whyHere: [
        "محتوى TODO: معلومات محلية للمساعدة في التخطيط لتنقلاتك في الرباط.",
        "محتوى TODO: نصائح عملية ستكتمل بتفاصيل خاصة بالمدينة.",
      ],
      faq: [
        {
          question: "كيف يمكن ترتيب التوصيل في الرباط؟",
          answer: "محتوى TODO: ستضاف تفاصيل التوصيل.",
        },
        {
          question: "هل يمكن توصيل السيارة إلى المطار؟",
          answer: "محتوى TODO: ستضاف تفاصيل التوصيل إلى المطار.",
        },
        {
          question: "كيف أرسل طلب كراء؟",
          answer: "محتوى TODO: ستضاف خطوات الحجز.",
        },
      ],
    },
  },
  berrechid: {
    ready: false,
    fr: {
      metaDescription:
        "TODO content : location voiture à Berrechid, livraison en ville. Informations pratiques à compléter avec Kelvo Cars avant la prise en charge.",
      heroTitle: "Location de voiture à Berrechid",
      intro:
        "TODO content : présentation de la location de voiture à Berrechid et informations utiles pour votre séjour.",
      airport: null,
      deliveryNotes: "TODO content : modalités de livraison à Berrechid.",
      whyHere: [
        "TODO content : informations locales pour préparer vos déplacements à Berrechid.",
        "TODO content : conseils pratiques à compléter avec les détails propres à la ville.",
      ],
      faq: [
        {
          question: "Comment organiser une livraison à Berrechid ?",
          answer: "TODO content : les détails de livraison seront ajoutés.",
        },
        {
          question: "Où la voiture peut-elle être livrée ?",
          answer: "TODO content : les lieux de livraison seront précisés.",
        },
        {
          question: "Comment envoyer une demande de location ?",
          answer: "TODO content : les étapes de réservation seront ajoutées.",
        },
      ],
    },
    en: {
      metaDescription:
        "TODO content: car rental in Berrechid with city delivery. More local details will be added to help you plan pickup with Kelvo Cars in Morocco.",
      heroTitle: "Car rental in Berrechid",
      intro:
        "TODO content: an introduction to car rental in Berrechid and useful information for your stay.",
      airport: null,
      deliveryNotes: "TODO content: delivery details for Berrechid.",
      whyHere: [
        "TODO content: local information to help you plan trips around Berrechid.",
        "TODO content: practical guidance to be completed with city-specific details.",
      ],
      faq: [
        {
          question: "How can I arrange delivery in Berrechid?",
          answer: "TODO content: delivery details will be added.",
        },
        {
          question: "Where can the car be delivered?",
          answer: "TODO content: delivery locations will be specified.",
        },
        {
          question: "How do I send a rental request?",
          answer: "TODO content: reservation steps will be added.",
        },
      ],
    },
    ar: {
      metaDescription:
        "محتوى TODO: كراء سيارة في برشيد مع التوصيل داخل المدينة. ستضاف معلومات محلية حول التخطيط للاستلام من Kelvo Cars في المغرب، مع تحديث التفاصيل قريبًا.",
      heroTitle: "كراء سيارة في برشيد",
      intro:
        "محتوى TODO: مقدمة عن كراء السيارات في برشيد ومعلومات مفيدة لإقامتك.",
      airport: null,
      deliveryNotes: "محتوى TODO: تفاصيل التوصيل في برشيد.",
      whyHere: [
        "محتوى TODO: معلومات محلية للمساعدة في التخطيط لتنقلاتك في برشيد.",
        "محتوى TODO: نصائح عملية ستكتمل بتفاصيل خاصة بالمدينة.",
      ],
      faq: [
        {
          question: "كيف يمكن ترتيب التوصيل في برشيد؟",
          answer: "محتوى TODO: ستضاف تفاصيل التوصيل.",
        },
        {
          question: "أين يمكن توصيل السيارة؟",
          answer: "محتوى TODO: ستحدد أماكن التوصيل.",
        },
        {
          question: "كيف أرسل طلب كراء؟",
          answer: "محتوى TODO: ستضاف خطوات الحجز.",
        },
      ],
    },
  },
  "el-jadida": {
    ready: false,
    fr: {
      metaDescription:
        "TODO content : location voiture à El Jadida, livraison en ville. Informations pratiques à compléter avec Kelvo Cars avant la prise en charge.",
      heroTitle: "Location de voiture à El Jadida",
      intro:
        "TODO content : présentation de la location de voiture à El Jadida et informations utiles pour votre séjour.",
      airport: null,
      deliveryNotes: "TODO content : modalités de livraison à El Jadida.",
      whyHere: [
        "TODO content : informations locales pour préparer vos déplacements à El Jadida.",
        "TODO content : conseils pratiques à compléter avec les détails propres à la ville.",
      ],
      faq: [
        {
          question: "Comment organiser une livraison à El Jadida ?",
          answer: "TODO content : les détails de livraison seront ajoutés.",
        },
        {
          question: "Où la voiture peut-elle être livrée ?",
          answer: "TODO content : les lieux de livraison seront précisés.",
        },
        {
          question: "Comment envoyer une demande de location ?",
          answer: "TODO content : les étapes de réservation seront ajoutées.",
        },
      ],
    },
    en: {
      metaDescription:
        "TODO content: car rental in El Jadida with city delivery. More local details will be added to help you plan pickup with Kelvo Cars in Morocco.",
      heroTitle: "Car rental in El Jadida",
      intro:
        "TODO content: an introduction to car rental in El Jadida and useful information for your stay.",
      airport: null,
      deliveryNotes: "TODO content: delivery details for El Jadida.",
      whyHere: [
        "TODO content: local information to help you plan trips around El Jadida.",
        "TODO content: practical guidance to be completed with city-specific details.",
      ],
      faq: [
        {
          question: "How can I arrange delivery in El Jadida?",
          answer: "TODO content: delivery details will be added.",
        },
        {
          question: "Where can the car be delivered?",
          answer: "TODO content: delivery locations will be specified.",
        },
        {
          question: "How do I send a rental request?",
          answer: "TODO content: reservation steps will be added.",
        },
      ],
    },
    ar: {
      metaDescription:
        "محتوى TODO: كراء سيارة في الجديدة مع التوصيل داخل المدينة. ستضاف معلومات محلية حول التخطيط للاستلام من Kelvo Cars في المغرب، مع تحديث التفاصيل قريبًا.",
      heroTitle: "كراء سيارة في الجديدة",
      intro:
        "محتوى TODO: مقدمة عن كراء السيارات في الجديدة ومعلومات مفيدة لإقامتك.",
      airport: null,
      deliveryNotes: "محتوى TODO: تفاصيل التوصيل في الجديدة.",
      whyHere: [
        "محتوى TODO: معلومات محلية للمساعدة في التخطيط لتنقلاتك في الجديدة.",
        "محتوى TODO: نصائح عملية ستكتمل بتفاصيل خاصة بالمدينة.",
      ],
      faq: [
        {
          question: "كيف يمكن ترتيب التوصيل في الجديدة؟",
          answer: "محتوى TODO: ستضاف تفاصيل التوصيل.",
        },
        {
          question: "أين يمكن توصيل السيارة؟",
          answer: "محتوى TODO: ستحدد أماكن التوصيل.",
        },
        {
          question: "كيف أرسل طلب كراء؟",
          answer: "محتوى TODO: ستضاف خطوات الحجز.",
        },
      ],
    },
  },
} satisfies Record<CityPageSlug, CityContentEntry>;

export const CITY_PAGE_READINESS: Record<DeliveryCitySlug, boolean> = {
  tanger: CITY_CONTENT.tanger.ready,
  rabat: CITY_CONTENT.rabat.ready,
  casablanca: true,
  berrechid: CITY_CONTENT.berrechid.ready,
  "el-jadida": CITY_CONTENT["el-jadida"].ready,
  marrakech: true,
};

export const CITY_PAGE_LABELS: Record<
  CityPageLocale,
  {
    heroEyebrow: string;
    breadcrumbHome: string;
    breadcrumbCars: string;
    deliveryHeading: string;
    whyHeading: string;
    faqHeading: string;
    ctaHeading: string;
    ctaDescription: string;
    ctaButton: string;
  }
> = {
  fr: {
    heroEyebrow: "Location de voiture au Maroc",
    breadcrumbHome: "Accueil",
    breadcrumbCars: "Voitures",
    deliveryHeading: "Livraison",
    whyHeading: "Pourquoi louer une voiture à {city} ?",
    faqHeading: "Questions fréquentes",
    ctaHeading: "Préparez votre déplacement",
    ctaDescription: "TODO content : les informations de réservation seront bientôt complétées.",
    ctaButton: "Voir les voitures",
  },
  en: {
    heroEyebrow: "Car rental in Morocco",
    breadcrumbHome: "Home",
    breadcrumbCars: "Cars",
    deliveryHeading: "Delivery",
    whyHeading: "Why rent a car in {city}?",
    faqHeading: "Frequently asked questions",
    ctaHeading: "Plan your trip",
    ctaDescription: "TODO content: reservation information will be added soon.",
    ctaButton: "Browse cars",
  },
  ar: {
    heroEyebrow: "كراء السيارات في المغرب",
    breadcrumbHome: "الرئيسية",
    breadcrumbCars: "السيارات",
    deliveryHeading: "التوصيل",
    whyHeading: "لماذا تكرّي سيارة في {city}؟",
    faqHeading: "الأسئلة الشائعة",
    ctaHeading: "خطط لرحلتك",
    ctaDescription: "محتوى TODO: ستضاف معلومات الحجز قريبًا.",
    ctaButton: "تصفح السيارات",
  },
};

export function isCityContentSlug(value: string): value is CityPageSlug {
  return CITY_PAGE_SLUGS.some((slug) => slug === value);
}

export function isCityPageReady(slug: DeliveryCitySlug): boolean {
  return CITY_PAGE_READINESS[slug];
}
