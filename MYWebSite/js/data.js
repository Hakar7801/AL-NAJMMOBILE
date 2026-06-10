// Default data + schema for the FULL Al-Najm Mobile site
window.DEFAULT_DATA = {
  // ===== Brand & Theme =====
  brand: {
    name_ar: 'النجم موبايل',
    name_en: 'Al-Najm Mobile',
    tagline_ar: 'وكيل معتمد - شركة الكوزن تيليكوم',
    tagline_en: 'Authorized Dealer - Al-Kawthar Telecom',
    sub_tagline_ar: 'وكيل معتمد - شركة الكوزن تيليكوم .. اتصال أسهل',
    sub_tagline_en: 'Authorized Dealer - Al-Kawthar Telecom .. Easier Connection',
    logo_url: 'images/logo.svg',
    // Theme colors
    colors: {
      primary: '#c8102e',
      primaryDark: '#8b0a1f',
      primaryDarker: '#5d0614',
      gold: '#d4a017',
      bg: '#ffffff',
      bgAlt: '#f7f5f3',
      text: '#1a1a1a'
    },
    // Backgrounds
    hero_bg_url: '',         // optional uploaded image
    page_bg_url: '',          // optional page-wide background
    page_bg_color: '#ffffff',
    page_bg_pattern: 'none'  // none | dots | grid | lines
  },

  // ===== Hero / landing copy =====
  hero: {
    badge_ar: 'وكيل معتمد',
    badge_en: 'Authorized Dealer',
    title_ar: 'هاتفك القادم يبدأ من <span class="accent">النجم موبايل</span>',
    title_en: 'Your next phone starts at <span class="accent">Al-Najm Mobile</span>',
    desc_ar: 'أحدث الهواتف الذكية، إكسسوارات أصلية، صيانة متقنة وبرمجة احترافية - كل شيء تحت سقف واحد في صنعاء، الأصبحي.',
    desc_en: 'Latest smartphones, genuine accessories, expert repair and professional programming — all under one roof in Sana\'a, Al-Asbahy.',
    cta1_ar: 'تصفح الهواتف',
    cta1_en: 'Browse Phones',
    cta2_ar: 'خدمات الصيانة',
    cta2_en: 'Repair Services',
    stat1_ar: 'عميل سعيد',
    stat1_en: 'Happy Customers',
    stat2_ar: 'منتج متوفر',
    stat2_en: 'Products Available',
    stat3_ar: 'دعم فني',
    stat3_en: 'Tech Support',
    stat1_value: '1000+',
    stat2_value: '500+',
    stat3_value: '24/7',
    image_url: ''  // optional hero image
  },

  // ===== Features strip =====
  features: [
    { id: 'f1', icon: '📱', title_ar: 'هواتف أصلية', title_en: 'Genuine Phones', desc_ar: 'وكلاء معتمدون لأشهر الماركات العالمية بضمان وكفالة.', desc_en: 'Authorized dealers for top global brands with warranty.' },
    { id: 'f2', icon: '🎧', title_ar: 'إكسسوارات متنوعة', title_en: 'Wide Accessories', desc_ar: 'شواحن، سماعات، كفرات وواقيات شاشات بجودة عالية.', desc_en: 'Chargers, earphones, cases and screen protectors in high quality.' },
    { id: 'f3', icon: '🔧', title_ar: 'صيانة احترافية', title_en: 'Pro Repair', desc_ar: 'فنيون متخصصون بقطع غيار أصلية وكفالة على الإصلاح.', desc_en: 'Skilled technicians using original parts with repair warranty.' },
    { id: 'f4', icon: '⚙️', title_ar: 'برمجة متقنة', title_en: 'Pro Programming', desc_ar: 'فك قفل، تحديث، تثبيت تطبيقات وحل مشاكل البرمجيات.', desc_en: 'Network unlock, updates, app installation and software fixes.' }
  ],

  // ===== Products: phones =====
  phones: [
    { id: 'p1', brand: 'samsung', name_ar: 'Galaxy S24 Ultra', name_en: 'Galaxy S24 Ultra', desc_ar: 'شاشة 6.8 بوصة Dynamic AMOLED 2X، 200MP كاميرا، 12GB RAM', desc_en: '6.8" Dynamic AMOLED 2X, 200MP camera, 12GB RAM', price: 'استفسر عن السعر', icon: '📱', image: '' },
    { id: 'p2', brand: 'iphone', name_ar: 'iPhone 15 Pro Max', name_en: 'iPhone 15 Pro Max', desc_ar: 'شريحة A17 Pro، تيتانيوم، كاميرا 48MP ProRAW', desc_en: 'A17 Pro chip, Titanium, 48MP ProRAW camera', price: 'استفسر عن السعر', icon: '📱', image: '' },
    { id: 'p3', brand: 'huawei', name_ar: 'Huawei P60 Pro', name_en: 'Huawei P60 Pro', desc_ar: 'كاميرا XMAGE بدقة 48MP، شاشة OLED، شحن سريع 88W', desc_en: '48MP XMAGE camera, OLED display, 88W fast charge', price: 'استفسر عن السعر', icon: '📱', image: '' },
    { id: 'p4', brand: 'samsung', name_ar: 'Galaxy A55 5G', name_en: 'Galaxy A55 5G', desc_ar: 'شاشة 6.6 بوصة سوبر أموليد، 50MP كاميرا، 5000mAh', desc_en: '6.6" Super AMOLED, 50MP camera, 5000mAh', price: 'استفسر عن السعر', icon: '📱', image: '' },
    { id: 'p5', brand: 'iphone', name_ar: 'iPhone 14', name_en: 'iPhone 14', desc_ar: 'شريحة A15 Bionic، كاميرا مزدوجة 12MP، شاشة Super Retina XDR', desc_en: 'A15 Bionic, dual 12MP camera, Super Retina XDR', price: 'استفسر عن السعر', icon: '📱', image: '' },
    { id: 'p6', brand: 'other', name_ar: 'Xiaomi 14 Pro', name_en: 'Xiaomi 14 Pro', desc_ar: 'عدسات Leica، شحن 120W، شاشة 2K AMOLED', desc_en: 'Leica lenses, 120W charging, 2K AMOLED display', price: 'استفسر عن السعر', icon: '📱', image: '' },
    { id: 'p7', brand: 'samsung', name_ar: 'Galaxy Z Fold 5', name_en: 'Galaxy Z Fold 5', desc_ar: 'شاشة قابلة للطي 7.6 بوصة، Snapdragon 8 Gen 2', desc_en: '7.6" foldable display, Snapdragon 8 Gen 2', price: 'استفسر عن السعر', icon: '📱', image: '' },
    { id: 'p8', brand: 'huawei', name_ar: 'Huawei Nova 12', name_en: 'Huawei Nova 12', desc_ar: 'شاشة OLED 6.7 بوصة، كاميرا سيلفي 60MP', desc_en: '6.7" OLED, 60MP selfie camera', price: 'استفسر عن السعر', icon: '📱', image: '' }
  ],

  // ===== Accessories =====
  accessories: [
    { id: 'a1', name_ar: 'سماعة بلوتوث AirPods Pro', name_en: 'AirPods Pro Bluetooth Earbuds', desc_ar: 'إلغاء ضوضاء نشط، صوت مكاني', desc_en: 'Active noise cancellation, spatial audio', price: 'استفسر عن السعر', icon: '🎧', image: '' },
    { id: 'a2', name_ar: 'شاحن سريع 65W', name_en: '65W Fast Charger', desc_ar: 'متوافق مع جميع الأجهزة، شحن آمن وسريع', desc_en: 'Compatible with all devices, safe & fast', price: 'استفسر عن السعر', icon: '🔌', image: '' },
    { id: 'a3', name_ar: 'كفر حماية شفاف', name_en: 'Clear Protective Case', desc_ar: 'مقاوم للصدمات، شفاف 100%', desc_en: 'Shock resistant, 100% clear', price: 'استفسر عن السعر', icon: '🛡️', image: '' },
    { id: 'a4', name_ar: 'واقي شاشة زجاجي', name_en: 'Tempered Glass Screen Protector', desc_ar: 'مقاوم للخدش، وضوح عالي 9H', desc_en: 'Scratch resistant, 9H clarity', price: 'استفسر عن السعر', icon: '📐', image: '' },
    { id: 'a5', name_ar: 'باور بانك 20000mAh', name_en: '20000mAh Power Bank', desc_ar: 'شحن سريع، منفذين USB', desc_en: 'Fast charging, dual USB ports', price: 'استفسر عن السعر', icon: '🔋', image: '' },
    { id: 'a6', name_ar: 'كابل USB-C مضفر', name_en: 'Braided USB-C Cable', desc_ar: '1.5 متر، متين، شحن سريع', desc_en: '1.5m, durable, fast charge', price: 'استفسر عن السعر', icon: '🔗', image: '' },
    { id: 'a7', name_ar: 'شاحن سيارة لاسلكي', name_en: 'Wireless Car Charger', desc_ar: 'شحن سريع 15W، قاعدة تثبيت', desc_en: '15W fast charge, holder included', price: 'استفسر عن السعر', icon: '🚗', image: '' },
    { id: 'a8', name_ar: 'حامل هاتف للمكتب', name_en: 'Desktop Phone Stand', desc_ar: 'قابل للتعديل، معدني', desc_en: 'Adjustable, metal build', price: 'استفسر عن السعر', icon: '📲', image: '' }
  ],

  // ===== Services =====
  services: [
    {
      id: 's1',
      icon: '🛠️',
      title_ar: 'صيانة Hardware', title_en: 'Hardware Repair',
      items_ar: ['تبديل شاشات LCD','تبديل بطاريات','إصلاح منافذ شحن','إصلاح أعطال الصوت والشبكة'],
      items_en: ['LCD screen replacement','Battery replacement','Charging port repair','Audio & network fixes']
    },
    {
      id: 's2',
      icon: '💻',
      title_ar: 'برمجة Software', title_en: 'Software Services',
      items_ar: ['فك قفل الشبكات','تحديث النظام','استرجاع البيانات','حل مشاكل الإقلاع'],
      items_en: ['Network unlocking','System updates','Data recovery','Boot loop fixes']
    },
    {
      id: 's3',
      icon: '📲',
      title_ar: 'خدمات إضافية', title_en: 'Extra Services',
      items_ar: ['نقل بيانات بين الأجهزة','تثبيت تطبيقات وكاسر حماية','حماية الهاتف من الاختراق','استشارات فنية مجانية'],
      items_en: ['Data transfer between devices','Apps & bypass installation','Phone security & anti-hack','Free technical consultation']
    }
  ],

  // ===== About =====
  about: {
    title_ar: 'من نحن', title_en: 'About Us',
    p1_ar: 'النجم موبايل هو وجهتك الأولى في صنعاء لكل ما يخص الهواتف الذكية. نحن وكيل معتمد لـ شركة الكوزن تيليكوم، ونقدم لك تجربة شراء متكاملة تجمع بين الجودة، السعر المناسب، والخدمة ما بعد البيع.',
    p1_en: 'Al-Najm Mobile is your go-to destination in Sana\'a for everything related to smartphones. We are an authorized dealer of Al-Kawthar Telecom, offering a complete shopping experience combining quality, fair prices, and after-sales service.',
    p2_ar: 'فريقنا المتخصص جاهز لمساعدتك في اختيار الهاتف المناسب، توفير الإكسسوارات الأصلية، أو إصلاح جهازك بسرعة وكفاءة.',
    p2_en: 'Our specialized team is ready to help you choose the right phone, supply original accessories, or fix your device quickly and efficiently.',
    why_title_ar: 'لماذا النجم موبايل؟', why_title_en: 'Why Al-Najm Mobile?',
    why_desc_ar: 'لأننا نؤمن أن الهاتف ليس مجرد جهاز، بل جزء من حياتك. ولهذا نهتم بأدق التفاصيل في كل منتج نقدمه وكل خدمة نوفرها.',
    why_desc_en: 'Because we believe a phone is not just a device, it\'s part of your life. That\'s why we care about every detail in every product and service.',
    why_btn_ar: 'تواصل معنا الآن', why_btn_en: 'Contact us now',
    points: [
      { id: 'ap1', text_ar: 'منتجات أصلية بكفالة', text_en: 'Original products with warranty' },
      { id: 'ap2', text_ar: 'فنيون معتمدون', text_en: 'Certified technicians' },
      { id: 'ap3', text_ar: 'أسعار تنافسية', text_en: 'Competitive prices' },
      { id: 'ap4', text_ar: 'خدمة عملاء ممتازة', text_en: 'Excellent customer service' }
    ]
  },

  // ===== Contact =====
  contact: {
    address_ar: 'صنعاء - الأصبحي - بجانب سوبر ماركت كارفور - أمام سوق القات',
    address_en: "Sana'a - Al-Asbahy - next to Carrefour Supermarket - in front of the Qat Market",
    phones: ['777644776', '775888975', '737201461', '711516860'],
    whatsapp: '777644776',
    hours_ar: 'السبت - الخميس: 9 صباحاً - 10 مساءً',
    hours_en: 'Sat - Thu: 9 AM - 10 PM',
    map_query: 'صنعاء الأصبحي سوبر ماركت كارفور اليمن',
    map_query_en: 'Al-Asbahy Carrefour Supermarket Sana\'a Yemen',
    map_lat: 15.3694,
    map_lng: 44.1910,
    map_zoom: 17,
    map_enabled: true
  },

  // ===== Social media =====
  social: {
    enabled: true,
    links: [
      { id: 'fb',  type: 'facebook',  label_ar: 'فيسبوك',     label_en: 'Facebook',  url: '', icon: '📘' },
      { id: 'ig',  type: 'instagram', label_ar: 'انستجرام',   label_en: 'Instagram', url: '', icon: '📷' },
      { id: 'yt',  type: 'youtube',   label_ar: 'يوتيوب',     label_en: 'YouTube',   url: '', icon: '📺' },
      { id: 'tt',  type: 'tiktok',    label_ar: 'تيك توك',    label_en: 'TikTok',    url: '', icon: '🎵' },
      { id: 'x',   type: 'x',         label_ar: 'إكس (تويتر)', label_en: 'X (Twitter)', url: '', icon: '✖️' },
      { id: 'tg',  type: 'telegram',  label_ar: 'تليجرام',    label_en: 'Telegram',  url: '', icon: '✈️' },
      { id: 'sn',  type: 'snapchat',  label_ar: 'سناب شات',   label_en: 'Snapchat',  url: '', icon: '👻' },
      { id: 'wa',  type: 'whatsapp',  label_ar: 'واتساب',     label_en: 'WhatsApp',  url: '', icon: '💬' },
      { id: 'tk',  type: 'threads',   label_ar: 'ثريدز',      label_en: 'Threads',   url: '', icon: '🧵' },
      { id: 'ln',  type: 'linkedin',  label_ar: 'لينكدإن',    label_en: 'LinkedIn',  url: '', icon: '💼' }
    ]
  },

  // ===== Section visibility (which sections show on homepage) =====
  sections: {
    features: true,
    phones: true,
    accessories: true,
    services: true,
    about: true,
    contact: true
  },

  // ===== Orders (received from the cart) =====
  orders: [],

  // ===== Customer accounts (site visitors) =====
  customers: [],

  // ===== Featured/Discounted products (special numbers section) =====
  featured: [],

  // ===== Payment methods / e-wallets =====
  payments: {
    transfer_number: '775888975', // رقم الحوالة
    transfer_numbers_receive: ['+967775888975', '+967777644776', '+967737201461'], // الأرقام اللي توصلها رسالة الحوالة
    ewallet_numbers_receive: ['+967777644776', '+967775888975', '+967737201461'], // الأرقام اللي توصلها رسالة الإيداع
    ewallets: [
      { id: 'jeeb',   name_ar: 'جيب',     name_en: 'Jeeb',   icon: '💳' },
      { id: 'kuraimi',name_ar: 'كريمي',   name_en: 'Kuraimi',icon: '🏦' },
      { id: 'jawwal', name_ar: 'جوال',     name_en: 'Jawwal',  icon: '📱' },
      { id: 'banky',  name_ar: 'بنكي',    name_en: 'Banky',  icon: '🏛️' },
      { id: 'jawwaly',name_ar: 'جوالي',   name_en: 'Jawwaly',icon: '💸' }
    ]
  }
};
