export const LANGS = [
  { code: 'uz', label: "O'zbekcha" },
  { code: 'ru', label: 'Русский' },
  { code: 'en', label: 'English' },
];

const dict = {
  uz: {
    nav: { home: 'Bosh sahifa', products: 'Mahsulotlar', news: 'Yangiliklar', about: 'Biz haqimizda', contact: 'Aloqa' },
    header: { search: 'Mahsulot qidirish...', account: 'Hisobim', wishlist: 'Sevimlilar', cart: 'Savat' },
    brand: { tag: 'Sifat, qulaylik va ishonch' },
    hero: {
      eyebrow: 'Yangi mavsum', line1: 'Sifat, qulaylik', line2: 'va', accent: 'ishonch!',
      desc: "Har qadamda siz bilan bo'ladigan zamonaviy va sifatli erkaklar poyabzali. O'zingizga mos juftlikni tanlang.",
      btnProducts: "Mahsulotlarni ko'rish", btnAbout: 'Biz haqimizda', badge: '1000+ mamnun mijoz',
    },
    categories: { sport: 'Sport', kundalik: 'Kundalik', ishchi: 'Ishchi', klassik: 'Klassik', sandal: 'Sandallar', aksiya: 'Aksiya' },
    features: {
      qualityT: 'Yuqori sifat', qualityD: 'Sifat kafolati',
      deliveryT: 'Tez yetkazib berish', deliveryD: "O'z vaqtida yetkazamiz",
      returnsT: 'Oson qaytarish', returnsD: '14 kun ichida',
      supportT: "24/7 qo'llab-quvvatlash", supportD: 'Siz uchun doim tayyormiz',
    },
    home: {
      popularTitle: 'Mashhur mahsulotlar', viewAll: "Barchasini ko'rish",
      ctaTitle: "Yangi kolleksiyani birinchilardan bo'lib ko'ring",
      ctaDesc: "Chegirmalar va yangiliklardan xabardor bo'lish uchun bizga qo'shiling.",
      ctaBtn: 'Xarid qilishni boshlash',
    },
    products: {
      title: 'Mahsulotlar', subtitle: "Siz uchun eng sifatli va qulay oyoq kiyimlarini tanlang",
      category: 'Kategoriya', size: "O'lcham", color: 'Rang', price: 'Narx',
      clear: 'Filtrlarni tozalash',
      sortPopular: 'Saralash: Ommabop', sortPriceAsc: 'Narx: arzondan qimmatga', sortPriceDesc: 'Narx: qimmatdan arzonga', sortRating: "Reyting bo'yicha",
      results: (n) => `Jami ${n} ta mahsulot topildi`,
      emptyTitle: "Sizning so'rovingiz bo'yicha mahsulot topilmadi.", emptySub: "Filtrlarni o'zgartirib ko'ring.",
      addToCart: "Savatga qo'shildi",
    },
    about: {
      eyebrow: 'Biz haqimizda', title: 'TopObuv — Sifat, qulaylik va ishonch!',
      desc: "TopObuv Uzbekistan — erkaklar uchun zamonaviy, sifatli va qulay kiyimlarni taqdim etuvchi ishonchli do'kon. Bizning maqsadimiz — har bir mijozning ehtiyojini tushunish va unga eng yaxshi mahsulot hamda xizmatni taqdim etish.",
      p1T: 'Yuqori sifat', p1D: "Faqat sifat testidan o'tgan mahsulotlar",
      p2T: 'Qulaylik', p2D: 'Har bir qadamda qulaylik his qiling',
      p3T: 'Ishonch', p3D: 'Mingliab ishonchli va sodiq mijozlar',
      statsProducts: 'Mahsulotlar', statsCustomers: 'Mamnun mijozlar', statsSold: 'Sotilgan mahsulotlar', statsYears: 'Yillik tajriba',
      valuesTitle: 'Bizning qadriyatlarimiz',
      v1T: "Sifatga e'tibor", v1D: 'Har bir mahsulot ishlab chiqarish jarayonida sinaladi',
      v2T: "Mijoz birinchi o'rinda", v2D: 'Mijozlarimiz fikri va talablarini eshitib, ularga yordam beramiz',
      v3T: 'Tez va ishonchli yetkazib berish', v3D: "Buyurtmalarni o'z vaqtida, xavfsiz tarzda yetkazib beramiz",
      v4T: "24/7 qo'llab-quvvatlash", v4D: 'Savollaringiz uchun har doim bog\'lanishingiz mumkin',
      teamTitle: 'Bizning jamoamiz',
    },
    news: { title: 'Yangiliklar', readMore: "Batafsil o'qish" },
    contact: {
      title: "Biz bilan bog'laning",
      desc: "Savollaringiz bormi? Bizning jamoamiz sizga yordam berishga har doim tayyor. Quyidagi ma'lumotlar orqali biz bilan bog'lanishingiz mumkin.",
      phone: 'Telefon', email: 'Email', address: 'Manzil', mapPlaceholder: "Xarita shu yerda ko'rsatiladi",
      name: 'Ismingiz', phoneField: 'Telefon raqam', emailField: 'Email',
      message: 'Xabar', namePh: 'Ismingizni kiriting', phonePh: '+998 90 123 45 67', emailPh: 'example@mail.com',
      messagePh: 'Xabaringizni shu yerga yozing...', submit: 'Xabarni yuborish',
      success: '✓ Xabaringiz muvaffaqiyatli yuborildi. Tez orada bog\'lanamiz!',
    },
    cart: {
      title: 'Savat', empty: "Sizning savatingiz hozircha bo'sh.", emptyCta: 'Xarid qilishni boshlash',
      remove: "O'chirish", items: 'Mahsulotlar', delivery: 'Yetkazib berish', free: 'Bepul', total: 'Jami',
      checkout: 'Buyurtmani rasmiylashtirish',
    },
    auth: {
      signinTitle: 'Sign in', signinSub: "Hisobingizga kiring va xaridlarni davom ettiring",
      email: 'Email manzilingiz', password: 'Parol', emailPh: 'Email manzilingizni kiriting', passwordPh: 'Parolni kiriting',
      remember: 'Meni eslab qolish', forgot: 'Parolni unutdingizmi?', signinBtn: 'Sign in', or: 'yoki',
      google: 'Google orqali davom eting', noAccount: "Hisobingiz yo'qmi?", signupLink: 'Sign up',
      signupTitle: 'Sign up', signupSub: 'Yangi hisob yarating va qulay xarid qiling',
      firstName: 'Ism', lastName: 'Familiya', firstNamePh: 'Ismingizni kiriting', lastNamePh: 'Familiyangizni kiriting',
      phone: 'Telefon raqamingiz', phonePh: '+998 (__) ___-__-__',
      password2: 'Parolni tasdiqlang', passwordPh1: 'Parol yarating', passwordPh2: 'Parolni qayta kiriting',
      agreePre: 'Men', agreeTerms: 'foydalanuvchi shartlari', agreeAnd: 'va', agreePrivacy: 'maxfiylik siyosati',
      agreePost: 'bilan tanishib chiqdim va roziman',
      signupBtn: 'Sign up', hasAccount: 'Hisobingiz bormi?', signinLink: 'Sign in',
    },
    footer: {
      tagline: "Sifat va qulaylik — bizning shiorimiz. Har bir qadamda siz bilan bo'lamiz.",
      productsTitle: 'Mahsulotlar', customerTitle: 'Mijoz uchun',
      delivery: 'Yetkazib berish', payment: "To'lov usullari", returns: 'Qaytarish va almashtirish', faq: "Ko'p so'raladigan savollar",
      contactTitle: 'Aloqa', rights: '© 2026 TopObuv Uzbekistan. Barcha huquqlar himoyalangan.',
      terms: 'Foydalanish shartlari', privacy: 'Maxfiylik siyosati', admin: 'Admin panel',
    },
    theme: { light: 'Yorug\u2019 rejim', dark: 'Tungi rejim' },
  },

  ru: {
    nav: { home: 'Главная', products: 'Товары', news: 'Новости', about: 'О нас', contact: 'Контакты' },
    header: { search: 'Поиск товара...', account: 'Аккаунт', wishlist: 'Избранное', cart: 'Корзина' },
    brand: { tag: 'Качество, удобство и доверие' },
    hero: {
      eyebrow: 'Новый сезон', line1: 'Качество, удобство', line2: 'и', accent: 'доверие!',
      desc: 'Современная и качественная мужская обувь, которая всегда рядом с вами. Выберите подходящую пару.',
      btnProducts: 'Смотреть товары', btnAbout: 'О нас', badge: '1000+ довольных клиентов',
    },
    categories: { sport: 'Спорт', kundalik: 'Повседневная', ishchi: 'Рабочая', klassik: 'Классика', sandal: 'Сандалии', aksiya: 'Акция' },
    features: {
      qualityT: 'Высокое качество', qualityD: 'Гарантия качества',
      deliveryT: 'Быстрая доставка', deliveryD: 'Доставляем вовремя',
      returnsT: 'Лёгкий возврат', returnsD: 'В течение 14 дней',
      supportT: 'Поддержка 24/7', supportD: 'Мы всегда готовы помочь',
    },
    home: {
      popularTitle: 'Популярные товары', viewAll: 'Смотреть всё',
      ctaTitle: 'Первыми узнайте о новой коллекции',
      ctaDesc: 'Присоединяйтесь к нам, чтобы узнавать о скидках и новинках.',
      ctaBtn: 'Начать покупки',
    },
    products: {
      title: 'Товары', subtitle: 'Выберите для себя самую качественную и удобную обувь',
      category: 'Категория', size: 'Размер', color: 'Цвет', price: 'Цена',
      clear: 'Сбросить фильтры',
      sortPopular: 'Сортировка: Популярные', sortPriceAsc: 'Цена: по возрастанию', sortPriceDesc: 'Цена: по убыванию', sortRating: 'По рейтингу',
      results: (n) => `Найдено ${n} товаров`,
      emptyTitle: 'По вашему запросу товары не найдены.', emptySub: 'Попробуйте изменить фильтры.',
      addToCart: 'Добавлено в корзину',
    },
    about: {
      eyebrow: 'О нас', title: 'TopObuv — Качество, удобство и доверие!',
      desc: 'TopObuv Uzbekistan — надёжный магазин современной, качественной и удобной обуви для мужчин. Наша цель — понять потребности каждого клиента и предложить лучший товар и сервис.',
      p1T: 'Высокое качество', p1D: 'Только товары, прошедшие проверку качества',
      p2T: 'Удобство', p2D: 'Почувствуйте комфорт на каждом шагу',
      p3T: 'Доверие', p3D: 'Тысячи надёжных и постоянных клиентов',
      statsProducts: 'Товаров', statsCustomers: 'Довольных клиентов', statsSold: 'Продано товаров', statsYears: 'Лет опыта',
      valuesTitle: 'Наши ценности',
      v1T: 'Внимание к качеству', v1D: 'Каждый товар проверяется в процессе производства',
      v2T: 'Клиент на первом месте', v2D: 'Слушаем отзывы и потребности наших клиентов',
      v3T: 'Быстрая и надёжная доставка', v3D: 'Доставляем заказы вовремя и безопасно',
      v4T: 'Поддержка 24/7', v4D: 'Вы всегда можете обратиться к нам с вопросами',
      teamTitle: 'Наша команда',
    },
    news: { title: 'Новости', readMore: 'Читать далее' },
    contact: {
      title: 'Свяжитесь с нами',
      desc: 'Есть вопросы? Наша команда всегда готова помочь. Вы можете связаться с нами по указанным ниже данным.',
      phone: 'Телефон', email: 'Email', address: 'Адрес', mapPlaceholder: 'Здесь будет отображаться карта',
      name: 'Ваше имя', phoneField: 'Номер телефона', emailField: 'Email',
      message: 'Сообщение', namePh: 'Введите имя', phonePh: '+998 90 123 45 67', emailPh: 'example@mail.com',
      messagePh: 'Напишите ваше сообщение здесь...', submit: 'Отправить сообщение',
      success: '✓ Ваше сообщение успешно отправлено. Мы скоро свяжемся с вами!',
    },
    cart: {
      title: 'Корзина', empty: 'Ваша корзина пока пуста.', emptyCta: 'Начать покупки',
      remove: 'Удалить', items: 'Товары', delivery: 'Доставка', free: 'Бесплатно', total: 'Итого',
      checkout: 'Оформить заказ',
    },
    auth: {
      signinTitle: 'Вход', signinSub: 'Войдите в аккаунт и продолжите покупки',
      email: 'Ваш email', password: 'Пароль', emailPh: 'Введите email', passwordPh: 'Введите пароль',
      remember: 'Запомнить меня', forgot: 'Забыли пароль?', signinBtn: 'Войти', or: 'или',
      google: 'Продолжить через Google', noAccount: 'Нет аккаунта?', signupLink: 'Регистрация',
      signupTitle: 'Регистрация', signupSub: 'Создайте новый аккаунт для удобных покупок',
      firstName: 'Имя', lastName: 'Фамилия', firstNamePh: 'Введите имя', lastNamePh: 'Введите фамилию',
      phone: 'Ваш номер телефона', phonePh: '+998 (__) ___-__-__',
      password2: 'Подтвердите пароль', passwordPh1: 'Придумайте пароль', passwordPh2: 'Введите пароль ещё раз',
      agreePre: 'Я ознакомлен(а) с', agreeTerms: 'условиями использования', agreeAnd: 'и', agreePrivacy: 'политикой конфиденциальности',
      agreePost: 'и согласен(на) с ними',
      signupBtn: 'Зарегистрироваться', hasAccount: 'Уже есть аккаунт?', signinLink: 'Войти',
    },
    footer: {
      tagline: 'Качество и удобство — наш девиз. Мы рядом с вами на каждом шагу.',
      productsTitle: 'Товары', customerTitle: 'Клиентам',
      delivery: 'Доставка', payment: 'Способы оплаты', returns: 'Возврат и обмен', faq: 'Частые вопросы',
      contactTitle: 'Контакты', rights: '© 2026 TopObuv Uzbekistan. Все права защищены.',
      terms: 'Условия использования', privacy: 'Политика конфиденциальности', admin: 'Админ-панель',
    },
    theme: { light: 'Светлая тема', dark: 'Тёмная тема' },
  },

  en: {
    nav: { home: 'Home', products: 'Products', news: 'News', about: 'About us', contact: 'Contact' },
    header: { search: 'Search products...', account: 'Account', wishlist: 'Wishlist', cart: 'Cart' },
    brand: { tag: 'Quality, comfort and trust' },
    hero: {
      eyebrow: 'New season', line1: 'Quality, comfort', line2: 'and', accent: 'trust!',
      desc: "Modern, quality men's footwear that stays with you every step of the way. Find the pair that's right for you.",
      btnProducts: 'Shop products', btnAbout: 'About us', badge: '1000+ happy customers',
    },
    categories: { sport: 'Sport', kundalik: 'Casual', ishchi: 'Work', klassik: 'Classic', sandal: 'Sandals', aksiya: 'Sale' },
    features: {
      qualityT: 'High quality', qualityD: 'Quality guaranteed',
      deliveryT: 'Fast delivery', deliveryD: 'We deliver on time',
      returnsT: 'Easy returns', returnsD: 'Within 14 days',
      supportT: '24/7 support', supportD: "We're always ready for you",
    },
    home: {
      popularTitle: 'Popular products', viewAll: 'View all',
      ctaTitle: 'Be the first to see the new collection',
      ctaDesc: 'Join us to stay updated on discounts and new arrivals.',
      ctaBtn: 'Start shopping',
    },
    products: {
      title: 'Products', subtitle: 'Choose the highest quality, most comfortable footwear for you',
      category: 'Category', size: 'Size', color: 'Color', price: 'Price',
      clear: 'Clear filters',
      sortPopular: 'Sort: Popular', sortPriceAsc: 'Price: low to high', sortPriceDesc: 'Price: high to low', sortRating: 'By rating',
      results: (n) => `${n} products found`,
      emptyTitle: 'No products match your search.', emptySub: 'Try adjusting the filters.',
      addToCart: 'Added to cart',
    },
    about: {
      eyebrow: 'About us', title: 'TopObuv — Quality, comfort and trust!',
      desc: "TopObuv Uzbekistan is a trusted store offering modern, high-quality and comfortable footwear for men. Our goal is to understand every customer's needs and offer the best product and service.",
      p1T: 'High quality', p1D: 'Only products that pass quality testing',
      p2T: 'Comfort', p2D: 'Feel comfortable with every step',
      p3T: 'Trust', p3D: 'Thousands of loyal, trusting customers',
      statsProducts: 'Products', statsCustomers: 'Happy customers', statsSold: 'Products sold', statsYears: 'Years of experience',
      valuesTitle: 'Our values',
      v1T: 'Attention to quality', v1D: 'Every product is tested during manufacturing',
      v2T: 'Customer comes first', v2D: "We listen to our customers' feedback and needs",
      v3T: 'Fast, reliable delivery', v3D: 'We deliver orders on time and safely',
      v4T: '24/7 support', v4D: 'You can always reach us with your questions',
      teamTitle: 'Our team',
    },
    news: { title: 'News', readMore: 'Read more' },
    contact: {
      title: 'Get in touch',
      desc: 'Have questions? Our team is always ready to help. You can reach us using the details below.',
      phone: 'Phone', email: 'Email', address: 'Address', mapPlaceholder: 'Map will be shown here',
      name: 'Your name', phoneField: 'Phone number', emailField: 'Email',
      message: 'Message', namePh: 'Enter your name', phonePh: '+998 90 123 45 67', emailPh: 'example@mail.com',
      messagePh: 'Write your message here...', submit: 'Send message',
      success: "✓ Your message was sent successfully. We'll be in touch soon!",
    },
    cart: {
      title: 'Cart', empty: 'Your cart is empty.', emptyCta: 'Start shopping',
      remove: 'Remove', items: 'Items', delivery: 'Delivery', free: 'Free', total: 'Total',
      checkout: 'Checkout',
    },
    auth: {
      signinTitle: 'Sign in', signinSub: 'Sign in to your account and continue shopping',
      email: 'Your email', password: 'Password', emailPh: 'Enter your email', passwordPh: 'Enter your password',
      remember: 'Remember me', forgot: 'Forgot password?', signinBtn: 'Sign in', or: 'or',
      google: 'Continue with Google', noAccount: "Don't have an account?", signupLink: 'Sign up',
      signupTitle: 'Sign up', signupSub: 'Create a new account for a smoother checkout',
      firstName: 'First name', lastName: 'Last name', firstNamePh: 'Enter your first name', lastNamePh: 'Enter your last name',
      phone: 'Phone number', phonePh: '+998 (__) ___-__-__',
      password2: 'Confirm password', passwordPh1: 'Create a password', passwordPh2: 'Re-enter your password',
      agreePre: 'I have read and agree to the', agreeTerms: 'terms of use', agreeAnd: 'and', agreePrivacy: 'privacy policy',
      agreePost: '',
      signupBtn: 'Sign up', hasAccount: 'Already have an account?', signinLink: 'Sign in',
    },
    footer: {
      tagline: "Quality and comfort are our motto. We're with you every step of the way.",
      productsTitle: 'Products', customerTitle: 'Customer care',
      delivery: 'Delivery', payment: 'Payment methods', returns: 'Returns & exchanges', faq: 'FAQ',
      contactTitle: 'Contact', rights: '© 2026 TopObuv Uzbekistan. All rights reserved.',
      terms: 'Terms of use', privacy: 'Privacy policy', admin: 'Admin panel',
    },
    theme: { light: 'Light mode', dark: 'Dark mode' },
  },
};

export function t(lang, path) {
  const parts = path.split('.');
  let node = dict[lang] || dict.uz;
  for (const p of parts) {
    node = node?.[p];
  }
  if (node === undefined) {
    // fall back to Uzbek if a key is missing in the target language
    node = dict.uz;
    for (const p of parts) node = node?.[p];
  }
  return node;
}

export default dict;


// Built-in catalog names are translated on the client so language switching
// also updates products that came from the seeded backend catalog.
const productNameTranslations = {
  'Sport krossovka': { uz:'Sport krossovka', ru:'Спортивные кроссовки', en:'Sport sneakers' },
  'Sport krossovka Pro': { uz:'Sport krossovka Pro', ru:'Спортивные кроссовки Pro', en:'Sport sneakers Pro' },
  'Yugurish krossovkasi': { uz:'Yugurish krossovkasi', ru:'Кроссовки для бега', en:'Running sneakers' },
  'Yugurish krossovkasi Pro': { uz:'Yugurish krossovkasi Pro', ru:'Кроссовки для бега Pro', en:'Running sneakers Pro' },
  'Trening krossovkasi': { uz:'Trening krossovkasi', ru:'Тренировочные кроссовки', en:'Training sneakers' },
  'Trening krossovkasi Pro': { uz:'Trening krossovkasi Pro', ru:'Тренировочные кроссовки Pro', en:'Training sneakers Pro' },
  'Basketbol krossovkasi': { uz:'Basketbol krossovkasi', ru:'Баскетбольные кроссовки', en:'Basketball sneakers' },
  'Basketbol krossovkasi Pro': { uz:'Basketbol krossovkasi Pro', ru:'Баскетбольные кроссовки Pro', en:'Basketball sneakers Pro' },
  'Kundalik krossovka': { uz:'Kundalik krossovka', ru:'Повседневные кроссовки', en:'Casual sneakers' },
  'Kundalik krossovka Pro': { uz:'Kundalik krossovka Pro', ru:'Повседневные кроссовки Pro', en:'Casual sneakers Pro' },
  'Kundalik poyabzal': { uz:'Kundalik poyabzal', ru:'Повседневная обувь', en:'Casual shoes' },
  'Kundalik poyabzal Pro': { uz:'Kundalik poyabzal Pro', ru:'Повседневная обувь Pro', en:'Casual shoes Pro' },
  'Loafer poyabzal': { uz:'Loafer poyabzal', ru:'Лоферы', en:'Loafers' },
  'Loafer poyabzal Pro': { uz:'Loafer poyabzal Pro', ru:'Лоферы Pro', en:'Loafers Pro' },
  'Kanvas krossovka': { uz:'Kanvas krossovka', ru:'Кеды из канваса', en:'Canvas sneakers' },
  'Kanvas krossovka Pro': { uz:'Kanvas krossovka Pro', ru:'Кеды из канваса Pro', en:'Canvas sneakers Pro' },
  'Ishchi botinka': { uz:'Ishchi botinka', ru:'Рабочие ботинки', en:'Work boots' },
  'Ishchi botinka Pro': { uz:'Ishchi botinka Pro', ru:'Рабочие ботинки Pro', en:'Work boots Pro' },
  'Ishchi etik': { uz:'Ishchi etik', ru:'Рабочие сапоги', en:'Work boots' },
  'Ishchi etik Pro': { uz:'Ishchi etik Pro', ru:'Рабочие сапоги Pro', en:'Work boots Pro' },
  'Mustahkam botinka': { uz:'Mustahkam botinka', ru:'Прочные ботинки', en:'Durable boots' },
  'Mustahkam botinka Pro': { uz:'Mustahkam botinka Pro', ru:'Прочные ботинки Pro', en:'Durable boots Pro' },
  'Qishki ishchi etik': { uz:'Qishki ishchi etik', ru:'Зимние рабочие сапоги', en:'Winter work boots' },
  'Qishki ishchi etik Pro': { uz:'Qishki ishchi etik Pro', ru:'Зимние рабочие сапоги Pro', en:'Winter work boots Pro' },
  'Klassik tufli': { uz:'Klassik tufli', ru:'Классические туфли', en:'Classic shoes' },
  'Klassik tufli Pro': { uz:'Klassik tufli Pro', ru:'Классические туфли Pro', en:'Classic shoes Pro' },
  'Klassik charm tufli': { uz:'Klassik charm tufli', ru:'Классические кожаные туфли', en:'Classic leather shoes' },
  'Klassik charm tufli Pro': { uz:'Klassik charm tufli Pro', ru:'Классические кожаные туфли Pro', en:'Classic leather shoes Pro' },
  'Oksford tufli': { uz:'Oksford tufli', ru:'Туфли-оксфорды', en:'Oxford shoes' },
  'Oksford tufli Pro': { uz:'Oksford tufli Pro', ru:'Туфли-оксфорды Pro', en:'Oxford shoes Pro' },
  'Derbi tufli': { uz:'Derbi tufli', ru:'Туфли-дерби', en:'Derby shoes' },
  'Derbi tufli Pro': { uz:'Derbi tufli Pro', ru:'Туфли-дерби Pro', en:'Derby shoes Pro' },
  'Yozgi sandallar': { uz:'Yozgi sandallar', ru:'Летние сандалии', en:'Summer sandals' },
  'Yozgi sandallar Pro': { uz:'Yozgi sandallar Pro', ru:'Летние сандалии Pro', en:'Summer sandals Pro' },
  'Charm sandal': { uz:'Charm sandal', ru:'Кожаные сандалии', en:'Leather sandals' },
  'Charm sandal Pro': { uz:'Charm sandal Pro', ru:'Кожаные сандалии Pro', en:'Leather sandals Pro' },
  'Sport sandal': { uz:'Sport sandal', ru:'Спортивные сандалии', en:'Sport sandals' },
  'Sport sandal Pro': { uz:'Sport sandal Pro', ru:'Спортивные сандалии Pro', en:'Sport sandals Pro' },
  'Yengil shlyopanka': { uz:'Yengil shlyopanka', ru:'Лёгкие шлёпанцы', en:'Light slides' },
  'Yengil shlyopanka Pro': { uz:'Yengil shlyopanka Pro', ru:'Лёгкие шлёпанцы Pro', en:'Light slides Pro' },
};

export function productName(productOrName, lang = 'uz') {
  const name = typeof productOrName === 'string' ? productOrName : productOrName?.name;
  return productNameTranslations[name]?.[lang] || name || '';
}
