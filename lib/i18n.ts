import { type Lang } from "./currency";

export type Dictionary = {
  brandName: string;
  brandSub: string;
  searchPlaceholder: string;
  searchShort: string;
  searchHint: string;
  quickRoutes: string;
  matchingCars: string;
  showAllMatching: (n: number) => string;
  noQuickResults: string;
  quickLinks: {
    bishkek: string;
    osh: string;
    inTransit: string;
    dubai: string;
    korea: string;
    china: string;
    usa: string;
  };
  preferences: string;
  language: string;
  currency: string;
  theme: string;
  light: string;
  dark: string;
  verifyPhone: string;
  verifyShort: string;
  favorites: string;
  catalogTitle: string;
  catalogCrumb: string;
  prevLot: string;
  nextLot: string;
  liveCountSuffix: (n: number) => string;
  statuses: {
    all: string;
    available: string;
    in_transit: string;
    reserved: string;
    sold: string;
  };
  origins: {
    all: string;
    dubai: string;
    korea: string;
    usa: string;
    china: string;
  };
  locations: {
    all: string;
    bishkek: string;
    osh: string;
    in_transit: string;
  };
  filters: {
    title: string;
    brand: string;
    allBrands: string;
    origin: string;
    location: string;
    budget: string;
    anyBudget: string;
    upTo: (amount: string) => string;
    year: string;
    anyYear: string;
    fromYear: (year: number) => string;
    customs: string;
    allCustoms: string;
    customsCleared: string;
    customsPending: string;
    sort: string;
    sortNewest: string;
    sortPriceAsc: string;
    sortPriceDesc: string;
    sortYearDesc: string;
    reset: string;
    apply: string;
    copyLink: string;
    shareCollection: string;
    linkCopied: string;
    emptyTitle: string;
    emptyDesc: string;
    showAll: string;
    favoritesOnly: string;
  };
  card: {
    details: string;
    whatsapp: string;
    approxDays: (days: number) => string;
    inTransitToKg: (pct: number) => string;
    km: string;
    customsYes: string;
    customsNo: string;
    addedFav: string;
    removedFav: string;
  };
  detail: {
    backToCatalog: string;
    share: string;
    shareCopied: string;
    notFoundTitle: string;
    notFoundDesc: string;
    trackingTitle: string;
    trackingEta: (date: string) => string;
    trackingPort: string;
    steps: [string, string, string, string];
    stepDone: string;
    stepCurrent: string;
    stepPending: string;
    copyPhone: string;
    phoneCopied: string;
    dialNow: string;
    directLine: string;
    specsTitle: string;
    specLabels: {
      year: string;
      mileage: string;
      engine: string;
      transmission: string;
      drive: string;
      origin: string;
      location: string;
      customs: string;
      color: string;
      lot: string;
    };
    vinLabel: string;
    copyVin: string;
    vinCopied: string;
    expertNoteTitle: string;
    managerTitle: string;
    verifiedManager: string;
    writeWhatsapp: string;
    call: string;
    verifyThisNumber: string;
    similarTitle: string;
    photoCount: (current: number, total: number) => string;
  };
  verifyModal: {
    title: string;
    subtitle: string;
    placeholder: string;
    checkBtn: string;
    demoOfficial: string;
    demoFake: string;
    verifiedBadge: string;
    verifiedDesc: string;
    branchLabel: string;
    fakeBadge: string;
    fakeDesc: string;
    officialListTitle: string;
    idleHint: string;
  };
  dock: {
    catalog: string;
    favorites: string;
    verify: string;
  };
  footer: {
    rights: string;
    officialLines: string;
    adminLink: string;
  };
  admin: {
    title: string;
    subtitle: string;
    backToCatalog: string;
    searchPlaceholder: string;
    addCar: string;
    resetDemo: string;
    resetDone: string;
    statusUpdated: string;
    priceUpdated: string;
    carAdded: string;
    save: string;
    cancel: string;
    modalTitle: string;
    fields: {
      brand: string;
      model: string;
      year: string;
      priceUsd: string;
      origin: string;
      location: string;
      status: string;
      engine: string;
      mileage: string;
      customsCleared: string;
      photoPreset: string;
    };
  };
  whatsappMessage: (lot: string, title: string, year: number, price: string) => string;
};

export const DICTIONARY: Record<Lang, Dictionary> = {
  ru: {
    brandName: "Askar Auto",
    brandSub: "Бишкек • Ош",
    searchPlaceholder: "Поиск авто, города или #AA-1042",
    searchShort: "Поиск авто",
    searchHint: "⌘K",
    quickRoutes: "Быстрый переход",
    matchingCars: "Подходящие авто",
    showAllMatching: (n) => `Показать все в каталоге (${n})`,
    noQuickResults: "Ничего не найдено — попробуйте марку или номер лота",
    quickLinks: {
      bishkek: "В наличии · Бишкек",
      osh: "В наличии · Ош",
      inTransit: "В пути в КР",
      dubai: "Из Дубая",
      korea: "Из Кореи",
      china: "Из Китая",
      usa: "Из США",
    },
    preferences: "Настройки показа",
    language: "Язык",
    currency: "Валюта",
    theme: "Оформление",
    light: "Светлая",
    dark: "Тёмная",
    verifyPhone: "Проверить номер",
    verifyShort: "Проверка",
    favorites: "Избранное",
    catalogTitle: "Каталог",
    catalogCrumb: "Каталог",
    prevLot: "Предыдущий лот",
    nextLot: "Следующий лот",
    liveCountSuffix: (n) => `${n} авто`,
    statuses: {
      all: "Все",
      available: "В наличии",
      in_transit: "В пути",
      reserved: "Бронь",
      sold: "Продано",
    },
    origins: {
      all: "Все",
      dubai: "Дубай",
      korea: "Корея",
      usa: "США",
      china: "Китай",
    },
    locations: {
      all: "Все города",
      bishkek: "Бишкек",
      osh: "Ош",
      in_transit: "В пути",
    },
    filters: {
      title: "Фильтры",
      brand: "Марка",
      allBrands: "Марка",
      origin: "Страна вывоза",
      location: "Город",
      budget: "Бюджет ($)",
      anyBudget: "Любой",
      upTo: (amount) => `до ${amount}`,
      year: "Год от",
      anyYear: "Любой",
      fromYear: (year) => `от ${year}`,
      customs: "Растаможка",
      allCustoms: "Любая",
      customsCleared: "Растаможен",
      customsPending: "Без растаможки",
      sort: "Сортировка",
      sortNewest: "Новые",
      sortPriceAsc: "Дешевле",
      sortPriceDesc: "Дороже",
      sortYearDesc: "Свежее",
      reset: "Сбросить",
      apply: "Показать",
      copyLink: "Скопировать ссылку",
      shareCollection: "Поделиться подборкой",
      linkCopied: "Ссылка скопирована",
      emptyTitle: "По вашему запросу авто не найдены",
      emptyDesc: "Попробуйте ослабить фильтры или очистить поиск.",
      showAll: "Показать все авто",
      favoritesOnly: "Избранное",
    },
    card: {
      details: "Подробнее",
      whatsapp: "WhatsApp",
      approxDays: (days) => `~${days} дн.`,
      inTransitToKg: (pct) => `В пути в КР · ${pct}%`,
      km: "км",
      customsYes: "Растаможен",
      customsNo: "Без растаможки",
      addedFav: "В избранном",
      removedFav: "Убрано из избранного",
    },
    detail: {
      backToCatalog: "В каталог",
      share: "Поделиться",
      shareCopied: "Ссылка на лот скопирована",
      notFoundTitle: "Автомобиль не найден",
      notFoundDesc: "Возможно, лот был удалён или ссылка устарела.",
      trackingTitle: "Доставка в Кыргызстан",
      trackingEta: (date) => `Ориентир · ${date}`,
      trackingPort: "Текущая точка",
      steps: ["Выкуплена", "Погрузка в порту", "В пути в КР", "Прибытие"],
      stepDone: "Пройден",
      stepCurrent: "Сейчас",
      stepPending: "Ожидается",
      copyPhone: "Скопировать",
      phoneCopied: "Номер скопирован",
      dialNow: "Набрать",
      directLine: "Прямая линия",
      specsTitle: "Характеристики",
      specLabels: {
        year: "Год выпуска",
        mileage: "Пробег",
        engine: "Двигатель",
        transmission: "Коробка передач",
        drive: "Привод",
        origin: "Страна вывоза",
        location: "Локация",
        customs: "Растаможка",
        color: "Цвет кузова",
        lot: "Номер лота",
      },
      vinLabel: "VIN номер",
      copyVin: "Копировать",
      vinCopied: "VIN скопирован",
      expertNoteTitle: "Комментарий эксперта Askar Auto",
      managerTitle: "Официальный менеджер",
      verifiedManager: "Подтверждённый представитель",
      writeWhatsapp: "Написать в WhatsApp",
      call: "Позвонить",
      verifyThisNumber: "Проверить номер в базе",
      similarTitle: "Похожие авто в наличии",
      photoCount: (c, t) => `${c} / ${t}`,
    },
    verifyModal: {
      title: "Проверка номера",
      subtitle:
        "Убедитесь, что общаетесь с официальным менеджером Askar Auto перед отправкой задатка.",
      placeholder: "+996 ___ ___ ___",
      checkBtn: "Проверить",
      demoOfficial: "Пример: официальный",
      demoFake: "Пример: фейковый",
      verifiedBadge: "Официальный номер подтверждён",
      verifiedDesc:
        "Этот контакт закреплён за действующим менеджером Askar Auto.",
      branchLabel: "Филиал",
      fakeBadge: "Этот номер НЕ принадлежит Askar Auto",
      fakeDesc: "Не переводите задаток и не отправляйте документы.",
      officialListTitle: "Официальные номера Askar Auto:",
      idleHint: "Введите номер в любом формате или выберите пример выше.",
    },
    dock: {
      catalog: "Каталог",
      favorites: "Избранное",
      verify: "Проверка №",
    },
    footer: {
      rights: "Askar Auto · Официальный каталог",
      officialLines: "Бишкек: +996 555 880 011 · Ош: +996 770 880 033",
      adminLink: "Панель менеджера",
    },
    admin: {
      title: "Панель менеджера",
      subtitle: "Демо-режим: изменения мгновенно отображаются в каталоге.",
      backToCatalog: "В каталог",
      searchPlaceholder: "Найти по модели или #AA-1042",
      addCar: "Добавить авто",
      resetDemo: "Сбросить",
      resetDone: "Демо-данные восстановлены",
      statusUpdated: "Статус обновлён",
      priceUpdated: "Цена обновлена",
      carAdded: "Новый лот добавлен",
      save: "Сохранить",
      cancel: "Отмена",
      modalTitle: "Новое авто в каталог",
      fields: {
        brand: "Марка",
        model: "Модель",
        year: "Год",
        priceUsd: "Цена (USD)",
        origin: "Страна вывоза",
        location: "Локация",
        status: "Статус",
        engine: "Двигатель",
        mileage: "Пробег (км)",
        customsCleared: "Растаможен в КР",
        photoPreset: "Набор фото",
      },
    },
    whatsappMessage: (lot, title, year, price) =>
      `Здравствуйте, Askar Auto! Интересует ${title} (${year}), лот ${lot}, цена ${price}. Актуально?`,
  },
  kg: {
    brandName: "Askar Auto",
    brandSub: "Бишкек • Ош",
    searchPlaceholder: "Унаа, шаар же #AA-1042 издөө",
    searchShort: "Издөө",
    searchHint: "⌘K",
    quickRoutes: "Тез өтүү",
    matchingCars: "Табылган унаалар",
    showAllMatching: (n) => `Каталогдо баарын көрсөтүү (${n})`,
    noQuickResults: "Эч нерсе табылган жок — марка же лот номурун жазыңыз",
    quickLinks: {
      bishkek: "Сатууда · Бишкек",
      osh: "Сатууда · Ош",
      inTransit: "КРга жолдо",
      dubai: "Дубайдан",
      korea: "Кореядан",
      china: "Кытайдан",
      usa: "АКШдан",
    },
    preferences: "Көрүнүш жөндөөлөрү",
    language: "Тил",
    currency: "Валюта",
    theme: "Тема",
    light: "Жарык",
    dark: "Караңгы",
    verifyPhone: "Номурду текшерүү",
    verifyShort: "Текшерүү",
    favorites: "Тандалган",
    catalogTitle: "Каталог",
    catalogCrumb: "Каталог",
    prevLot: "Мурунку лот",
    nextLot: "Кийинки лот",
    liveCountSuffix: (n) => `${n} унаа`,
    statuses: {
      all: "Баары",
      available: "Сатууда",
      in_transit: "Жолдо",
      reserved: "Бронь",
      sold: "Сатылды",
    },
    origins: {
      all: "Баары",
      dubai: "Дубай",
      korea: "Корея",
      usa: "АКШ",
      china: "Кытай",
    },
    locations: {
      all: "Бардык шаарлар",
      bishkek: "Бишкек",
      osh: "Ош",
      in_transit: "Жолдо",
    },
    filters: {
      title: "Чыпкалар",
      brand: "Марка",
      allBrands: "Марка",
      origin: "Өлкө",
      location: "Шаар",
      budget: "Бюджет ($)",
      anyBudget: "Баардык",
      upTo: (amount) => `${amount} чейин`,
      year: "Жыл",
      anyYear: "Баары",
      fromYear: (year) => `${year}-ж. бери`,
      customs: "Бажы",
      allCustoms: "Баары",
      customsCleared: "Бажыдан өткөн",
      customsPending: "Бажысыз",
      sort: "Иреттөө",
      sortNewest: "Жаңылар",
      sortPriceAsc: "Арзанынан",
      sortPriceDesc: "Кымбатынан",
      sortYearDesc: "Жылы жаңы",
      reset: "Тазалоо",
      apply: "Көрсөтүү",
      copyLink: "Шилтемени көчүрүү",
      shareCollection: "Топтомду бөлүшүү",
      linkCopied: "Шилтеме көчүрүлдү",
      emptyTitle: "Суроо боюнча унаа табылган жок",
      emptyDesc: "Чыпкаларды өзгөртүп же издөөнү тазалап көрүңүз.",
      showAll: "Баардык унаалар",
      favoritesOnly: "Тандалган",
    },
    card: {
      details: "Кененирээк",
      whatsapp: "WhatsApp",
      approxDays: (days) => `~${days} күн`,
      inTransitToKg: (pct) => `КРга жолдо · ${pct}%`,
      km: "км",
      customsYes: "Бажыдан өткөн",
      customsNo: "Бажысыз",
      addedFav: "Тандалды",
      removedFav: "Өчүрүлдү",
    },
    detail: {
      backToCatalog: "Каталогго",
      share: "Бөлүшүү",
      shareCopied: "Лоттун шилтемеси көчүрүлдү",
      notFoundTitle: "Унаа табылган жок",
      notFoundDesc: "Мүмкүн, лот өчүрүлгөн же шилтеме эскирген.",
      trackingTitle: "Кыргызстанга жеткирүү",
      trackingEta: (date) => `Болжол · ${date}`,
      trackingPort: "Учурдагы жери",
      steps: ["Сатып алынды", "Портто жүктөлдү", "КРга жолдо", "Келиши"],
      stepDone: "Өттү",
      stepCurrent: "Азыр",
      stepPending: "Күтүлүүдө",
      copyPhone: "Көчүрүү",
      phoneCopied: "Номур көчүрүлдү",
      dialNow: "Чалуу",
      directLine: "Түз байланыш",
      specsTitle: "Мүнөздөмөлөрү",
      specLabels: {
        year: "Чыккан жылы",
        mileage: "Жүрүшү",
        engine: "Кыймылдаткыч",
        transmission: "Коробка",
        drive: "Тартуусу",
        origin: "Келген өлкөсү",
        location: "Жайгашкан жери",
        customs: "Бажы",
        color: "Түсү",
        lot: "Лот номуру",
      },
      vinLabel: "VIN номур",
      copyVin: "Көчүрүү",
      vinCopied: "VIN көчүрүлдү",
      expertNoteTitle: "Askar Auto экспертинин белгиси",
      managerTitle: "Расмий менеджер",
      verifiedManager: "Тастыкталган өкүл",
      writeWhatsapp: "WhatsApp'ка жазуу",
      call: "Чалуу",
      verifyThisNumber: "Номурду базадан текшерүү",
      similarTitle: "Окшош унаалар сатууда",
      photoCount: (c, t) => `${c} / ${t}`,
    },
    verifyModal: {
      title: "Номурду текшерүү",
      subtitle:
        "Кепилдик акы котороордон мурун Askar Auto компаниясынын расмий менеджери экенин текшериңиз.",
      placeholder: "+996 ___ ___ ___",
      checkBtn: "Текшерүү",
      demoOfficial: "Үлгү: расмий",
      demoFake: "Үлгү: жалган",
      verifiedBadge: "Расмий номур тастыкталды",
      verifiedDesc:
        "Бул байланыш Askar Auto компаниясынын расмий менеджерине таандык.",
      branchLabel: "Филиал",
      fakeBadge: "Бул номур Askar Auto'го ТААНДЫК ЭМЕС",
      fakeDesc: "Кепилдик акы которбоңуз жана документтерди жибербеңиз.",
      officialListTitle: "Askar Auto расмий номурлары:",
      idleHint: "Номурду жазыңыз же жогорудагы үлгүнү тандаңыз.",
    },
    dock: {
      catalog: "Каталог",
      favorites: "Тандалган",
      verify: "Текшерүү",
    },
    footer: {
      rights: "Askar Auto · Расмий каталог",
      officialLines: "Бишкек: +996 555 880 011 · Ош: +996 770 880 033",
      adminLink: "Менеджер панели",
    },
    admin: {
      title: "Менеджер панели",
      subtitle: "Демо-режим: өзгөрүүлөр каталогдо дароо көрүнөт.",
      backToCatalog: "Каталогго",
      searchPlaceholder: "Модель же #AA-1042 издөө",
      addCar: "Унаа кошуу",
      resetDemo: "Калыбына келтирүү",
      resetDone: "Демо-маалыматтар калыбына келтирилди",
      statusUpdated: "Статус жаңыртылды",
      priceUpdated: "Баа жаңыртылды",
      carAdded: "Жаңы лот кошулду",
      save: "Сактоо",
      cancel: "Жокко чыгаруу",
      modalTitle: "Каталогго жаңы унаа",
      fields: {
        brand: "Марка",
        model: "Модель",
        year: "Жылы",
        priceUsd: "Баасы (USD)",
        origin: "Келген өлкө",
        location: "Жайгашкан жери",
        status: "Статус",
        engine: "Кыймылдаткыч",
        mileage: "Жүрүшү (км)",
        customsCleared: "КРда бажыдан өткөн",
        photoPreset: "Сүрөт топтому",
      },
    },
    whatsappMessage: (lot, title, year, price) =>
      `Саламатсызбы, Askar Auto! ${title} (${year}), лот ${lot}, баасы ${price} боюнча суроом бар. Сатууда барбы?`,
  },
};
