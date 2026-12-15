import type { Locale } from "./types"

export interface Messages {
  nav: {
    objects: string
    contactUs: string
    openMenu: string
    closeMenu: string
    call: string
    tagline: string
  }
  footer: {
    about: string
    objects: string
    contacts: string
    rights: string
    privacy: string
  }
  common: {
    whatsapp: string
    selectOffice: string
    bookViewing: string
    sendRequest: string
    submitting: string
    orCall: string
    closeForm: string
    privacyPolicy: string
    privacyConsent: string
    privacyConsentPrefix: string
    privacyConsentSuffix: string
    withoutVat: string
  }
  home: {
    seoTitle: string
    seoDescription: string
    objectsEyebrow: string
    objectsTitle: string
    objectsDescription: string
    viewObject: string
    availabilityEyebrow: string
    availabilityTitle: string
    availabilityColumns: { property: string; floor: string; area: string; rate: string; action: string }
    /** {value} — площадь или сумма */
    areaFrom: string
    rateFrom: string
    /** {unit} — «м²/мес без НДС» */
    ratePer: string
    book: string
    mapEyebrow: string
    mapTitle: string
    mapDescription: string
    viewingEyebrow: string
    viewingTitle: string
    viewingDescription: string
  }
  hero: {
    eyebrow: string
    title: string
    titleAccent: string
    description: string
    cta: string
    objectsLine: string
  }
  formats: {
    eyebrow: string
    title: string
    description: string
    cards: Array<{ title: string; text: string; imageAlt: string }>
  }
  property: {
    about: string
    address: string
    availabilityEyebrow: string
    availabilityTitle: string
    specsEyebrow: string
    specsTitle: string
    advantagesEyebrow: string
    advantagesTitle: string
    galleryEyebrow: string
    galleryTitle: string
    galleryHint: string
    showAllPhotos: string
    photosCount: string
    otherEyebrow: string
    otherTitle: string
    otherDescription: string
    viewingTitle: string
    selectAreaAria: string
    openPhotosAria: string
    ratesTitle: string
    allPhotos: string
  }
  form: {
    name: string
    company: string
    phone: string
    email: string
    property: string
    propertyPlaceholder: string
    helpSelectProperty: string
    comment: string
    commentPlaceholder: string
    namePlaceholder: string
    companyPlaceholder: string
    emailPlaceholder: string
    nameRequired: string
    phoneRequired: string
    phoneIncomplete: string
    emailInvalid: string
    propertyRequired: string
    propertyInvalid: string
    consentRequired: string
    success: string
    errorRetry: string
    writeWhatsApp: string
    honeypot: string
  }
  leadModal: {
    heroSelect: { title: string; description: string }
    homeSelect: { title: string; description: string }
    serviced: { title: string; description: string }
    viewing: { title: string; description: string }
    headerContact: { title: string; description: string }
    propertyContact: { title: string; description: string }
    footerContact: { title: string; description: string }
  }
  whatsappGate: {
    title: string
    description: string
    submit: string
    fallbackHint: string
    openWhatsApp: string
    consent: string
    phoneError: string
  }
  photoCategories: Record<string, string>
  notFound: {
    title: string
    description: string
    home: string
  }
  privacy: {
    title: string
    seoTitle: string
    seoDescription: string
  }
}

const ru: Messages = {
  nav: {
    objects: "Объекты",
    contactUs: "Связаться с нами",
    openMenu: "Открыть меню",
    closeMenu: "Закрыть меню",
    call: "Позвонить",
    tagline: "Коммерческая недвижимость",
  },
  footer: {
    about:
      "Офисные и коммерческие помещения в Алматы. Подберём формат под задачи вашей компании и сопроводим от заявки до заезда.",
    objects: "Объекты",
    contacts: "Контакты",
    rights: "Все права защищены.",
    privacy: "Политика конфиденциальности",
  },
  common: {
    whatsapp: "WhatsApp",
    selectOffice: "Подобрать офис",
    bookViewing: "Записаться на просмотр",
    sendRequest: "Отправить заявку",
    submitting: "Отправляем…",
    orCall: "Или позвоните:",
    closeForm: "Закрыть форму",
    privacyPolicy: "политикой конфиденциальности",
    privacyConsent: "Я согласен на обработку персональных данных в соответствии с",
    privacyConsentPrefix: "Я согласен на обработку персональных данных в соответствии с",
    privacyConsentSuffix: ".",
    withoutVat: "без НДС",
  },
  home: {
    seoTitle: "TMK WorkFlow — офисы и коммерческие помещения в аренду в Алматы",
    seoDescription:
      "Аренда офисов в Алматы: бизнес-центры классов А и B+ — Time Square, Venus и Koktem Grand. Подберём объект и формат офиса под задачи компании.",
    objectsEyebrow: "Бизнес-центры",
    objectsTitle: "Выберите объект",
    objectsDescription:
      "Бизнес-центры классов А и B+: премиальные офисы и сервисные пространства в ключевых деловых локациях Алматы. Выберите объект, чтобы изучить планировки и условия аренды.",
    viewObject: "Смотреть",
    availabilityEyebrow: "Доступно сейчас",
    availabilityTitle: "Актуальные площади по всем БЦ",
    availabilityColumns: {
      property: "Бизнес-центр",
      floor: "Этаж / блок",
      area: "Площадь",
      rate: "Ставка",
      action: "Запись на просмотр",
    },
    areaFrom: "от {value}",
    rateFrom: "от {value}",
    ratePer: "за {unit}",
    book: "Записаться",
    mapEyebrow: "Подбор офиса",
    mapTitle: "Не знаете, какой офис выбрать?",
    mapDescription:
      "Оставьте заявку — подберём подходящий бизнес-центр и формат офиса под задачи вашей компании.",
    viewingEyebrow: "Запись на просмотр",
    viewingTitle: "Посмотрите вживую",
    viewingDescription:
      "Оставьте заявку — согласуем удобное время, покажем свободные помещения и ответим на вопросы по условиям аренды.",
  },
  hero: {
    eyebrow: "КОММЕРЧЕСКАЯ НЕДВИЖИМОСТЬ · АЛМАТЫ",
    title: "Офисы для бизнеса",
    titleAccent: "в Алматы",
    description:
      "Подберём офис, сервисное пространство или решение под ключ под задачи вашей компании. Сопроводим от заявки до заезда.",
    cta: "Подобрать офис",
    objectsLine: "Time Square · Venus · Koktem Grand",
  },
  formats: {
    eyebrow: "ФОРМАТЫ ОФИСНЫХ РЕШЕНИЙ",
    title: "Под разные задачи бизнеса",
    description:
      "Эти форматы помогают точнее описать запрос в заявке — выбор формата не ограничивает каталог.",
    cards: [
      {
        title: "Офис",
        text: "Классический офис в бизнес-центре под аренду: выбираете площадь и этаж под структуру команды.",
        imageAlt: "Современное офисное пространство с зоной отдыха и переговорными",
      },
      {
        title: "Сервисный офис",
        text: "Готовое рабочее пространство с мебелью, инфраструктурой и обслуживанием — можно заехать быстрее.",
        imageAlt: "Сервисный офис с мебелью и лаунж-зоной",
      },
      {
        title: "Офис под ключ",
        text: "Решение под задачи бизнеса: подбор, планировка и подготовка пространства к заезду.",
        imageAlt: "Свободное помещение под отделку офиса под ключ",
      },
    ],
  },
  property: {
    about: "Об объекте",
    address: "Адрес",
    availabilityEyebrow: "Свободно к аренде",
    availabilityTitle: "Доступные площади",
    specsEyebrow: "Характеристики",
    specsTitle: "Краткая карточка объекта",
    advantagesEyebrow: "Преимущества",
    advantagesTitle: "Основные преимущества",
    galleryEyebrow: "Фотографии",
    galleryTitle: "Как выглядит",
    galleryHint: "Нажмите на фотографию, чтобы открыть её в увеличенном виде.",
    showAllPhotos: "Показать все фото",
    photosCount: "фото",
    otherEyebrow: "Другие объекты",
    otherTitle: "Другие бизнес-центры TMK WorkFlow",
    otherDescription:
      "Откройте страницу объекта, чтобы посмотреть свободные площади, характеристики и фотографии.",
    viewingTitle: "Посмотрите {name} вживую",
    selectAreaAria: "Записаться на просмотр: {area}",
    openPhotosAria: "Открыть фото: {area}",
    ratesTitle: "Ставки",
    allPhotos: "Все",
  },
  form: {
    name: "Имя",
    company: "Компания",
    phone: "Телефон",
    email: "Email",
    property: "Интересующий объект",
    propertyPlaceholder: "Выберите объект",
    helpSelectProperty: "Помогите подобрать",
    comment: "Комментарий",
    commentPlaceholder: "Нужная площадь, сроки заезда, пожелания",
    namePlaceholder: "Как к вам обращаться",
    companyPlaceholder: "Название компании",
    emailPlaceholder: "name@company.kz",
    nameRequired: "Укажите имя",
    phoneRequired: "Укажите телефон",
    phoneIncomplete: "Введите номер полностью: +7 (___) ___-__-__",
    emailInvalid: "Проверьте адрес электронной почты",
    propertyRequired: "Выберите объект",
    propertyInvalid: "Выберите объект из списка",
    consentRequired: "Необходимо согласие на обработку персональных данных",
    success: "Спасибо! Заявка успешно отправлена. Наш менеджер свяжется с вами в ближайшее время",
    errorRetry:
      "Попробуйте отправить ещё раз или напишите нам в WhatsApp — ответим быстро.",
    writeWhatsApp: "Написать в WhatsApp",
    honeypot: "Не заполняйте это поле",
  },
  leadModal: {
    heroSelect: {
      title: "Подобрать офис",
      description: "Оставьте контакты — подберём подходящие варианты и вернёмся с предложением.",
    },
    homeSelect: {
      title: "Подобрать офис",
      description:
        "Оставьте заявку — подберём подходящий бизнес-центр и формат офиса под задачи вашей компании.",
    },
    serviced: {
      title: "Подобрать сервисный офис",
      description: "Расскажем о свободных сервисных пространствах и условиях заезда.",
    },
    viewing: {
      title: "Записаться на просмотр",
      description: "Согласуем удобное время и покажем свободные помещения.",
    },
    headerContact: {
      title: "Связаться с нами",
      description: "Оставьте заявку — менеджер свяжется с вами в ближайшее время.",
    },
    propertyContact: {
      title: "Связаться с нами",
      description: "Оставьте заявку — менеджер свяжется с вами в ближайшее время.",
    },
    footerContact: {
      title: "Связаться с нами",
      description: "Оставьте заявку — менеджер свяжется с вами в ближайшее время.",
    },
  },
  whatsappGate: {
    title: "Оставьте телефон, чтобы связаться в WhatsApp",
    description: "Мы откроем WhatsApp после отправки телефона",
    submit: "Перейти в WhatsApp",
    fallbackHint: "Если WhatsApp не открылся автоматически, нажмите кнопку ниже.",
    openWhatsApp: "Открыть WhatsApp",
    consent: "Нажимая кнопку, вы соглашаетесь на обработку персональных данных",
    phoneError: "Введите номер полностью: +7 (___) ___-__-__",
  },
  photoCategories: {
    facade: "Фасад с дрона",
    ground: "Вид с земли",
    entrance: "Входная группа",
    hall: "Холл",
    commerce: "Коммерция",
    kitchen: "Кухня",
    meeting: "Переговорные",
    offices: "Офисы",
    office3: "Офис, 3 этаж",
    office9: "Офис, 9 этаж",
    elevators: "Лифты",
    common: "Общие зоны",
    parking: "Паркинг",
    renders: "Рендеры проекта",
    infrastructure: "Инфраструктура",
  },
  notFound: {
    title: "Страница не найдена",
    description: "Такой страницы нет. Вернитесь на главную или выберите объект.",
    home: "На главную",
  },
  privacy: {
    title: "Политика конфиденциальности",
    seoTitle: "Политика конфиденциальности | TMK WorkFlow",
    seoDescription: "Политика обработки персональных данных сайта TMK WorkFlow.",
  },
}

const kk: Messages = {
  nav: {
    objects: "Нысандар",
    contactUs: "Бізбен байланысу",
    openMenu: "Мәзірді ашу",
    closeMenu: "Мәзірді жабу",
    call: "Қоңырау шалу",
    tagline: "Коммерциялық жылжымайтын мүлік",
  },
  footer: {
    about:
      "Алматыдағы офистік және коммерциялық үй-жайлар. Компанияңыздың міндеттеріне сай форматты таңдап, өтінімнен кіруге дейін бірге жүреміз.",
    objects: "Нысандар",
    contacts: "Байланыс",
    rights: "Барлық құқықтар қорғалған.",
    privacy: "Құпиялылық саясаты",
  },
  common: {
    whatsapp: "WhatsApp",
    selectOffice: "Офис таңдау",
    bookViewing: "Қарауға жазылу",
    sendRequest: "Өтінім жіберу",
    submitting: "Жіберілуде…",
    orCall: "Немесе қоңырау шалыңыз:",
    closeForm: "Форманы жабу",
    privacyPolicy: "құпиялылық саясатымен",
    privacyConsent: "Жеке деректерді өңдеуге",
    privacyConsentPrefix: "Жеке деректерді өңдеуге",
    privacyConsentSuffix: " келісемін.",
    withoutVat: "ҚҚС-сыз",
  },
  home: {
    seoTitle: "TMK WorkFlow — Алматыдағы жалға берілетін офистер мен коммерциялық үй-жайлар",
    seoDescription:
      "Алматыдағы офис жалдау: Time Square, Venus және Koktem Grand — А және B+ класты бизнес-орталықтар. Компания міндеттеріне сай нысан мен форматты таңдаймыз.",
    objectsEyebrow: "Бизнес-орталықтар",
    objectsTitle: "Нысанды таңдаңыз",
    objectsDescription:
      "А және B+ класты бизнес-орталықтар: Алматының негізгі іскерлік аймақтарындағы премиум офистер мен сервистік кеңістіктер. Жоспарлар мен жалдау шарттарын көру үшін нысанды таңдаңыз.",
    viewObject: "Қарау",
    availabilityEyebrow: "Қазір қолжетімді",
    availabilityTitle: "Барлық БО бойынша өзекті алаңдар",
    availabilityColumns: {
      property: "Бизнес-орталық",
      floor: "Қабат / блок",
      area: "Алаң",
      rate: "Ставка",
      action: "Қарауға жазылу",
    },
    areaFrom: "{value}-ден бастап",
    rateFrom: "{value}-ден бастап",
    ratePer: "{unit}",
    book: "Жазылу",
    mapEyebrow: "Офис таңдау",
    mapTitle: "Қай офисті таңдау керектігін білмейсіз бе?",
    mapDescription:
      "Өтінім қалдырыңыз — компанияңыздың міндеттеріне сай бизнес-орталық пен офис форматын таңдаймыз.",
    viewingEyebrow: "Қарауға жазылу",
    viewingTitle: "Өз көзіңізбен қараңыз",
    viewingDescription:
      "Өтінім қалдырыңыз — ыңғайлы уақытты келісіп, бос үй-жайларды көрсетеміз және жалға алу шарттары бойынша сұрақтарға жауап береміз.",
  },
  hero: {
    eyebrow: "КОММЕРЦИЯЛЫҚ ЖЫЛЖЫМАЙТЫН МҮЛІК · АЛМАТЫ",
    title: "Бизнеске арналған офистер",
    titleAccent: "Алматыда",
    description:
      "Компанияңыздың міндеттеріне сай офис, сервистік кеңістік немесе кілтпен дайын шешімді таңдаймыз. Өтінімнен кіруге дейін бірге жүреміз.",
    cta: "Офис таңдау",
    objectsLine: "Time Square · Venus · Koktem Grand",
  },
  formats: {
    eyebrow: "ОФИС ШЕШІМДЕРІНІҢ ФОРМАТТАРЫ",
    title: "Бизнестің әртүрлі міндеттеріне",
    description:
      "Бұл форматтар өтінімде сұранысты нақтылауға көмектеседі — форматты таңдау каталогты шектемейді.",
    cards: [
      {
        title: "Офис",
        text: "Бизнес-орталықтағы классикалық жалға берілетін офис: команда құрылымына сай алаң мен қабатты таңдайсыз.",
        imageAlt: "Демалыс аймағы мен келіссөз бөлмелері бар заманауи офис кеңістігі",
      },
      {
        title: "Сервистік офис",
        text: "Жиһазы, инфрақұрылымы және қызметі бар дайын жұмыс кеңістігі — тезірек кіруге болады.",
        imageAlt: "Жиһазы мен лаунж аймағы бар сервистік офис",
      },
      {
        title: "Кілтпен дайын офис",
        text: "Бизнес міндеттеріне сай шешім: таңдау, жоспарлау және кеңістікті кіруге дайындау.",
        imageAlt: "Кілтпен дайын офиске арналған бос үй-жай",
      },
    ],
  },
  property: {
    about: "Нысан туралы",
    address: "Мекенжайы",
    availabilityEyebrow: "Жалға бос",
    availabilityTitle: "Қолжетімді алаңдар",
    specsEyebrow: "Сипаттамалар",
    specsTitle: "Нысанның қысқаша карточкасы",
    advantagesEyebrow: "Артықшылықтар",
    advantagesTitle: "Негізгі артықшылықтар",
    galleryEyebrow: "Фотосуреттер",
    galleryTitle: "Қандай көрінеді",
    galleryHint: "Үлкейтіп көру үшін фотосуретті басыңыз.",
    showAllPhotos: "Барлық фотоны көрсету",
    photosCount: "фото",
    otherEyebrow: "Басқа нысандар",
    otherTitle: "TMK WorkFlow басқа бизнес-орталықтары",
    otherDescription:
      "Бос алаңдарды, сипаттамаларды және фотоларды көру үшін нысан бетін ашыңыз.",
    viewingTitle: "{name} нысанын өз көзіңізбен қараңыз",
    selectAreaAria: "Қарауға жазылу: {area}",
    openPhotosAria: "Фотоларды ашу: {area}",
    ratesTitle: "Ставкалар",
    allPhotos: "Барлығы",
  },
  form: {
    name: "Аты",
    company: "Компания",
    phone: "Телефон",
    email: "Email",
    property: "Қызықтырған нысан",
    propertyPlaceholder: "Нысанды таңдаңыз",
    helpSelectProperty: "Таңдауға көмектесіңіз",
    comment: "Пікір",
    commentPlaceholder: "Қажетті алаң, кіру мерзімі, тілектер",
    namePlaceholder: "Сізге қалай жүгінейік",
    companyPlaceholder: "Компания атауы",
    emailPlaceholder: "name@company.kz",
    nameRequired: "Атыңызды көрсетіңіз",
    phoneRequired: "Телефонды көрсетіңіз",
    phoneIncomplete: "Нөмірді толық енгізіңіз: +7 (___) ___-__-__",
    emailInvalid: "Электрондық пошта мекенжайын тексеріңіз",
    propertyRequired: "Нысанды таңдаңыз",
    propertyInvalid: "Тізімнен нысанды таңдаңыз",
    consentRequired: "Жеке деректерді өңдеуге келісім қажет",
    success: "Рахмет! Өтінім сәтті жіберілді. Менеджеріміз жақын арада сізбен хабарласады",
    errorRetry: "Қайта жіберіп көріңіз немесе WhatsApp-қа жазыңыз — жылдам жауап береміз.",
    writeWhatsApp: "WhatsApp-қа жазу",
    honeypot: "Бұл өрісті толтырмаңыз",
  },
  leadModal: {
    heroSelect: {
      title: "Офис таңдау",
      description: "Байланыс қалдырыңыз — қолайлы нұсқаларды таңдап, ұсыныспен ораламыз.",
    },
    homeSelect: {
      title: "Офис таңдау",
      description:
        "Өтінім қалдырыңыз — компанияңыздың міндеттеріне сай бизнес-орталық пен офис форматын таңдаймыз.",
    },
    serviced: {
      title: "Сервистік офис таңдау",
      description: "Бос сервистік кеңістіктер мен кіру шарттары туралы айтамыз.",
    },
    viewing: {
      title: "Қарауға жазылу",
      description: "Ыңғайлы уақытты келісіп, бос үй-жайларды көрсетеміз.",
    },
    headerContact: {
      title: "Бізбен байланысу",
      description: "Өтінім қалдырыңыз — менеджер жақын арада сізбен хабарласады.",
    },
    propertyContact: {
      title: "Бізбен байланысу",
      description: "Өтінім қалдырыңыз — менеджер жақын арада сізбен хабарласады.",
    },
    footerContact: {
      title: "Бізбен байланысу",
      description: "Өтінім қалдырыңыз — менеджер жақын арада сізбен хабарласады.",
    },
  },
  whatsappGate: {
    title: "WhatsApp арқылы байланысу үшін телефон қалдырыңыз",
    description: "Телефон жіберілгеннен кейін WhatsApp ашылады",
    submit: "WhatsApp-қа өту",
    fallbackHint: "WhatsApp автоматты түрде ашылмаса, төмендегі батырманы басыңыз.",
    openWhatsApp: "WhatsApp ашу",
    consent: "Батырманы басу арқылы жеке деректерді өңдеуге келісесіз",
    phoneError: "Нөмірді толық енгізіңіз: +7 (___) ___-__-__",
  },
  photoCategories: {
    facade: "Дроннан қасбет",
    ground: "Жерден көрініс",
    entrance: "Кіреберіс тобы",
    hall: "Холл",
    commerce: "Коммерция",
    kitchen: "Асүй",
    meeting: "Келіссөз бөлмелері",
    offices: "Офистер",
    office3: "Офис, 3-қабат",
    office9: "Офис, 9-қабат",
    elevators: "Лифтілер",
    common: "Ортақ аймақтар",
    parking: "Паркинг",
    renders: "Жоба рендерлері",
    infrastructure: "Инфрақұрылым",
  },
  notFound: {
    title: "Бет табылмады",
    description: "Мұндай бет жоқ. Басты бетке оралыңыз немесе нысанды таңдаңыз.",
    home: "Басты бетке",
  },
  privacy: {
    title: "Құпиялылық саясаты",
    seoTitle: "Құпиялылық саясаты | TMK WorkFlow",
    seoDescription: "TMK WorkFlow сайтының жеке деректерді өңдеу саясаты.",
  },
}

const en: Messages = {
  nav: {
    objects: "Properties",
    contactUs: "Contact us",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    call: "Call",
    tagline: "Commercial real estate",
  },
  footer: {
    about:
      "Office and commercial space in Almaty. We’ll find the right format for your company and support you from inquiry to move-in.",
    objects: "Properties",
    contacts: "Contact",
    rights: "All rights reserved.",
    privacy: "Privacy policy",
  },
  common: {
    whatsapp: "WhatsApp",
    selectOffice: "Find an office",
    bookViewing: "Book a viewing",
    sendRequest: "Submit request",
    submitting: "Sending…",
    orCall: "Or call:",
    closeForm: "Close form",
    privacyPolicy: "privacy policy",
    privacyConsent: "I agree to the processing of personal data in accordance with the",
    privacyConsentPrefix: "I agree to the processing of personal data in accordance with the",
    privacyConsentSuffix: ".",
    withoutVat: "excl. VAT",
  },
  home: {
    seoTitle: "TMK WorkFlow — offices and commercial space for lease in Almaty",
    seoDescription:
      "Office lease in Almaty: Class A and B+ business centers — Time Square, Venus, and Koktem Grand. We’ll match the property and office format to your company’s needs.",
    objectsEyebrow: "Business centers",
    objectsTitle: "Choose a property",
    objectsDescription:
      "Class A and B+ business centers: premium offices and serviced spaces in Almaty’s key business districts. Select a property to explore layouts and lease terms.",
    viewObject: "View",
    availabilityEyebrow: "Available now",
    availabilityTitle: "Current spaces across all business centers",
    availabilityColumns: {
      property: "Business center",
      floor: "Floor / block",
      area: "Area",
      rate: "Rate",
      action: "Book a viewing",
    },
    areaFrom: "from {value}",
    rateFrom: "from {value}",
    ratePer: "per {unit}",
    book: "Book",
    mapEyebrow: "Office search",
    mapTitle: "Not sure which office to choose?",
    mapDescription:
      "Leave a request — we’ll find the right business center and office format for your company.",
    viewingEyebrow: "Book a viewing",
    viewingTitle: "See it in person",
    viewingDescription:
      "Leave a request — we’ll agree on a convenient time, show available spaces, and answer questions about lease terms.",
  },
  hero: {
    eyebrow: "COMMERCIAL REAL ESTATE · ALMATY",
    title: "Offices for business",
    titleAccent: "in Almaty",
    description:
      "We’ll find an office, serviced space, or turnkey solution for your company. We support you from inquiry to move-in.",
    cta: "Find an office",
    objectsLine: "Time Square · Venus · Koktem Grand",
  },
  formats: {
    eyebrow: "OFFICE SOLUTION FORMATS",
    title: "For different business needs",
    description:
      "These formats help clarify your request — choosing a format does not limit the catalog.",
    cards: [
      {
        title: "Office",
        text: "A classic office in a business center for lease: choose area and floor to fit your team structure.",
        imageAlt: "Modern office space with lounge and meeting rooms",
      },
      {
        title: "Serviced office",
        text: "Ready workspace with furniture, infrastructure, and services — move in faster.",
        imageAlt: "Serviced office with furniture and lounge area",
      },
      {
        title: "Turnkey office",
        text: "A solution for your business: selection, layout, and preparing the space for move-in.",
        imageAlt: "Empty space prepared for turnkey office fit-out",
      },
    ],
  },
  property: {
    about: "About the property",
    address: "Address",
    availabilityEyebrow: "Available for lease",
    availabilityTitle: "Available spaces",
    specsEyebrow: "Specifications",
    specsTitle: "Property snapshot",
    advantagesEyebrow: "Advantages",
    advantagesTitle: "Key advantages",
    galleryEyebrow: "Photos",
    galleryTitle: "What it looks like",
    galleryHint: "Click a photo to open it enlarged.",
    showAllPhotos: "Show all photos",
    photosCount: "photos",
    otherEyebrow: "Other properties",
    otherTitle: "Other TMK WorkFlow business centers",
    otherDescription:
      "Open a property page to see available spaces, specifications, and photos.",
    viewingTitle: "See {name} in person",
    selectAreaAria: "Book a viewing: {area}",
    openPhotosAria: "Open photos: {area}",
    ratesTitle: "Rates",
    allPhotos: "All",
  },
  form: {
    name: "Name",
    company: "Company",
    phone: "Phone",
    email: "Email",
    property: "Property of interest",
    propertyPlaceholder: "Select a property",
    helpSelectProperty: "Help me choose",
    comment: "Comment",
    commentPlaceholder: "Required area, move-in timeline, wishes",
    namePlaceholder: "How should we address you",
    companyPlaceholder: "Company name",
    emailPlaceholder: "name@company.kz",
    nameRequired: "Please enter your name",
    phoneRequired: "Please enter your phone number",
    phoneIncomplete: "Enter the full number: +7 (___) ___-__-__",
    emailInvalid: "Check your email address",
    propertyRequired: "Please select a property",
    propertyInvalid: "Please select a property from the list",
    consentRequired: "Consent to personal data processing is required",
    success: "Thank you! Your request was sent successfully. Our manager will contact you shortly.",
    errorRetry: "Try sending again or message us on WhatsApp — we’ll reply quickly.",
    writeWhatsApp: "Message on WhatsApp",
    honeypot: "Do not fill in this field",
  },
  leadModal: {
    heroSelect: {
      title: "Find an office",
      description: "Leave your contacts — we’ll suggest suitable options and get back to you.",
    },
    homeSelect: {
      title: "Find an office",
      description:
        "Leave a request — we’ll find the right business center and office format for your company.",
    },
    serviced: {
      title: "Find a serviced office",
      description: "We’ll tell you about available serviced spaces and move-in terms.",
    },
    viewing: {
      title: "Book a viewing",
      description: "We’ll agree on a convenient time and show available spaces.",
    },
    headerContact: {
      title: "Contact us",
      description: "Leave a request — a manager will contact you shortly.",
    },
    propertyContact: {
      title: "Contact us",
      description: "Leave a request — a manager will contact you shortly.",
    },
    footerContact: {
      title: "Contact us",
      description: "Leave a request — a manager will contact you shortly.",
    },
  },
  whatsappGate: {
    title: "Leave your phone to connect on WhatsApp",
    description: "We’ll open WhatsApp after you submit your phone number",
    submit: "Go to WhatsApp",
    fallbackHint: "If WhatsApp didn’t open automatically, click the button below.",
    openWhatsApp: "Open WhatsApp",
    consent: "By clicking the button, you agree to personal data processing",
    phoneError: "Enter the full number: +7 (___) ___-__-__",
  },
  photoCategories: {
    facade: "Drone facade",
    ground: "Ground-level view",
    entrance: "Entrance group",
    hall: "Lobby",
    commerce: "Retail",
    kitchen: "Kitchen",
    meeting: "Meeting rooms",
    offices: "Offices",
    office3: "Office, floor 3",
    office9: "Office, floor 9",
    elevators: "Elevators",
    common: "Common areas",
    parking: "Parking",
    renders: "Project renders",
    infrastructure: "Infrastructure",
  },
  notFound: {
    title: "Page not found",
    description: "This page doesn’t exist. Go to the home page or choose a property.",
    home: "Home",
  },
  privacy: {
    title: "Privacy policy",
    seoTitle: "Privacy policy | TMK WorkFlow",
    seoDescription: "Personal data processing policy for the TMK WorkFlow website.",
  },
}

export const messages: Record<Locale, Messages> = { ru, kk, en }
