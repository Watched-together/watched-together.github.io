export type Lang = 'en' | 'ru'

export const DEFAULT_LANG: Lang = 'en'

export const translations = {
  en: {
    appName: 'Watched Together',
    nav: {
      home: 'Home',
      trending: 'Trending',
      search: 'Search',
      watchlist: 'Watchlist',
    },
    actions: {
      search: 'Search',
      language: 'Language',
      theme: 'Theme',
      login: 'Log in',
      seeAll: 'See all',
      menu: 'Menu',
    },
    home: {
      eyebrow: 'Discover something new',
      title: 'What should we watch tonight?',
      subtitle: 'Find movies and TV shows to watch together, in English or Russian.',
      searchPlaceholder: 'Search movies and TV shows…',
      popular: 'Popular right now',
    },
    trending: {
      title: 'Trending now',
      subtitle: 'The most popular titles on TheTVDB.',
    },
    search: {
      title: 'Search',
      placeholder: 'Search movies and TV shows…',
      resultsFor: 'Results for “{{query}}”',
      hint: 'Start typing to find movies and TV shows.',
      noResults: 'Nothing found. Try another query.',
    },
    show: {
      overview: 'Overview',
      back: 'Back',
      notFound: 'Title not found.',
      series: 'TV series',
      movie: 'Movie',
      artwork: 'Posters',
      screenshots: 'Season Posters',
      trailers: 'Trailer',
      backdrops: 'Backdrops',
    },
    watchlist: {
      title: 'Watchlist',
      subtitle: 'Everything you want to watch, in one place.',
      empty: 'Your watchlist is empty.',
      emptyHint: 'Add titles you want to watch together and they will appear here.',
      signInTitle: 'Log in to see your watchlist',
      signInHint: 'Your watchlist is saved to your account so it stays with you on every device.',
    },
    auth: {
      loginTitle: 'Welcome back',
      loginSubtitle: 'Log in to sync your watchlist across devices.',
      registerTitle: 'Create your account',
      registerSubtitle: 'Save the movies and shows you want to watch together.',
      email: 'Email',
      emailPlaceholder: 'you@example.com',
      password: 'Password',
      passwordPlaceholder: 'At least 6 characters',
      confirmPassword: 'Confirm password',
      confirmPlaceholder: 'Repeat your password',
      showPassword: 'Show password',
      hidePassword: 'Hide password',
      loginAction: 'Log in',
      registerAction: 'Create account',
      signOut: 'Log out',
      noAccount: 'New to Watched Together?',
      createAccount: 'Create an account',
      haveAccount: 'Already have an account?',
      checkEmail: 'Almost there! Check your inbox to confirm your email, then log in.',
      signedInAs: 'Signed in as',
      guestTitle: 'Sync your watchlist',
      guestText: 'Log in to keep your list across devices.',
      asideTitle: 'Watch together, effortlessly.',
      asideText: 'Save titles, compare tastes, and always know what to watch next.',
      featureSync: 'One shared watchlist',
      featureLanguage: 'English and Russian',
      featureCatalog: 'Thousands of movies and shows',
      errors: {
        required: 'Fill in all fields.',
        invalidEmail: 'Enter a valid email address.',
        passwordTooShort: 'Password must be at least 6 characters.',
        passwordMismatch: 'Passwords do not match.',
        invalidCredentials: 'Incorrect email or password.',
        emailNotConfirmed: 'Confirm your email first — we sent you a link.',
        userExists: 'An account with this email already exists.',
        weakPassword: 'Choose a stronger password.',
        rateLimit: 'Too many attempts. Please try again later.',
        notConfigured: 'Sign-in is not configured. Add your Supabase keys to .env.local.',
        generic: 'Something went wrong. Please try again.',
      },
    },
    badge: {
      series: 'Series',
      movie: 'Movie',
    },
    carousel: {
      prev: 'Previous',
      next: 'Next',
      close: 'Close',
    },
    common: {
      loading: 'Loading…',
      error: 'Something went wrong.',
      tryAgain: 'Try again',
      unknown: 'Unknown',
    },
    lang: {
      en: 'English',
      ru: 'Русский',
    },
  },
  ru: {
    appName: 'Watched Together',
    nav: {
      home: 'Главная',
      trending: 'В тренде',
      search: 'Поиск',
      watchlist: 'Список просмотра',
    },
    actions: {
      search: 'Найти',
      language: 'Язык',
      theme: 'Оформление',
      login: 'Войти',
      seeAll: 'Смотреть все',
      menu: 'Меню',
    },
    home: {
      eyebrow: 'Откройте для себя новое',
      title: 'Что посмотрим сегодня вечером?',
      subtitle: 'Фильмы и сериалы для просмотра вдвоём — на русском и английском.',
      searchPlaceholder: 'Поиск фильмов и сериалов…',
      popular: 'Сейчас популярно',
    },
    trending: {
      title: 'Сейчас в тренде',
      subtitle: 'Самые популярные тайтлы на TheTVDB.',
    },
    search: {
      title: 'Поиск',
      placeholder: 'Поиск фильмов и сериалов…',
      resultsFor: 'Результаты по запросу «{{query}}»',
      hint: 'Начните вводить название, чтобы найти фильмы и сериалы.',
      noResults: 'Ничего не найдено. Попробуйте другой запрос.',
    },
    show: {
      overview: 'Описание',
      back: 'Назад',
      notFound: 'Тайтл не найден.',
      series: 'Сериал',
      movie: 'Фильм',
      artwork: 'Постеры',
      screenshots: 'Постеры сезонов',
      trailers: 'Трейлер',
      backdrops: 'Бэкдропы',
    },
    watchlist: {
      title: 'Список просмотра',
      subtitle: 'Всё, что вы хотите посмотреть, в одном месте.',
      empty: 'Ваш список просмотра пуст.',
      emptyHint: 'Добавляйте тайтлы, которые хотите посмотреть вместе, и они появятся здесь.',
      signInTitle: 'Войдите, чтобы увидеть список',
      signInHint: 'Список просмотра сохраняется в аккаунте и доступен на всех устройствах.',
    },
    auth: {
      loginTitle: 'С возвращением',
      loginSubtitle: 'Войдите, чтобы синхронизировать список просмотра между устройствами.',
      registerTitle: 'Создайте аккаунт',
      registerSubtitle: 'Сохраняйте фильмы и сериалы, которые хотите посмотреть вместе.',
      email: 'Email',
      emailPlaceholder: 'you@example.com',
      password: 'Пароль',
      passwordPlaceholder: 'Минимум 6 символов',
      confirmPassword: 'Повторите пароль',
      confirmPlaceholder: 'Введите пароль ещё раз',
      showPassword: 'Показать пароль',
      hidePassword: 'Скрыть пароль',
      loginAction: 'Войти',
      registerAction: 'Зарегистрироваться',
      signOut: 'Выйти',
      noAccount: 'Впервые на Watched Together?',
      createAccount: 'Создать аккаунт',
      haveAccount: 'Уже есть аккаунт?',
      checkEmail: 'Почти готово! Подтвердите email по ссылке из письма, затем войдите.',
      signedInAs: 'Вы вошли как',
      guestTitle: 'Синхронизируйте список',
      guestText: 'Войдите, чтобы сохранить список на всех устройствах.',
      asideTitle: 'Смотреть вместе — легко.',
      asideText: 'Сохраняйте тайтлы, сравнивайте вкусы и всегда знайте, что посмотреть дальше.',
      featureSync: 'Общий список просмотра',
      featureLanguage: 'Русский и английский',
      featureCatalog: 'Тысячи фильмов и сериалов',
      errors: {
        required: 'Заполните все поля.',
        invalidEmail: 'Введите корректный адрес email.',
        passwordTooShort: 'Пароль должен быть не короче 6 символов.',
        passwordMismatch: 'Пароли не совпадают.',
        invalidCredentials: 'Неверный email или пароль.',
        emailNotConfirmed: 'Сначала подтвердите email — мы отправили вам письмо.',
        userExists: 'Аккаунт с таким email уже существует.',
        weakPassword: 'Выберите более надёжный пароль.',
        rateLimit: 'Слишком много попыток. Попробуйте позже.',
        notConfigured: 'Вход не настроен. Добавьте ключи Supabase в .env.local.',
        generic: 'Что-то пошло не так. Попробуйте ещё раз.',
      },
    },
    badge: {
      series: 'Сериал',
      movie: 'Фильм',
    },
    carousel: {
      prev: 'Назад',
      next: 'Вперёд',
      close: 'Закрыть',
    },
    common: {
      loading: 'Загрузка…',
      error: 'Что-то пошло не так.',
      tryAgain: 'Попробовать ещё раз',
      unknown: 'Неизвестно',
    },
    lang: {
      en: 'English',
      ru: 'Русский',
    },
  },
}

const STATUS_LABELS: Record<Lang, Record<string, string>> = {
  en: {},
  ru: {
    Ended: 'Завершён',
    Continuing: 'Продолжается',
    Released: 'Вышел',
    Upcoming: 'Ожидается',
    'In Production': 'В производстве',
    Canceled: 'Отменён',
    Cancelled: 'Отменён',
  },
}

export function localizeStatus(lang: Lang, status: string): string {
  return STATUS_LABELS[lang][status] ?? status
}

export function t(lang: Lang, key: string, params?: Record<string, string>): string {  const keys = key.split('.')
  let value: unknown = translations[lang] ?? translations[DEFAULT_LANG]
  for (const k of keys) {
    value = (value as Record<string, unknown> | null)?.[k] ?? null
    if (value == null) break
  }
  if (typeof value !== 'string') {
    value = translations[DEFAULT_LANG]
    for (const k of keys) {
      value = (value as Record<string, unknown> | null)?.[k] ?? null
      if (value == null) return key
    }
  }
  let result = value as string
  if (params) {
    result = result.replace(/\{\{(\w+)\}\}/g, (_, p) => params[p] ?? `{{${p}}}`)
  }
  return result
}
