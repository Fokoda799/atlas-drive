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
  "tanger": {
    "ready": true,
    "fr": {
      "metaDescription": "Location de voiture à Tanger, livrée à votre adresse ou à l'aéroport Ibn Battouta. Livraison payante selon la zone. Demande en ligne, réponse par WhatsApp.",
      "heroTitle": "Location de voiture à Tanger avec livraison",
      "intro": "Louez une voiture à Tanger et recevez-la à votre adresse ou à l'aéroport Ibn Battouta. Envoyez votre demande en ligne : nous vous répondons par téléphone ou WhatsApp, de 8h à 22h, heure du Maroc.",
      "airport": "Aéroport Ibn Battouta",
      "deliveryNotes": "Livraison à l'adresse de votre choix à Tanger ou à l'aéroport Ibn Battouta.\nLa livraison est payante. Le tarif dépend de la zone et vous est annoncé à la confirmation.\nLe paiement et la caution se font en espèces. Le contrat est signé à la remise de la voiture.",
      "whyHere": [
        "Tanger est la porte d'entrée du nord du Maroc. Beaucoup de voyageurs y arrivent par l'aéroport ou par le port, puis continuent vers Asilah, Tétouan et Chefchaouen, ou vers Rabat et Casablanca par l'autoroute.",
        "Une voiture livrée à votre arrivée vous évite de chercher une agence avec vos bagages. Vous indiquez la date et le lieu, nous préparons la remise."
      ],
      "faq": [
        {
          "question": "Livrez-vous la voiture à l'aéroport Ibn Battouta ?",
          "answer": "Oui. Choisissez « Aéroport » dans le formulaire. La livraison est payante et le tarif dépend de la zone."
        },
        {
          "question": "Quelles sont les conditions pour louer à Tanger ?",
          "answer": "Il faut avoir 18 ans minimum et un permis de plus de 2 ans. Le contrat est signé à la remise de la voiture."
        },
        {
          "question": "Comment payer ?",
          "answer": "En espèces uniquement, pour la location comme pour la caution."
        }
      ]
    },
    "en": {
      "metaDescription": "Car rental in Tangier, delivered to your address or Ibn Battouta Airport. Delivery fee by zone. Request online and we reply by phone or WhatsApp.",
      "heroTitle": "Car rental in Tangier with delivery",
      "intro": "Rent a car in Tangier and get it at your address or at Ibn Battouta Airport. Send your request online: we reply by phone or WhatsApp, every day from 8am to 10pm Morocco time.",
      "airport": "Ibn Battouta Airport",
      "deliveryNotes": "Delivery to the address of your choice in Tangier or to Ibn Battouta Airport.\nDelivery is charged. The fee depends on the zone and is confirmed when we answer your request.\nPayment and the deposit are in cash. The contract is signed when the car is handed over.",
      "whyHere": [
        "Tangier is the gateway to northern Morocco. Many travelers arrive at the airport or the port, then head to Asilah, Tetouan and Chefchaouen, or to Rabat and Casablanca by motorway.",
        "A car delivered on arrival saves you from looking for an office with your luggage. You tell us the date and place, and we prepare the handover."
      ],
      "faq": [
        {
          "question": "Do you deliver the car to Ibn Battouta Airport?",
          "answer": "Yes. Choose \"Airport\" in the form. Delivery is charged and the fee depends on the zone."
        },
        {
          "question": "What are the requirements to rent in Tangier?",
          "answer": "You must be at least 18 and have held a license for more than 2 years. The contract is signed when the car is handed over."
        },
        {
          "question": "How do I pay?",
          "answer": "In cash only, for the rental and for the deposit."
        }
      ]
    },
    "ar": {
      "metaDescription": "كراء سيارة في طنجة مع التوصيل إلى عنوانك أو إلى مطار ابن بطوطة. التوصيل مؤدى عنه حسب المنطقة. أرسل طلبك عبر الإنترنت.",
      "heroTitle": "كراء سيارة في طنجة مع التوصيل",
      "intro": "اكترِ سيارة في طنجة واستلمها في عنوانك أو في مطار ابن بطوطة. أرسل طلبك عبر الإنترنت وسنرد عليك بالهاتف أو عبر واتساب، كل يوم من الثامنة صباحًا إلى العاشرة مساءً بتوقيت المغرب.",
      "airport": "مطار ابن بطوطة",
      "deliveryNotes": "التوصيل إلى العنوان الذي تختاره في طنجة أو إلى مطار ابن بطوطة.\nالتوصيل مؤدى عنه، ويختلف ثمنه حسب المنطقة، ونخبرك به عند تأكيد الطلب.\nيتم أداء الكراء ومبلغ الضمان نقدًا، ويوقَّع العقد عند تسليم السيارة.",
      "whyHere": [
        "طنجة بوابة شمال المغرب. يصل إليها كثير من المسافرين عبر المطار أو الميناء، ثم يتابعون نحو أصيلة وتطوان وشفشاون، أو نحو الرباط والدار البيضاء عبر الطريق السيار.",
        "سيارة تصلك عند وصولك توفر عليك البحث عن وكالة وأنت تحمل أمتعتك. تخبرنا بتاريخ ومكان الاستلام، ونحن نجهز التسليم."
      ],
      "faq": [
        {
          "question": "هل تسلمون السيارة في مطار ابن بطوطة؟",
          "answer": "نعم. اختر «مطار» في النموذج. التوصيل مؤدى عنه ويختلف ثمنه حسب المنطقة."
        },
        {
          "question": "ما شروط الكراء في طنجة؟",
          "answer": "يجب ألا يقل سنك عن 18 سنة وأن تتوفر على رخصة سياقة مضى عليها أكثر من سنتين. يوقَّع العقد عند تسليم السيارة."
        },
        {
          "question": "كيف يتم الأداء؟",
          "answer": "نقدًا فقط، سواء للكراء أو لمبلغ الضمان."
        }
      ]
    }
  },
  "rabat": {
    "ready": true,
    "fr": {
      "metaDescription": "Location de voiture à Rabat, livrée à votre adresse ou à l'aéroport Rabat-Salé. Livraison payante selon la zone. Demande en ligne, réponse par WhatsApp.",
      "heroTitle": "Location de voiture à Rabat avec livraison",
      "intro": "Louez une voiture à Rabat et recevez-la à votre adresse ou à l'aéroport Rabat-Salé. Envoyez votre demande en ligne : nous vous répondons par téléphone ou WhatsApp, de 8h à 22h, heure du Maroc.",
      "airport": "Aéroport Rabat-Salé",
      "deliveryNotes": "Livraison à l'adresse de votre choix à Rabat ou à l'aéroport Rabat-Salé.\nLa livraison est payante. Le tarif dépend de la zone et vous est annoncé à la confirmation.\nLe paiement et la caution se font en espèces. Le contrat est signé à la remise de la voiture.",
      "whyHere": [
        "Rabat est la capitale du Maroc. On s'y déplace pour les rendez-vous administratifs, les missions professionnelles, ou pour visiter la Kasbah des Oudayas et la tour Hassan.",
        "La ville est reliée à Casablanca par l'autoroute, à environ une heure de route, et à Tanger vers le nord. Une voiture livrée à Rabat vous laisse circuler à votre rythme, y compris pour une journée dans une autre ville."
      ],
      "faq": [
        {
          "question": "Livrez-vous la voiture à l'aéroport Rabat-Salé ?",
          "answer": "Oui. Choisissez « Aéroport » dans le formulaire. La livraison est payante et le tarif dépend de la zone."
        },
        {
          "question": "Quelles sont les conditions pour louer à Rabat ?",
          "answer": "Il faut avoir 18 ans minimum et un permis de plus de 2 ans. Le contrat est signé à la remise de la voiture."
        },
        {
          "question": "Comment envoyer ma demande ?",
          "answer": "Remplissez le formulaire avec la ville, la date et le type de voiture. Nous confirmons par téléphone ou WhatsApp."
        }
      ]
    },
    "en": {
      "metaDescription": "Car rental in Rabat, delivered to your address or Rabat-Salé Airport. Delivery fee by zone. Request online and we reply by phone or WhatsApp.",
      "heroTitle": "Car rental in Rabat with delivery",
      "intro": "Rent a car in Rabat and get it at your address or at Rabat-Salé Airport. Send your request online: we reply by phone or WhatsApp, every day from 8am to 10pm Morocco time.",
      "airport": "Rabat-Salé Airport",
      "deliveryNotes": "Delivery to the address of your choice in Rabat or to Rabat-Salé Airport.\nDelivery is charged. The fee depends on the zone and is confirmed when we answer your request.\nPayment and the deposit are in cash. The contract is signed when the car is handed over.",
      "whyHere": [
        "Rabat is the capital of Morocco. People come for administrative appointments, business trips, or to visit the Kasbah of the Udayas and the Hassan Tower.",
        "The city is linked to Casablanca by motorway, about an hour away, and to Tangier to the north. A car delivered in Rabat lets you move at your own pace, including for a day in another city."
      ],
      "faq": [
        {
          "question": "Do you deliver the car to Rabat-Salé Airport?",
          "answer": "Yes. Choose \"Airport\" in the form. Delivery is charged and the fee depends on the zone."
        },
        {
          "question": "What are the requirements to rent in Rabat?",
          "answer": "You must be at least 18 and have held a license for more than 2 years. The contract is signed when the car is handed over."
        },
        {
          "question": "How do I send my request?",
          "answer": "Fill in the form with the city, the date and the car type. We confirm by phone or WhatsApp."
        }
      ]
    },
    "ar": {
      "metaDescription": "كراء سيارة في الرباط مع التوصيل إلى عنوانك أو إلى مطار الرباط سلا. التوصيل مؤدى عنه حسب المنطقة. أرسل طلبك عبر الإنترنت.",
      "heroTitle": "كراء سيارة في الرباط مع التوصيل",
      "intro": "اكترِ سيارة في الرباط واستلمها في عنوانك أو في مطار الرباط سلا. أرسل طلبك عبر الإنترنت وسنرد عليك بالهاتف أو عبر واتساب، كل يوم من الثامنة صباحًا إلى العاشرة مساءً بتوقيت المغرب.",
      "airport": "مطار الرباط سلا",
      "deliveryNotes": "التوصيل إلى العنوان الذي تختاره في الرباط أو إلى مطار الرباط سلا.\nالتوصيل مؤدى عنه، ويختلف ثمنه حسب المنطقة، ونخبرك به عند تأكيد الطلب.\nيتم أداء الكراء ومبلغ الضمان نقدًا، ويوقَّع العقد عند تسليم السيارة.",
      "whyHere": [
        "الرباط هي عاصمة المغرب. يقصدها الناس لقضاء أغراض إدارية أو مهنية، أو لزيارة قصبة الأوداية وصومعة حسان.",
        "ترتبط المدينة بالدار البيضاء عبر الطريق السيار على بعد نحو ساعة، وبطنجة في اتجاه الشمال. سيارة تُسلَّم لك في الرباط تتيح لك التنقل بالوتيرة التي تناسبك، ولو ليوم واحد في مدينة أخرى."
      ],
      "faq": [
        {
          "question": "هل تسلمون السيارة في مطار الرباط سلا؟",
          "answer": "نعم. اختر «مطار» في النموذج. التوصيل مؤدى عنه ويختلف ثمنه حسب المنطقة."
        },
        {
          "question": "ما شروط الكراء في الرباط؟",
          "answer": "يجب ألا يقل سنك عن 18 سنة وأن تتوفر على رخصة سياقة مضى عليها أكثر من سنتين. يوقَّع العقد عند تسليم السيارة."
        },
        {
          "question": "كيف أرسل طلبي؟",
          "answer": "املأ النموذج بالمدينة والتاريخ ونوع السيارة. نؤكد لك الطلب بالهاتف أو عبر واتساب."
        }
      ]
    }
  },
  "berrechid": {
    "ready": true,
    "fr": {
      "metaDescription": "Location de voiture à Berrechid, livrée à l'adresse de votre choix, sur l'axe Casablanca–Marrakech. Livraison payante selon la zone. Demande en ligne.",
      "heroTitle": "Location de voiture à Berrechid avec livraison",
      "intro": "Louez une voiture à Berrechid et recevez-la à l'adresse de votre choix. Envoyez votre demande en ligne : nous vous répondons par téléphone ou WhatsApp, de 8h à 22h, heure du Maroc.",
      "airport": null,
      "deliveryNotes": "Livraison à l'adresse de votre choix à Berrechid.\nLa livraison est payante. Le tarif dépend de la zone et vous est annoncé à la confirmation.\nLe paiement et la caution se font en espèces. Le contrat est signé à la remise de la voiture.",
      "whyHere": [
        "Berrechid se trouve à environ 30 km au sud de Casablanca, sur l'axe Casablanca–Marrakech. C'est une ville d'activité où l'on circule surtout en voiture.",
        "Une voiture livrée chez vous évite le détour par Casablanca. Vous pouvez ensuite rejoindre Casablanca, Settat ou Marrakech à votre rythme."
      ],
      "faq": [
        {
          "question": "Livrez-vous la voiture à Berrechid ?",
          "answer": "Oui, à l'adresse de votre choix. La livraison est payante et le tarif dépend de la zone."
        },
        {
          "question": "Quelles sont les conditions pour louer ?",
          "answer": "Il faut avoir 18 ans minimum et un permis de plus de 2 ans. Le contrat est signé à la remise de la voiture."
        },
        {
          "question": "Comment payer ?",
          "answer": "En espèces uniquement, pour la location comme pour la caution."
        }
      ]
    },
    "en": {
      "metaDescription": "Car rental in Berrechid, delivered to the address of your choice on the Casablanca–Marrakech route. Delivery fee by zone. Request online.",
      "heroTitle": "Car rental in Berrechid with delivery",
      "intro": "Rent a car in Berrechid and get it at the address of your choice. Send your request online: we reply by phone or WhatsApp, every day from 8am to 10pm Morocco time.",
      "airport": null,
      "deliveryNotes": "Delivery to the address of your choice in Berrechid.\nDelivery is charged. The fee depends on the zone and is confirmed when we answer your request.\nPayment and the deposit are in cash. The contract is signed when the car is handed over.",
      "whyHere": [
        "Berrechid is about 30 km south of Casablanca, on the Casablanca–Marrakech route. It is a working town where most people get around by car.",
        "A car delivered to your door saves the detour through Casablanca. You can then reach Casablanca, Settat or Marrakech at your own pace."
      ],
      "faq": [
        {
          "question": "Do you deliver the car in Berrechid?",
          "answer": "Yes, to the address of your choice. Delivery is charged and the fee depends on the zone."
        },
        {
          "question": "What are the requirements to rent?",
          "answer": "You must be at least 18 and have held a license for more than 2 years. The contract is signed when the car is handed over."
        },
        {
          "question": "How do I pay?",
          "answer": "In cash only, for the rental and for the deposit."
        }
      ]
    },
    "ar": {
      "metaDescription": "كراء سيارة في برشيد مع التوصيل إلى العنوان الذي تختاره، على محور الدار البيضاء ومراكش. التوصيل مؤدى عنه حسب المنطقة.",
      "heroTitle": "كراء سيارة في برشيد مع التوصيل",
      "intro": "اكترِ سيارة في برشيد واستلمها في العنوان الذي تختاره. أرسل طلبك عبر الإنترنت وسنرد عليك بالهاتف أو عبر واتساب، كل يوم من الثامنة صباحًا إلى العاشرة مساءً بتوقيت المغرب.",
      "airport": null,
      "deliveryNotes": "التوصيل إلى العنوان الذي تختاره في برشيد.\nالتوصيل مؤدى عنه، ويختلف ثمنه حسب المنطقة، ونخبرك به عند تأكيد الطلب.\nيتم أداء الكراء ومبلغ الضمان نقدًا، ويوقَّع العقد عند تسليم السيارة.",
      "whyHere": [
        "تقع برشيد على بعد نحو 30 كيلومترًا جنوب الدار البيضاء، على محور الدار البيضاء ومراكش. هي مدينة نشيطة يتنقل فيها الناس غالبًا بالسيارة.",
        "سيارة تُسلَّم لك عند بابك توفر عليك المرور عبر الدار البيضاء. بعد ذلك يمكنك الوصول إلى الدار البيضاء أو سطات أو مراكش بالوتيرة التي تناسبك."
      ],
      "faq": [
        {
          "question": "هل تسلمون السيارة في برشيد؟",
          "answer": "نعم، في العنوان الذي تختاره. التوصيل مؤدى عنه ويختلف ثمنه حسب المنطقة."
        },
        {
          "question": "ما شروط الكراء؟",
          "answer": "يجب ألا يقل سنك عن 18 سنة وأن تتوفر على رخصة سياقة مضى عليها أكثر من سنتين. يوقَّع العقد عند تسليم السيارة."
        },
        {
          "question": "كيف يتم الأداء؟",
          "answer": "نقدًا فقط، سواء للكراء أو لمبلغ الضمان."
        }
      ]
    }
  },
  "el-jadida": {
    "ready": true,
    "fr": {
      "metaDescription": "Location de voiture à El Jadida, livrée à l'adresse de votre choix sur la côte atlantique. Livraison payante selon la zone. Demande en ligne.",
      "heroTitle": "Location de voiture à El Jadida avec livraison",
      "intro": "Louez une voiture à El Jadida et recevez-la à l'adresse de votre choix. Envoyez votre demande en ligne : nous vous répondons par téléphone ou WhatsApp, de 8h à 22h, heure du Maroc.",
      "airport": null,
      "deliveryNotes": "Livraison à l'adresse de votre choix à El Jadida.\nLa livraison est payante. Le tarif dépend de la zone et vous est annoncé à la confirmation.\nLe paiement et la caution se font en espèces. Le contrat est signé à la remise de la voiture.",
      "whyHere": [
        "El Jadida se trouve à environ 100 km au sud-ouest de Casablanca, sur la côte atlantique. Sa cité portugaise, Mazagan, est classée au patrimoine mondial de l'UNESCO.",
        "En voiture, on rejoint facilement Azemmour, Sidi Bouzid ou Oualidia. Une voiture livrée à votre adresse vous laisse choisir vos étapes, sans dépendre des horaires de transport."
      ],
      "faq": [
        {
          "question": "Livrez-vous la voiture à El Jadida ?",
          "answer": "Oui, à l'adresse de votre choix. La livraison est payante et le tarif dépend de la zone."
        },
        {
          "question": "Quelles sont les conditions pour louer ?",
          "answer": "Il faut avoir 18 ans minimum et un permis de plus de 2 ans. Le contrat est signé à la remise de la voiture."
        },
        {
          "question": "Comment payer ?",
          "answer": "En espèces uniquement, pour la location comme pour la caution."
        }
      ]
    },
    "en": {
      "metaDescription": "Car rental in El Jadida, delivered to the address of your choice on the Atlantic coast. Delivery fee by zone. Request online and get a reply on WhatsApp.",
      "heroTitle": "Car rental in El Jadida with delivery",
      "intro": "Rent a car in El Jadida and get it at the address of your choice. Send your request online: we reply by phone or WhatsApp, every day from 8am to 10pm Morocco time.",
      "airport": null,
      "deliveryNotes": "Delivery to the address of your choice in El Jadida.\nDelivery is charged. The fee depends on the zone and is confirmed when we answer your request.\nPayment and the deposit are in cash. The contract is signed when the car is handed over.",
      "whyHere": [
        "El Jadida is about 100 km south-west of Casablanca, on the Atlantic coast. Its Portuguese city, Mazagan, is a UNESCO World Heritage Site.",
        "By car you can easily reach Azemmour, Sidi Bouzid or Oualidia. A car delivered to your address lets you choose your own stops, without depending on transport timetables."
      ],
      "faq": [
        {
          "question": "Do you deliver the car in El Jadida?",
          "answer": "Yes, to the address of your choice. Delivery is charged and the fee depends on the zone."
        },
        {
          "question": "What are the requirements to rent?",
          "answer": "You must be at least 18 and have held a license for more than 2 years. The contract is signed when the car is handed over."
        },
        {
          "question": "How do I pay?",
          "answer": "In cash only, for the rental and for the deposit."
        }
      ]
    },
    "ar": {
      "metaDescription": "كراء سيارة في الجديدة مع التوصيل إلى العنوان الذي تختاره، على ساحل المحيط الأطلسي. التوصيل مؤدى عنه حسب المنطقة.",
      "heroTitle": "كراء سيارة في الجديدة مع التوصيل",
      "intro": "اكترِ سيارة في الجديدة واستلمها في العنوان الذي تختاره. أرسل طلبك عبر الإنترنت وسنرد عليك بالهاتف أو عبر واتساب، كل يوم من الثامنة صباحًا إلى العاشرة مساءً بتوقيت المغرب.",
      "airport": null,
      "deliveryNotes": "التوصيل إلى العنوان الذي تختاره في الجديدة.\nالتوصيل مؤدى عنه، ويختلف ثمنه حسب المنطقة، ونخبرك به عند تأكيد الطلب.\nيتم أداء الكراء ومبلغ الضمان نقدًا، ويوقَّع العقد عند تسليم السيارة.",
      "whyHere": [
        "تقع الجديدة على بعد نحو 100 كيلومتر جنوب غرب الدار البيضاء، على ساحل المحيط الأطلسي. وتُعد مدينتها البرتغالية، مازاغان، من مواقع التراث العالمي لليونسكو.",
        "بالسيارة يمكنك الوصول بسهولة إلى أزمور وسيدي بوزيد والواليدية. سيارة تُسلَّم لك في عنوانك تتيح لك اختيار محطاتك دون الاعتماد على مواعيد النقل."
      ],
      "faq": [
        {
          "question": "هل تسلمون السيارة في الجديدة؟",
          "answer": "نعم، في العنوان الذي تختاره. التوصيل مؤدى عنه ويختلف ثمنه حسب المنطقة."
        },
        {
          "question": "ما شروط الكراء؟",
          "answer": "يجب ألا يقل سنك عن 18 سنة وأن تتوفر على رخصة سياقة مضى عليها أكثر من سنتين. يوقَّع العقد عند تسليم السيارة."
        },
        {
          "question": "كيف يتم الأداء؟",
          "answer": "نقدًا فقط، سواء للكراء أو لمبلغ الضمان."
        }
      ]
    }
  }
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
