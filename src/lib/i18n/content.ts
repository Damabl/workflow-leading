import type { PhotoCategory, Property, PropertySlug } from "../properties"
import { getProperty, PHOTO_CATEGORY_LABELS, PROPERTIES } from "../properties"
import type { Locale } from "./types"
import { messages } from "./messages"

type PropertyOverlay = {
  h1: string
  metaTitle: string
  metaDescription: string
  coverAlt: string
  heroPhotoAlt: string
  address: string
  shortLabel: string
  cardFacts: string[]
  availabilitySummary: string
  availabilityAreaLabel?: string
  description: string[]
  availability: Array<{ note: string; rate: string }>
  splitNote?: string
  rateTiers?: Array<{ rate: string; note: string }>
  specs: Array<{ label: string; value: string }>
  advantages: Array<{ label: string; text?: string }>
}

const kkOverlays: Record<PropertySlug, PropertyOverlay> = {
  "time-square": {
    h1: "Алматыдағы Time Square бизнес-орталығы",
    metaTitle: "Time Square — Алматыдағы А класты бизнес-орталықта офис жалдау | TMK WorkFlow",
    metaDescription:
      "Time Square — Алматы, Самал-3-тегі А класты бизнес-орталық. 2 және 3-қабаттарда 900 м² офис — 21 500 ₸/м²/ай ҚҚС-сыз, 1-қабатта 400 м² коммерция — 17 000 ₸/м²/ай ҚҚС-сыз.",
    coverAlt: "Алматыдағы Time Square бизнес-орталығы, көшеден көрініс",
    heroPhotoAlt: "Алматы, Самал-3 шағын ауданындағы А класты Time Square бизнес-орталығы, жерден көрініс",
    address: "Самал-3 шағын ауданы, 15/1, Алматы",
    shortLabel: "А класс · Самал-3",
    cardFacts: ["Офистер 21 500 ₸/м²", "Коммерция 17 000 ₸/м²", "Жер асты паркинг"],
    availabilitySummary: "2 және 3-қабаттарда офис блоктары, 1-қабатта коммерция",
    description: [
      "Алматы қаласының үздік локациясындағы А класты жаңа премиум бизнес-орталық. Заманауи инженерия, кәсіби PM және FM қызметтері, кепілдендірілген трафик, жоғары көлік қолжетімділігі және жоғары мәртебе — Time Square-де кепілдендірілген.",
    ],
    availability: [
      { note: "офис блогы, 2-қабат", rate: "21 500 ₸/м²/ай ҚҚС-сыз" },
      { note: "офис блогы, 3-қабат", rate: "21 500 ₸/м²/ай ҚҚС-сыз" },
      { note: "коммерция, 1-қабат", rate: "17 000 ₸/м²/ай ҚҚС-сыз" },
    ],
    splitNote: "Офистер мен коммерциялық алаңды бөлуге болады",
    specs: [
      { label: "Класс", value: "A" },
      { label: "Жалға жарамды алаң", value: "9 800 м²" },
      { label: "Мәртебесі", value: "пайдалануға берілген" },
      { label: "Салынған жылы", value: "2024" },
      { label: "Жалпы алаң", value: "10 000 м²" },
      { label: "Жоспарлау", value: "еркін" },
      { label: "Қабаттылығы", value: "3 қабат" },
      { label: "Төбе биіктігі", value: "3,5–4 м" },
      { label: "Лифтілер", value: "3" },
      { label: "Желдету", value: "кіріс-шығыс" },
      { label: "Кондиционерлеу", value: "орталық" },
      { label: "Жерүсті паркинг", value: "15 орын" },
      { label: "Жер асты паркинг", value: "72 орын" },
    ],
    advantages: [
      { label: "А класс", text: "Үздік бизнес-орталық" },
      { label: "Панорамалық шынылау", text: "Күндізгі жарық көбірек, көшеге жақсы көрініс" },
      { label: "Заманауи инженерлік жүйелер", text: "Және кәсіби FM қызметтері" },
      {
        label: "Жоғары жылдамдықты лифтілер",
        text: "Жүк көтергіштігі 1600 кг, 18 адамға есептелген 3 лифт",
      },
      { label: "Жер асты паркинг", text: "72 көлік орнына" },
      { label: "Тәулік бойы күзет", text: "Қауіпсіздік 24/7" },
      { label: "Кәсіби басқарушы компания", text: "Нарықта 2017 жылдан бері" },
      {
        label: "Дамыған инфрақұрылым",
        text: "Жанында дүкендер, СОО, дәріханалар, банкоматтар, электромобильдерге арналған зарядтау станциялары",
      },
    ],
  },
  venus: {
    h1: "Алматыдағы Venus бизнес-орталығы",
    metaTitle: "Venus — Алматыдағы А класты бизнес-орталықта офис жалдау | TMK WorkFlow",
    metaDescription:
      "Venus — Алматы, Медеу ауданы, Елебеков к. 10/1-дегі А класты бизнес-орталық. 70 және 96 м² офистер, ставка 21 500 ₸/м²/ай ҚҚС-сыз. Төбе 4 м, жерүсті паркинг.",
    coverAlt: "Алматыдағы Venus бизнес-орталығы, дроннан көрініс",
    heroPhotoAlt: "Алматы, Елебеков к. 10/1-дегі А класты Venus бизнес-орталығы, дроннан тау аясында",
    address: "Елебеков к., 10/1, Медеу ауданы, Алматы",
    shortLabel: "А класс · Медеу ауданы",
    cardFacts: ["Офистер 70 және 96 м²", "21 500 ₸/м²/ай ҚҚС-сыз", "All inclusive"],
    availabilitySummary: "Офистер 70 және 96 м²",
    description: [
      "Іскер Алматының қақ ортасындағы сервистік офис. Бірыңғай ставка 21 500 ₸/м²/ай ҚҚС-сыз. Ставкаға жиһаз, интернет, пайдалану шығындары, коммуналдық қызметтер және жөндеу кіреді. Келіссөз бөлмелері, акустикалық кабиналар, ESG стандарттары, PropTech инновациялары және дамыған инфрақұрылым.",
    ],
    availability: [
      { note: "3 кабинет", rate: "21 500 ₸/м²/ай ҚҚС-сыз" },
      { note: "дайын офис", rate: "21 500 ₸/м²/ай ҚҚС-сыз" },
    ],
    splitNote:
      "Ставкаға жиһаз, интернет, пайдалану шығындары, коммуналдық қызметтер және жөндеу кіреді.",
    specs: [
      { label: "Класс", value: "A" },
      { label: "Мәртебесі", value: "пайдалануға берілген" },
      { label: "Салынған жылы", value: "2021" },
      { label: "Жоспарлау", value: "кабинеттер" },
      { label: "Төбе биіктігі", value: "4 м" },
      { label: "Лифтілер", value: "2" },
      { label: "Желдету", value: "кіріс-шығыс" },
      { label: "Кондиционерлеу", value: "жергілікті" },
      { label: "Паркинг", value: "жерүсті" },
    ],
    advantages: [
      { label: "А класс" },
      { label: "Төбе биіктігі — 4 м" },
      { label: "Кабинеттік жоспарлау" },
      { label: "2 лифт" },
      { label: "Кіріс-шығыс желдету" },
      { label: "Жергілікті кондиционерлеу" },
      { label: "Жерүсті паркинг" },
    ],
  },
  "koktem-towers": {
    h1: "Алматыдағы Koktem Towers бизнес-орталығы",
    metaTitle: "Koktem Towers — Алматы, Достық 180-дегі А класты офис жалдау | TMK WorkFlow",
    metaDescription:
      "Koktem Towers — Алматы, Достық даңғылы, 180-дегі А класты бизнес-орталық. 3-қабатта 95 м² офис және 9-қабат толығымен — 642 м². Жерүсті және жер асты паркинг.",
    coverAlt: "Алматыдағы Koktem Towers бизнес-орталығының қасбеті",
    heroPhotoAlt: "А класты Koktem Towers бизнес-орталығы, Достық даңғылы 180, Алматы, дроннан көрініс",
    address: "Достық даңғылы, 180, Медеу ауданы, Алматы",
    shortLabel: "А класс · Достық даңғылы",
    cardFacts: ["Open Space / кабинеттер", "9-қабат толығымен — 642 м²", "Жерүсті және жер асты паркинг"],
    availabilitySummary: "3-қабаттағы офис және 9-қабат толығымен",
    description: [
      "Қаланың CBD аймағындағы культтік нысан, Big 4 консалтингтік компаниялары мен FMCG көшбасшыларының таңдауы, орналасуы жағынан да, форматтардың кең таңдауы жағынан да ұзақ мерзімді жалгер үшін мінсіз шешім.",
    ],
    availability: [
      { note: "3-қабат, 3 кабинет", rate: "18 000 ₸/м²/ай ҚҚС-сыз" },
      { note: "9-қабат толығымен", rate: "18 000 ₸/м²/ай ҚҚС-сыз" },
    ],
    rateTiers: [
      { rate: "18 000 ₸/м²/ай ҚҚС-сыз", note: "жоспарлауды өзгертпей базалық жөндеу" },
      { rate: "21 000 ₸/м²/ай ҚҚС-сыз", note: "ТТ бойынша жөндеу + клининг" },
      { rate: "25 000 ₸/м²/ай ҚҚС-сыз", note: "сервистік офис" },
    ],
    specs: [
      { label: "Класс", value: "A" },
      { label: "Мәртебесі", value: "пайдалануға берілген" },
      { label: "Салынған жылы", value: "2011" },
      { label: "Жоспарлау", value: "Open Space / кабинеттер" },
      { label: "Лифтілер", value: "3" },
      { label: "Желдету", value: "кіріс-шығыс" },
      { label: "Кондиционерлеу", value: "орталық" },
      { label: "Паркинг", value: "жерүсті — қонақтарға, жер асты — жалгерлерге" },
    ],
    advantages: [
      { label: "А класс" },
      { label: "Open Space және кабинеттік жоспарлау" },
      { label: "3 лифт" },
      { label: "Кіріс-шығыс желдету" },
      { label: "Орталық кондиционерлеу" },
      { label: "Жерүсті қонақ және жер асты паркинг" },
    ],
  },
  "koktem-grand": {
    h1: "Алматыдағы Koktem Grand бизнес-орталығы",
    metaTitle: "Koktem Grand — Достық 210-дағы B+ класты офис жалдау, Алматы | TMK WorkFlow",
    metaDescription:
      "Koktem Grand — Алматы, Достық даңғылы, 210-дағы B+ класты бизнес-орталық. 150–1 250 м² офистер, ставка 18 100 ₸/м²/ай ҚҚС-сыз.",
    coverAlt: "Алматыдағы Koktem Grand бизнес-орталығының қасбеті",
    heroPhotoAlt: "B+ класты Koktem Grand бизнес-орталығы, Достық даңғылы 210, Алматы",
    address: "Достық даңғылы, 210, Медеу ауданы, Алматы",
    shortLabel: "B+ класс · Достық даңғылы",
    cardFacts: ["150 м²-ден 1 250 м²-ге дейін офистер", "18 100 ₸/м²/ай ҚҚС-сыз", "Жерүсті және жер асты паркинг"],
    availabilitySummary: "150 м²-ден 1 250 м²-ге дейін офистер",
    availabilityAreaLabel: "150–1 250 м²",
    description: [
      "Достық даңғылындағы B+ класты бизнес-орталық: еркін жоспарлау, орталық кондиционерлеу және паркинг. Ставкаға коммуналдық қызметтер, OPEX, әрлеу және жиһаз кіреді; тазалау мен интернет бөлек төленеді.",
    ],
    availability: [
      { note: "офис", rate: "18 100 ₸/м²/ай ҚҚС-сыз" },
      { note: "офис", rate: "18 100 ₸/м²/ай ҚҚС-сыз" },
      { note: "офис", rate: "18 100 ₸/м²/ай ҚҚС-сыз" },
      { note: "9-қабат", rate: "18 100 ₸/м²/ай ҚҚС-сыз" },
    ],
    splitNote:
      "Ставкаға коммуналдық қызметтер, OPEX, әрлеу және жиһаз кіреді. Тазалау мен интернет бөлек төленеді.",
    specs: [
      { label: "Класс", value: "B+" },
      { label: "Мәртебесі", value: "пайдалануға берілген" },
      { label: "Салынған жылы", value: "2014" },
      { label: "Жалпы алаң", value: "56 000 м²" },
      { label: "Жоспарлау", value: "еркін" },
      { label: "Қабаттылығы", value: "14 қабат" },
      { label: "Төбе биіктігі", value: "3,5 м" },
      { label: "Лифтілер", value: "бар" },
      { label: "Желдету", value: "кіріс-шығыс" },
      { label: "Кондиционерлеу", value: "орталық" },
      { label: "Сейсмотөзімділік", value: "9" },
      { label: "Жерүсті паркинг", value: "50 орын" },
      { label: "Жер асты паркинг", value: "130 орын" },
    ],
    advantages: [
      { label: "B+ класс" },
      { label: "Еркін жоспарлау" },
      { label: "Төбе биіктігі — 3,5 м" },
      { label: "Лифтілер" },
      { label: "Кіріс-шығыс желдету" },
      { label: "Орталық кондиционерлеу" },
      { label: "50 жерүсті және 130 жер асты орын" },
      { label: "Достық даңғылы, 210" },
    ],
  },
}

const enOverlays: Record<PropertySlug, PropertyOverlay> = {
  "time-square": {
    h1: "Time Square business center in Almaty",
    metaTitle: "Time Square — Class A office lease in Almaty | TMK WorkFlow",
    metaDescription:
      "Time Square — Class A business center in Samal-3, Almaty. Office blocks 900 m² on floors 2 and 3 — 21 500 ₸/m²/month excl. VAT; retail 400 m² — 17 000 ₸/m²/month excl. VAT.",
    coverAlt: "Time Square business center in Almaty, street view",
    heroPhotoAlt: "Class A Time Square business center in Samal-3, Almaty, ground view",
    address: "Samal-3 microdistrict, 15/1, Almaty",
    shortLabel: "Class A · Samal-3",
    cardFacts: ["Offices 21 500 ₸/m²", "Retail 17 000 ₸/m²", "Underground parking"],
    availabilitySummary: "Office blocks on floors 2 and 3, retail on floor 1",
    description: [
      "A new premium Class A business center in a top location in Almaty. Modern engineering, professional PM and FM services, steady foot traffic, excellent transport access, and prestige — guaranteed at Time Square.",
    ],
    availability: [
      { note: "office block, floor 2", rate: "21 500 ₸/m²/month excl. VAT" },
      { note: "office block, floor 3", rate: "21 500 ₸/m²/month excl. VAT" },
      { note: "retail, floor 1", rate: "17 000 ₸/m²/month excl. VAT" },
    ],
    splitNote: "Office and retail areas can be subdivided",
    specs: [
      { label: "Class", value: "A" },
      { label: "Leasable area", value: "9,800 m²" },
      { label: "Status", value: "commissioned" },
      { label: "Year built", value: "2024" },
      { label: "Total area", value: "10,000 m²" },
      { label: "Layout", value: "open" },
      { label: "Floors", value: "3 floors" },
      { label: "Ceiling height", value: "3.5–4 m" },
      { label: "Elevators", value: "3" },
      { label: "Ventilation", value: "supply-exhaust" },
      { label: "Air conditioning", value: "central" },
      { label: "Ground parking", value: "15 spaces" },
      { label: "Underground parking", value: "72 spaces" },
    ],
    advantages: [
      { label: "Class A", text: "Top-tier business center" },
      { label: "Panoramic glazing", text: "More daylight and street views" },
      { label: "Modern engineering systems", text: "And professional FM services" },
      {
        label: "High-speed elevators",
        text: "3 elevators, 1,600 kg capacity, designed for 18 people",
      },
      { label: "Underground parking", text: "72 parking spaces" },
      { label: "24/7 security", text: "Security around the clock" },
      { label: "Professional property management", text: "On the market since 2017" },
      {
        label: "Developed infrastructure",
        text: "Shops, malls, pharmacies, ATMs, and EV charging nearby",
      },
    ],
  },
  venus: {
    h1: "Venus business center in Almaty",
    metaTitle: "Venus — Class A office lease in Almaty | TMK WorkFlow",
    metaDescription:
      "Venus — Class A business center in Medeu District, Almaty, 10/1 Yelebekov St. Offices 70 and 96 m², rate 21 500 ₸/m²/month excl. VAT. 4 m ceilings, ground parking.",
    coverAlt: "Venus business center in Almaty, drone view",
    heroPhotoAlt: "Class A Venus business center at 10/1 Yelebekov St., Almaty, drone view with mountains",
    address: "10/1 Yelebekov St., Medeu District, Almaty",
    shortLabel: "Class A · Medeu District",
    cardFacts: ["Offices 70 and 96 m²", "21 500 ₸/m²/month excl. VAT", "All inclusive"],
    availabilitySummary: "Offices 70 and 96 m²",
    description: [
      "A serviced office in the heart of business Almaty. Unified rate 21 500 ₸/m²/month excl. VAT. The rate includes furniture, internet, operating expenses, utilities, and fit-out. Meeting rooms, acoustic pods, ESG standards, PropTech innovations, and developed infrastructure.",
    ],
    availability: [
      { note: "3 cabins", rate: "21 500 ₸/m²/month excl. VAT" },
      { note: "ready office", rate: "21 500 ₸/m²/month excl. VAT" },
    ],
    splitNote:
      "The rate includes furniture, internet, operating expenses, utilities, and fit-out.",
    specs: [
      { label: "Class", value: "A" },
      { label: "Status", value: "commissioned" },
      { label: "Year built", value: "2021" },
      { label: "Layout", value: "cabins" },
      { label: "Ceiling height", value: "4 m" },
      { label: "Elevators", value: "2" },
      { label: "Ventilation", value: "supply-exhaust" },
      { label: "Air conditioning", value: "local" },
      { label: "Parking", value: "ground" },
    ],
    advantages: [
      { label: "Class A" },
      { label: "Ceiling height — 4 m" },
      { label: "Cabin layout" },
      { label: "2 elevators" },
      { label: "Supply-exhaust ventilation" },
      { label: "Local air conditioning" },
      { label: "Ground parking" },
    ],
  },
  "koktem-towers": {
    h1: "Koktem Towers business center in Almaty",
    metaTitle: "Koktem Towers — Class A office lease on Dostyk 180, Almaty | TMK WorkFlow",
    metaDescription:
      "Koktem Towers — Class A business center at 180 Dostyk Avenue, Almaty. 95 m² office on floor 3 and entire floor 9 — 642 m². Ground and underground parking.",
    coverAlt: "Facade of Koktem Towers business center in Almaty",
    heroPhotoAlt: "Class A Koktem Towers business center, 180 Dostyk Avenue, Almaty, drone view",
    address: "180 Dostyk Avenue, Medeu District, Almaty",
    shortLabel: "Class A · Dostyk Avenue",
    cardFacts: ["Open Space / cabins", "Entire floor 9 — 642 m²", "Ground and underground parking"],
    availabilitySummary: "Office on floor 3 and entire floor 9",
    description: [
      "An iconic property in the city CBD, the preferred choice of Big 4 consultancies and FMCG leaders — an ideal long-term lease solution for location and a wide choice of formats.",
    ],
    availability: [
      { note: "floor 3, 3 cabins", rate: "18,000 ₸/m²/month excl. VAT" },
      { note: "entire floor 9", rate: "18,000 ₸/m²/month excl. VAT" },
    ],
    rateTiers: [
      { rate: "18,000 ₸/m²/month excl. VAT", note: "basic fit-out without layout changes" },
      { rate: "21,000 ₸/m²/month excl. VAT", note: "fit-out per brief + cleaning" },
      { rate: "25,000 ₸/m²/month excl. VAT", note: "serviced office" },
    ],
    specs: [
      { label: "Class", value: "A" },
      { label: "Status", value: "commissioned" },
      { label: "Year built", value: "2011" },
      { label: "Layout", value: "Open Space / cabins" },
      { label: "Elevators", value: "3" },
      { label: "Ventilation", value: "supply-exhaust" },
      { label: "Air conditioning", value: "central" },
      { label: "Parking", value: "ground for guests, underground for tenants" },
    ],
    advantages: [
      { label: "Class A" },
      { label: "Open Space and cabin layout" },
      { label: "3 elevators" },
      { label: "Supply-exhaust ventilation" },
      { label: "Central air conditioning" },
      { label: "Guest ground and underground parking" },
    ],
  },
  "koktem-grand": {
    h1: "Koktem Grand business center in Almaty",
    metaTitle: "Koktem Grand — Class B+ office lease at Dostyk 210 in Almaty | TMK WorkFlow",
    metaDescription:
      "Koktem Grand — Class B+ business center at 210 Dostyk Avenue, Almaty. Offices from 150 to 1 250 m², rate 18 100 ₸/m²/month excl. VAT.",
    coverAlt: "Facade of Koktem Grand business center in Almaty",
    heroPhotoAlt: "Class B+ Koktem Grand business center, 210 Dostyk Avenue, Almaty, drone view",
    address: "210 Dostyk Avenue, Medeu District, Almaty",
    shortLabel: "Class B+ · Dostyk Avenue",
    cardFacts: ["Offices from 150 to 1 250 m²", "18 100 ₸/m²/month excl. VAT", "Ground and underground parking"],
    availabilitySummary: "Offices from 150 to 1 250 m²",
    availabilityAreaLabel: "from 150 to 1 250 m²",
    description: [
      "A Class B+ business center on Dostyk Avenue: open layout, central air conditioning, and parking. The rate includes utilities, OPEX, fit-out, and furniture; cleaning and internet are paid separately.",
    ],
    availability: [
      { note: "office", rate: "18 100 ₸/m²/month excl. VAT" },
      { note: "office", rate: "18 100 ₸/m²/month excl. VAT" },
      { note: "office", rate: "18 100 ₸/m²/month excl. VAT" },
      { note: "floor 9", rate: "18 100 ₸/m²/month excl. VAT" },
    ],
    splitNote:
      "The rate includes utilities, OPEX, fit-out, and furniture. Cleaning and internet are paid separately.",
    specs: [
      { label: "Class", value: "B+" },
      { label: "Status", value: "commissioned" },
      { label: "Year built", value: "2014" },
      { label: "Total area", value: "56 000 m²" },
      { label: "Layout", value: "open" },
      { label: "Floors", value: "14 floors" },
      { label: "Ceiling height", value: "3.5 m" },
      { label: "Elevators", value: "yes" },
      { label: "Ventilation", value: "supply-exhaust" },
      { label: "Air conditioning", value: "central" },
      { label: "Seismic resistance", value: "9" },
      { label: "Ground parking", value: "50 spaces" },
      { label: "Underground parking", value: "130 spaces" },
    ],
    advantages: [
      { label: "Class B+" },
      { label: "Open layout" },
      { label: "Ceiling height — 3.5 m" },
      { label: "Elevators" },
      { label: "Supply-exhaust ventilation" },
      { label: "Central air conditioning" },
      { label: "50 ground and 130 underground spaces" },
      { label: "210 Dostyk Avenue" },
    ],
  },
}

const enEcosystem = {
  title: "TMK WorkFlow — more than a lease",
  paragraphs: [
    "TMK is not just a landlord but an entry point into a working business ecosystem. Leasing an office in TMK WorkFlow gives your company access to the group’s partner network: retail, automotive, finance, services — we help tenants who have something to offer each other find common ground. TMK’s administrative resources open doors to specialist organizations and support negotiations at the executive level — from idea to signed agreements. Inside the ecosystem, real money and client flows take shape: your business turnover grows together with your neighbors in the building.",
    "Proof — not promises, but closed deals: office lease grew into cross-investments and a joint venture (Qaitadan, TMK Techno Horizon); furniture supply — into site development (Pomo Design Center); MFO office lease — into a financial partnership with Doscar Group auto dealers.",
    "WorkFlow tenants also get priority access to the group’s digital and marketing audits — diagnosing business growth points starts as early as the move-in stage.",
  ],
}

const kkEcosystem = {
  title: "TMK WorkFlow — жалға алудан да артық",
  paragraphs: [
    "TMK — жай ғана жалға беруші емес, жұмыс істеп тұрған бизнес-экожүйеге кіру нүктесі. TMK WorkFlow-та офис жалдай отырып, компания топтың серіктестік желісіне қол жеткізеді: бөлшек сауда, автобизнес, қаржы, сервистер — бір-біріне ұсынары бар жалгерлерге ортақ тіл табуға көмектесеміз. TMK әкімшілік ресурсы бейінді құрылымдарға шығуды және бірінші тұлғалар деңгейіндегі келіссөздерді сүйемелдеуді ашады — идеядан қол қойылған уағдаластықтарға дейін. Экожүйе ішінде нақты ақшалай және клиенттік ағындар қалыптасады: бизнесіңіздің айналымы ғимараттағы көршілердің айналымымен бірге өседі.",
    "Растау — уәде емес, болған мәмілелер: офис жалдау кросс-инвестициялар мен бірлескен компанияға (Qaitadan, TMK Techno Horizon), жиһаз жеткізу учаскені игеруге (Pomo Design Center), МҚҰ офисін жалдау Doscar Group автодилерімен қаржылық әріптестікке ұласты.",
    "Қосымша WorkFlow жалгерлері топтың digital- және маркетинг-аудиттеріне басым қолжетімділік алады — бизнестің өсу нүктелерін диагностикалау көшу кезеңінен-ақ басталады.",
  ],
}

function applyOverlay(property: Property, overlay: PropertyOverlay): Property {
  return {
    ...property,
    h1: overlay.h1,
    metaTitle: overlay.metaTitle,
    metaDescription: overlay.metaDescription,
    coverAlt: overlay.coverAlt,
    heroPhotoAlt: overlay.heroPhotoAlt,
    address: overlay.address,
    shortLabel: overlay.shortLabel,
    cardFacts: overlay.cardFacts,
    availabilitySummary: overlay.availabilitySummary,
    availabilityAreaLabel: overlay.availabilityAreaLabel ?? property.availabilityAreaLabel,
    description: overlay.description,
    availability: property.availability.map((item, index) => ({
      ...item,
      note: overlay.availability[index]?.note ?? item.note,
      rate: overlay.availability[index]?.rate ?? item.rate,
    })),
    splitNote: overlay.splitNote ?? property.splitNote,
    rateTiers: property.rateTiers?.map((tier, index) => ({
      rate: overlay.rateTiers?.[index]?.rate ?? tier.rate,
      note: overlay.rateTiers?.[index]?.note ?? tier.note,
    })),
    specs: property.specs.map((spec, index) => ({
      label: overlay.specs[index]?.label ?? spec.label,
      value: overlay.specs[index]?.value ?? spec.value,
    })),
    advantages: property.advantages.map((item, index) => ({
      ...item,
      label: overlay.advantages[index]?.label ?? item.label,
      text: overlay.advantages[index]?.text ?? item.text,
    })),
  }
}

export function getLocalizedProperty(slug: PropertySlug, locale: Locale): Property {
  const property = getProperty(slug)
  if (locale === "ru") return property
  if (locale === "en") return applyOverlay(property, enOverlays[slug])
  return applyOverlay(property, kkOverlays[slug])
}

export function getLocalizedProperties(locale: Locale): Property[] {
  return PROPERTIES.map((property) => getLocalizedProperty(property.slug, locale))
}

export function getLocalizedEcosystem(locale: Locale) {
  if (locale === "ru") {
    return {
      title: "TMK WorkFlow — больше, чем аренда",
      paragraphs: [
        "TMK — не просто арендодатель, а точка входа в работающую бизнес-экосистему. Арендуя офис в TMK WorkFlow, компания получает доступ к партнёрской сети группы: ретейл, автобизнес, финансы, сервисы — арендаторам, которым есть что предложить друг другу, мы помогаем найти общий язык. Административный ресурс TMK открывает выход на профильные структуры и сопровождение переговоров на уровне первых лиц — от идеи до подписанных договорённостей. Внутри экосистемы выстраиваются реальные денежные и клиентские потоки: оборот вашего бизнеса растёт вместе с оборотами соседей по зданию.",
        "Подтверждение — не обещания, а состоявшиеся сделки: аренда офиса переросла в кросс-инвестиции и совместную компанию (Qaitadan, TMK Techno Horizon), поставка мебели — в девелопмент участка (Pomo Design Center), аренда офиса МФО — в финансовое партнёрство с автодилером Doscar Group.",
        "Дополнительно арендаторы WorkFlow получают приоритетный доступ к digital- и маркетинг-аудитам группы — диагностика точек роста бизнеса начинается уже на этапе переезда.",
      ],
    }
  }
  if (locale === "en") return enEcosystem
  return kkEcosystem
}

export function getPhotoCategoryLabel(category: PhotoCategory, locale: Locale): string {
  if (locale === "ru") return PHOTO_CATEGORY_LABELS[category]
  if (locale === "en") return messages.en.photoCategories[category] ?? PHOTO_CATEGORY_LABELS[category]
  return messages.kk.photoCategories[category] ?? PHOTO_CATEGORY_LABELS[category]
}
