import { type Lang } from "./currency";

export type Dictionary = {
  brandName: string;
  brandSub: string;
  submitRequest: string;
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
    priceRange: string;
    mileage: string;
    anyMileage: string;
    from: string;
    to: string;
    upToKm: (n: string) => string;
    rangeFmt: (a: string, b: string) => string;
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
    emptyRequestCta: string;
    showAll: string;
    favoritesOnly: string;
  };
  catalogCta: {
    sellTitle: string;
    sellDesc: string;
    sellBtn: string;
    buyBtn: string;
  };
  compare: {
    add: string;
    added: string;
    removed: string;
    limit: string;
    barLabel: (n: number) => string;
    openBtn: string;
    clearBtn: string;
    modalTitle: string;
    bestPrice: string;
    lowestMileage: string;
    openCar: string;
  };
  story: {
    title: string;
    lightStyle: string;
    darkStyle: string;
    downloadPng: string;
    shareNative: string;
    downloaded: string;
    openBtn: string;
    generating: string;
  };
  recent: {
    title: string;
    clear: string;
  };
  request: {
    title: string;
    subtitle: string;
    tabSell: string;
    tabBuy: string;
    brandLabel: string;
    brandPlaceholder: string;
    modelLabel: string;
    modelPlaceholder: string;
    yearLabel: string;
    priceLabel: string;
    mileageLabel: string;
    desiredLabel: string;
    desiredPlaceholder: string;
    originLabel: string;
    originAny: string;
    originLocal: string;
    budgetLabel: string;
    budgetRangeLabel: string;
    yearRangeLabel: string;
    invalidFile: string;
    cityLabel: string;
    cityOther: string;
    photosLabel: string;
    photosHint: string;
    commentLabel: string;
    commentPlaceholderSell: string;
    commentPlaceholderBuy: string;
    nameLabel: string;
    namePlaceholder: string;
    phoneLabel: string;
    contactMethodLabel: string;
    contactCall: string;
    contactWhatsapp: string;
    submitSell: string;
    submitBuy: string;
    invalidPhone: string;
    requiredError: string;
    cooldownError: (sec: number) => string;
    successTitle: (code: string) => string;
    successDesc: string;
    successWhatsapp: string;
    successDone: string;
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
    copyLink: string;
    shareWhatsapp: string;
    storyCard: string;
    printSheet: string;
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
    inspectionTitle: string;
    inspectionItems: [string, string, string, string];
    managerTitle: string;
    verifiedManager: string;
    writeWhatsapp: string;
    call: string;
    requestCallback: string;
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
    request: string;
    favorites: string;
    verify: string;
  };
  footer: {
    rights: string;
    adminLink: string;
  };
  admin: {
    title: string;
    subtitle: string;
    loginTitle: string;
    loginSubtitle: string;
    loginUser: string;
    loginPass: string;
    loginBtn: string;
    loginError: string;
    loginLocked: (sec: number) => string;
    demoOwner: string;
    demoOsh: string;
    logout: string;
    roleOwner: string;
    roleManager: string;
    tabs: {
      inventory: string;
      leads: string;
      managers: string;
      settings: string;
    };
    backToCatalog: string;
    searchPlaceholder: string;
    addCar: string;
    editCar: string;
    duplicateCar: string;
    deleteCar: string;
    confirmDelete: string;
    activeValue: string;
    resetDemo: string;
    resetConfirm: string;
    resetDone: string;
    statusUpdated: string;
    priceUpdated: string;
    carAdded: string;
    carUpdated: string;
    carDeleted: string;
    carDuplicated: string;
    save: string;
    cancel: string;
    modalTitle: string;
    editorEditTitle: string;
    editorLeadTitle: string;
    leadStatuses: {
      all: string;
      new: string;
      in_progress: string;
      published: string;
      closed: string;
    };
    leadTypes: {
      all: string;
      sell: string;
      buy: string;
    };
    publishToCatalog: string;
    leadsEmpty: string;
    managersTitle: string;
    addManager: string;
    saveManager: string;
    managerSaved: string;
    managerDeleted: string;
    settingsRateTitle: string;
    settingsRateDesc: string;
    saveRate: string;
    rateSaved: string;
    backupTitle: string;
    backupDesc: string;
    exportJson: string;
    importJson: string;
    exportCarsCsv: string;
    exportLeadsCsv: string;
    csvExported: string;
    transitNextStep: string;
    transitArrivedToast: string;
    leadNotePlaceholder: string;
    saveNote: string;
    openPublishedLot: string;
    ownerOnlyNotice: string;
    quickDemoLabel: string;
    managersDesc: string;
    managerNamePlaceholder: string;
    managerRolePlaceholder: string;
    leadVerifyBanner: string;
    photosCount: (n: number) => string;
    makeCover: string;
    transitDaysPlaceholder: string;
    transitPointPlaceholder: string;
    prodTitle: string;
    prodItems: [string, string, string, string, string, string];
    importOk: string;
    importFail: string;
    auditTitle: string;
    fields: {
      brand: string;
      model: string;
      year: string;
      priceUsd: string;
      origin: string;
      location: string;
      status: string;
      engine: string;
      transmission: string;
      drive: string;
      mileage: string;
      color: string;
      vin: string;
      manager: string;
      customsCleared: string;
      photoPreset: string;
      uploadPhotos: string;
      noteRu: string;
      noteKg: string;
    };
  };
  whatsappMessage: (lot: string, title: string, year: number, price: string) => string;
};

export const DICTIONARY: Record<Lang, Dictionary> = {
  ru: {
    brandName: "Askar Auto",
    brandSub: "Бишкек • Ош",
    submitRequest: "Подать заявку",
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
      priceRange: "Цена ($)",
      mileage: "Пробег (км)",
      anyMileage: "Любой",
      from: "от",
      to: "до",
      upToKm: (n) => `до ${n} км`,
      rangeFmt: (a, b) => `${a} – ${b}`,
      anyBudget: "Любой",
      upTo: (amount) => `до ${amount}`,
      year: "Год выпуска",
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
      emptyDesc: "Ослабьте фильтры или оставьте заявку — найдём нужную модель.",
      emptyRequestCta: "Подобрать под заказ",
      showAll: "Показать все авто",
      favoritesOnly: "Избранное",
    },
    catalogCta: {
      sellTitle: "Хотите продать или подобрать авто?",
      sellDesc: "Оставьте контакты за 30 секунд — менеджер уточнит детали, проверит историю и разместит объявление или найдёт машину.",
      sellBtn: "Продать авто",
      buyBtn: "Подобрать под заказ",
    },
    compare: {
      add: "Сравнить",
      added: "Добавлено к сравнению",
      removed: "Убрано из сравнения",
      limit: "Максимум 3 авто для сравнения",
      barLabel: (n) => `Сравнение · ${n}`,
      openBtn: "Сравнить",
      clearBtn: "Очистить",
      modalTitle: "Сравнение автомобилей",
      bestPrice: "Лучшая цена",
      lowestMileage: "Меньше пробег",
      openCar: "Открыть",
    },
    story: {
      title: "Карточка для Stories",
      lightStyle: "Светлая",
      darkStyle: "Тёмная",
      downloadPng: "Скачать PNG (1080×1920)",
      shareNative: "Поделиться",
      downloaded: "Постер PNG сохранён",
      openBtn: "Карточка для Stories (9:16)",
      generating: "Генерация…",
    },
    recent: {
      title: "Недавно смотрели",
      clear: "Очистить",
    },
    request: {
      title: "Заявка в Askar Auto",
      subtitle: "Менеджер свяжется с вами, уточнит детали и возьмёт оформление на себя.",
      tabSell: "Продать авто",
      tabBuy: "Подобрать авто",
      brandLabel: "Марка",
      brandPlaceholder: "Toyota",
      modelLabel: "Модель",
      modelPlaceholder: "Camry 75",
      yearLabel: "Год",
      priceLabel: "Цена ($)",
      mileageLabel: "Пробег, км",
      desiredLabel: "Какой автомобиль ищете",
      desiredPlaceholder: "Например: Camry 80 Hybrid или Palisade 2023",
      originLabel: "Откуда рассматриваете",
      originAny: "Не важно",
      originLocal: "В наличии в КР",
      budgetLabel: "Бюджет",
      budgetRangeLabel: "Бюджет ($)",
      yearRangeLabel: "Год выпуска",
      invalidFile: "Поддерживаются только фото JPG, PNG или WebP до 10 МБ",
      cityLabel: "Город",
      cityOther: "Другой",
      photosLabel: "Фото авто (необязательно, до 3)",
      photosHint: "Можно прикрепить позже в WhatsApp",
      commentLabel: "Короткий комментарий",
      commentPlaceholderSell: "Комплектация, окрасы, срочность...",
      commentPlaceholderBuy: "Цвет, салон, желаемый год...",
      nameLabel: "Ваше имя",
      namePlaceholder: "Как к вам обращаться",
      phoneLabel: "Телефон / WhatsApp",
      contactMethodLabel: "Удобнее связаться",
      contactCall: "Позвонить",
      contactWhatsapp: "WhatsApp",
      submitSell: "Отправить на публикацию",
      submitBuy: "Оставить заявку на подбор",
      invalidPhone: "Введите корректный номер телефона",
      requiredError: "Заполните обязательные поля",
      cooldownError: (sec) => `Подождите ${sec} сек. перед повторной отправкой`,
      successTitle: (code) => `Заявка ${code} принята`,
      successDesc: "Менеджер Askar Auto свяжется с вами в течение 15 минут, уточнит детали и согласует дальнейшие шаги.",
      successWhatsapp: "Написать в WhatsApp сейчас",
      successDone: "Готово",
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
      copyLink: "Скопировать ссылку",
      shareWhatsapp: "Отправить в WhatsApp",
      storyCard: "Карточка для Stories (9:16)",
      printSheet: "Распечатать / PDF",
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
      inspectionTitle: "Протокол проверки",
      inspectionItems: [
        "Юридическая чистота",
        "Проверка по Carfax / Encar",
        "Осмотр кузова и ЛКП",
        "Диагностика узлов и АКПП",
      ],
      managerTitle: "Официальный менеджер",
      verifiedManager: "Подтверждённый представитель",
      writeWhatsapp: "Написать в WhatsApp",
      call: "Позвонить",
      requestCallback: "Заказать звонок / видеообзор",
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
      request: "Заявка",
      favorites: "Избранное",
      verify: "Проверка",
    },
    footer: {
      rights: "Askar Auto · Официальный каталог",
      adminLink: "Панель управления",
    },
    admin: {
      title: "Панель управления",
      subtitle: "Демо-режим: все изменения сохраняются в браузере и сразу видны в каталоге.",
      loginTitle: "Вход для сотрудников",
      loginSubtitle: "Доступ к автопарку, заявкам клиентов, реестру номеров и настройкам.",
      loginUser: "Логин",
      loginPass: "Пароль",
      loginBtn: "Войти",
      loginError: "Неверный логин или пароль",
      loginLocked: (sec) => `Слишком много попыток. Подождите ${sec} сек.`,
      demoOwner: "Демо: Владелец",
      demoOsh: "Демо: Филиал Ош",
      logout: "Выйти",
      roleOwner: "Владелец",
      roleManager: "Менеджер",
      tabs: {
        inventory: "Автопарк",
        leads: "Заявки",
        managers: "Менеджеры",
        settings: "Настройки",
      },
      backToCatalog: "Каталог",
      searchPlaceholder: "Поиск по модели, VIN или #AA-1042",
      addCar: "Добавить авто",
      editCar: "Редактировать",
      duplicateCar: "Дублировать",
      deleteCar: "Удалить",
      confirmDelete: "Точно удалить?",
      activeValue: "Сумма в наличии и пути",
      resetDemo: "Сбросить демо-данные",
      resetConfirm: "Подтвердить сброс",
      resetDone: "Демо-данные восстановлены",
      statusUpdated: "Статус обновлён",
      priceUpdated: "Цена обновлена",
      carAdded: "Лот опубликован в каталоге",
      carUpdated: "Изменения сохранены",
      carDeleted: "Лот удалён",
      carDuplicated: "Копия лота создана",
      save: "Сохранить",
      cancel: "Отмена",
      modalTitle: "Новое авто в каталог",
      editorEditTitle: "Редактировать лот",
      editorLeadTitle: "Публикация из заявки",
      leadStatuses: {
        all: "Все",
        new: "Новая",
        in_progress: "В работе",
        published: "В каталоге",
        closed: "Закрыто",
      },
      leadTypes: {
        all: "Все",
        sell: "Продажа",
        buy: "Подбор",
      },
      publishToCatalog: "В каталог",
      leadsEmpty: "Заявок по выбранному фильтру пока нет",
      managersTitle: "Официальные номера (анти-скам база)",
      addManager: "Добавить менеджера",
      saveManager: "Сохранить менеджера",
      managerSaved: "Менеджер сохранён",
      managerDeleted: "Менеджер удалён",
      settingsRateTitle: "Курс валюты (USD → KGS)",
      settingsRateDesc: "Влияет на отображение цен в сомах во всём каталоге.",
      saveRate: "Сохранить курс",
      rateSaved: "Курс обновлён",
      backupTitle: "Резервная копия данных",
      backupDesc: "Экспорт и импорт всего автопарка, заявок и менеджеров в JSON.",
      exportJson: "Экспорт JSON",
      importJson: "Импорт JSON",
      exportCarsCsv: "Автопарк CSV",
      exportLeadsCsv: "Заявки CSV",
      csvExported: "Файл CSV выгружен",
      transitNextStep: "Этап +1",
      transitArrivedToast: "Авто прибыло и переведено в «В наличии»",
      leadNotePlaceholder: "Внутренняя заметка менеджера…",
      saveNote: "Сохранить",
      openPublishedLot: "Открыть лот",
      ownerOnlyNotice: "Доступно только владельцу. Менеджер видит данные в режиме чтения.",
      quickDemoLabel: "Быстрый демо-вход",
      managersDesc: "Изменения сразу применяются в проверке номера и футере.",
      managerNamePlaceholder: "Имя и фамилия",
      managerRolePlaceholder: "Должность / направление",
      leadVerifyBanner: "Проверьте двигатель, привод, пробег и замените демо-фото на реальные снимки автомобиля перед публикацией.",
      photosCount: (n) => `Фотографии (${n})`,
      makeCover: "Сделать обложкой",
      transitDaysPlaceholder: "Дней (10)",
      transitPointPlaceholder: "Текущая точка",
      prodTitle: "Готовность к продакшн-запуску (10 000+ посетителей)",
      prodItems: [
        "Отдельный поддомен admin.askarauto.kg за Cloudflare Access / IP-листом",
        "SQL-схема и сиды готовы в supabase/schema.sql и supabase/seed.sql",
        "Мгновенные уведомления о заявках #REQ в Telegram-группу менеджеров",
        "Cloudflare Turnstile + rate-limit на API против спам-ботов",
        "Фото в Cloudflare R2 / Supabase Storage с авто-очисткой EXIF",
        "Серверный аудит, 2FA (TOTP) и раздельные роли (Owner / Manager)",
      ],
      importOk: "Данные успешно восстановлены",
      importFail: "Некорректный JSON файл",
      auditTitle: "Журнал последних действий",
      fields: {
        brand: "Марка",
        model: "Модель",
        year: "Год",
        priceUsd: "Цена (USD)",
        origin: "Страна вывоза",
        location: "Локация",
        status: "Статус",
        engine: "Двигатель",
        transmission: "КПП",
        drive: "Привод",
        mileage: "Пробег (км)",
        color: "Цвет",
        vin: "VIN",
        manager: "Ответственный менеджер",
        customsCleared: "Растаможен в КР",
        photoPreset: "Студийный пресет фото",
        uploadPhotos: "Загрузить фото с устройства",
        noteRu: "Комментарий эксперта (RU)",
        noteKg: "Комментарий эксперта (KG)",
      },
    },
    whatsappMessage: (lot, title, year, price) =>
      `Здравствуйте, Askar Auto! Интересует ${title} (${year}), лот ${lot}, цена ${price}. Актуально?`,
  },
  kg: {
    brandName: "Askar Auto",
    brandSub: "Бишкек • Ош",
    submitRequest: "Өтүнмө калтыруу",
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
      priceRange: "Баасы ($)",
      mileage: "Жүрүшү (км)",
      anyMileage: "Баары",
      from: "дан",
      to: "чейин",
      upToKm: (n) => `${n} км чейин`,
      rangeFmt: (a, b) => `${a} – ${b}`,
      anyBudget: "Баары",
      upTo: (amount) => `${amount} чейин`,
      year: "Чыккан жылы",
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
      emptyDesc: "Чыпкаларды өзгөртүңүз же буйрутма калтырыңыз.",
      emptyRequestCta: "Буйрутма менен табуу",
      showAll: "Бардык унаалар",
      favoritesOnly: "Тандалган",
    },
    catalogCta: {
      sellTitle: "Унаа саткыңыз же таптыргыңыз келеби?",
      sellDesc: "30 секундда өтүнмө калтырыңыз — менеджер байланышып, деталдарды тактап берет.",
      sellBtn: "Унаа сатуу",
      buyBtn: "Буйрутма берүү",
    },
    compare: {
      add: "Салыштыруу",
      added: "Салыштырууга кошулду",
      removed: "Салыштыруудан өчүрүлдү",
      limit: "Эң көп 3 унаа салыштырылат",
      barLabel: (n) => `Салыштыруу · ${n}`,
      openBtn: "Ачуу",
      clearBtn: "Тазалоо",
      modalTitle: "Унааларды салыштыруу",
      bestPrice: "Эң жакшы баа",
      lowestMileage: "Аз жүрүш",
      openCar: "Ачуу",
    },
    story: {
      title: "Stories үчүн карточка",
      lightStyle: "Жарык",
      darkStyle: "Караңгы",
      downloadPng: "PNG жүктөө (1080×1920)",
      shareNative: "Бөлүшүү",
      downloaded: "PNG постер сакталды",
      openBtn: "Stories карточкасы (9:16)",
      generating: "Түзүлүүдө…",
    },
    recent: {
      title: "Жакында көргөндөр",
      clear: "Тазалоо",
    },
    request: {
      title: "Askar Auto'го өтүнмө",
      subtitle: "Менеджер байланышып, деталдарды тактайт жана жарыялоого жардам берет.",
      tabSell: "Унаа сатуу",
      tabBuy: "Унаа тандоо",
      brandLabel: "Марка",
      brandPlaceholder: "Toyota",
      modelLabel: "Модель",
      modelPlaceholder: "Camry 75",
      yearLabel: "Жылы",
      priceLabel: "Баасы ($)",
      mileageLabel: "Жүрүшү, км",
      desiredLabel: "Кандай унаа издейсиз",
      desiredPlaceholder: "Мисалы: Camry 80 Hybrid же Palisade 2023",
      originLabel: "Кайсы өлкөдөн",
      originAny: "Маанилүү эмес",
      originLocal: "КРда сатууда",
      budgetLabel: "Бюджет",
      budgetRangeLabel: "Бюджет ($)",
      yearRangeLabel: "Чыккан жылы",
      invalidFile: "JPG, PNG же WebP (10 МБ чейин) сүрөттөр гана кабыл алынат",
      cityLabel: "Шаар",
      cityOther: "Башка",
      photosLabel: "Сүрөт (милдеттүү эмес, 3кө чейин)",
      photosHint: "Кийин WhatsApp'тан да жиберсе болот",
      commentLabel: "Кыскача маалымат",
      commentPlaceholderSell: "Комплектация, боёгу, шашылыштыгы...",
      commentPlaceholderBuy: "Түсү, салону, жылы...",
      nameLabel: "Атыңыз",
      namePlaceholder: "Атыңызды жазыңыз",
      phoneLabel: "Телефон / WhatsApp",
      contactMethodLabel: "Кантип байланышалы",
      contactCall: "Чалуу",
      contactWhatsapp: "WhatsApp",
      submitSell: "Жарыялоого жиберүү",
      submitBuy: "Тандоо өтүнмөсүн жиберүү",
      invalidPhone: "Туура телефон номурун жазыңыз",
      requiredError: "Милдеттүү талааларды толтуруңуз",
      cooldownError: (sec) => `Кайра жиберүү үчүн ${sec} сек. күтүңүз`,
      successTitle: (code) => `${code} өтүнмөсү кабыл алынды`,
      successDesc: "Askar Auto менеджери 15 мүнөттө байланышып, деталдарды тактайт.",
      successWhatsapp: "Азыр WhatsApp'ка жазуу",
      successDone: "Даяр",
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
      copyLink: "Шилтемени көчүрүү",
      shareWhatsapp: "WhatsApp'ка жөнөтүү",
      storyCard: "Stories карточкасы (9:16)",
      printSheet: "Басып чыгаруу / PDF",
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
      inspectionTitle: "Текшерүү протоколу",
      inspectionItems: [
        "Юридикалык тазалык",
        "Carfax / Encar текшерүү",
        "Кузов жана боёк осмотру",
        "Кыймылдаткыч диагностикасы",
      ],
      managerTitle: "Расмий менеджер",
      verifiedManager: "Тастыкталган өкүл",
      writeWhatsapp: "WhatsApp'ка жазуу",
      call: "Чалуу",
      requestCallback: "Кайра чалуу / видеообзор",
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
      request: "Өтүнмө",
      favorites: "Тандалган",
      verify: "Текшерүү",
    },
    footer: {
      rights: "Askar Auto · Расмий каталог",
      adminLink: "Башкаруу панели",
    },
    admin: {
      title: "Башкаруу панели",
      subtitle: "Демо-режим: өзгөрүүлөр браузерде сакталып, каталогдо дароо көрүнөт.",
      loginTitle: "Кызматкерлер үчүн кирүү",
      loginSubtitle: "Автопаркка, өтүнмөлөргө, номур базасына жана жөндөөлөргө кирүү.",
      loginUser: "Логин",
      loginPass: "Сырсөз",
      loginBtn: "Кирүү",
      loginError: "Логин же сырсөз туура эмес",
      loginLocked: (sec) => `Аракет көп болду. ${sec} сек. күтүңүз.`,
      demoOwner: "Демо: Жетекчи",
      demoOsh: "Демо: Ош филиалы",
      logout: "Чыгуу",
      roleOwner: "Жетекчи",
      roleManager: "Менеджер",
      tabs: {
        inventory: "Автопарк",
        leads: "Өтүнмөлөр",
        managers: "Менеджерлер",
        settings: "Жөндөөлөр",
      },
      backToCatalog: "Каталог",
      searchPlaceholder: "Модель, VIN же #AA-1042 издөө",
      addCar: "Унаа кошуу",
      editCar: "Оңдоо",
      duplicateCar: "Көчүрмө",
      deleteCar: "Өчүрүү",
      confirmDelete: "Өчүрөбүзбү?",
      activeValue: "Сатууда жана жолдогу сумма",
      resetDemo: "Демону калыбына келтирүү",
      resetConfirm: "Ырастоо",
      resetDone: "Демо-маалыматтар калыбына келтирилди",
      statusUpdated: "Статус жаңыртылды",
      priceUpdated: "Баа жаңыртылды",
      carAdded: "Лот каталогго кошулду",
      carUpdated: "Өзгөрүүлөр сакталды",
      carDeleted: "Лот өчүрүлдү",
      carDuplicated: "Лоттун көчүрмөсү түзүлдү",
      save: "Сактоо",
      cancel: "Жокко чыгаруу",
      modalTitle: "Каталогго жаңы унаа",
      editorEditTitle: "Лотту оңдоо",
      editorLeadTitle: "Өтүнмөдөн жарыялоо",
      leadStatuses: {
        all: "Баары",
        new: "Жаңы",
        in_progress: "Иште",
        published: "Каталогдо",
        closed: "Жабык",
      },
      leadTypes: {
        all: "Баары",
        sell: "Сатуу",
        buy: "Тандоо",
      },
      publishToCatalog: "Каталогго",
      leadsEmpty: "Бул чыпка боюнча өтүнмө жок",
      managersTitle: "Расмий номурлар (анти-скам базасы)",
      addManager: "Менеджер кошуу",
      saveManager: "Сактоо",
      managerSaved: "Менеджер сакталды",
      managerDeleted: "Менеджер өчүрүлдү",
      settingsRateTitle: "Валюта курсу (USD → KGS)",
      settingsRateDesc: "Каталогдогу баардык сом бааларына таасир этет.",
      saveRate: "Курсту сактоо",
      rateSaved: "Курс жаңыртылды",
      backupTitle: "Маалыматтардын көчүрмөсү",
      backupDesc: "JSON форматында экспорт жана импорт.",
      exportJson: "JSON экспорт",
      importJson: "JSON импорт",
      exportCarsCsv: "Автопарк CSV",
      exportLeadsCsv: "Өтүнмөлөр CSV",
      csvExported: "CSV файл жүктөлдү",
      transitNextStep: "Этап +1",
      transitArrivedToast: "Унаа келип, «Сатууда» статусуна өттү",
      leadNotePlaceholder: "Менеджердин ички белгиси…",
      saveNote: "Сактоо",
      openPublishedLot: "Лотту ачуу",
      ownerOnlyNotice: "Жетекчи үчүн гана жеткиликтүү. Менеджер көрүү режиминде.",
      quickDemoLabel: "Тез демо-кирүү",
      managersDesc: "Өзгөрүүлөр номур текшерүүгө жана футерге дароо колдонулат.",
      managerNamePlaceholder: "Аты-жөнү",
      managerRolePlaceholder: "Кызматы / багыты",
      leadVerifyBanner: "Жарыялоодон мурун кыймылдаткычты, жүрүштү текшерип, демо-сүрөттөрдү унаанын чыныгы сүрөттөрүнө алмаштырыңыз.",
      photosCount: (n) => `Сүрөттөр (${n})`,
      makeCover: "Башкы сүрөт кылуу",
      transitDaysPlaceholder: "Күн (10)",
      transitPointPlaceholder: "Учурдагы жери",
      prodTitle: "Продакшн-ишке киргизүүгө даярдык (10 000+ колдонуучу)",
      prodItems: [
        "Өзүнчө admin.askarauto.kg поддомени Cloudflare Access / IP коргоосунда",
        "SQL-схема жана баштапкы маалыматтар supabase/schema.sql жана seed.sql",
        "#REQ өтүнмөлөрү боюнча Telegram тобуна дароо билдирүүлөр",
        "Спам-боттордон Cloudflare Turnstile + API rate-limit",
        "EXIF тазалоосу бар Cloudflare R2 / Supabase Storage сүрөт сактоочу жайы",
        "Сервердик аудит, 2FA (TOTP) жана бөлүнгөн ролдор (Owner / Manager)",
      ],
      importOk: "Маалыматтар калыбына келтирилди",
      importFail: "Туура эмес JSON файл",
      auditTitle: "Акыркы аракеттер журналы",
      fields: {
        brand: "Марка",
        model: "Модель",
        year: "Жылы",
        priceUsd: "Баасы (USD)",
        origin: "Келген өлкө",
        location: "Жайгашкан жери",
        status: "Статус",
        engine: "Кыймылдаткыч",
        transmission: "КПП",
        drive: "Тартуусу",
        mileage: "Жүрүшү (км)",
        color: "Түсү",
        vin: "VIN",
        manager: "Жооптуу менеджер",
        customsCleared: "КРда бажыдан өткөн",
        photoPreset: "Студиялык сүрөт топтому",
        uploadPhotos: "Түзмөктөн сүрөт жүктөө",
        noteRu: "Эксперттин белгиси (RU)",
        noteKg: "Эксперттин белгиси (KG)",
      },
    },
    whatsappMessage: (lot, title, year, price) =>
      `Саламатсызбы, Askar Auto! ${title} (${year}), лот ${lot}, баасы ${price} боюнча суроом бар. Сатууда барбы?`,
  },
};
