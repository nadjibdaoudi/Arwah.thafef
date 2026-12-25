import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { StyleLookItem } from './data/portfolioData';

export type Language = 'en' | 'ar';

const STORAGE_KEY = 'arwah_language';

const AR: Record<string, string> = {
  // Navigation & hero
  'Primary navigation': 'التنقل الرئيسي',
  About: 'عن الصالون',
  Prices: 'الأسعار',
  Gallery: 'المعرض',
  'Book Now': 'احجز الآن',
  "a men's barbershop crafted for sharp cuts and effortless online booking":
    'صالون حلاقة رجالي مصمم لقصّات حادة وحجز سهل عبر الإنترنت',
  'Crown Barber master barber portrait': 'صورة الحلاق الرئيسي في كراون باربر',
  'Shop logo': 'شعار المتجر',
  'Barbershop Cuts and Craft Showcase': 'معرض قصّات وحرفية الصالون',

  // About
  'About us': 'من نحن',
  'about.text':
    'بخبرة تتجاوز عشر سنوات خلف الكرسي، نجمع بين تقاليد الموسى الكلاسيكية والقصّات العصرية الحادة وتنسيق اللحية. كل قصّة تُصمّم حسب شكل رأسك وأسلوبك. احجز كرسيك عبر الإنترنت في ثوانٍ واخرج بأفضل إطلالة.',

  // Services
  Services: 'الخدمات',
  'Loading live services…': 'جارٍ تحميل الخدمات المباشرة…',
  'Could not load the shop services right now.': 'تعذّر تحميل خدمات الصالون حاليًا.',
  'Try Again': 'حاول مرة أخرى',
  'No services are available for online booking yet.':
    'لا توجد خدمات متاحة للحجز عبر الإنترنت بعد.',
  'Book {name}': 'احجز {name}',
  'min': 'دقيقة',

  // Styles
  Styles: 'الإطلالات',
  'View Style': 'عرض الإطلالة',
  Signature: 'مميّزة',
  Ritual: 'طقس',
  Grooming: 'عناية',
  'Book This Style': 'احجز هذه الإطلالة',
  'Close style preview': 'إغلاق معاينة الإطلالة',
  'Previous style photo': 'الصورة السابقة للإطلالة',
  'Next style photo': 'الصورة التالية للإطلالة',
  'View look photo {n}': 'عرض صورة الإطلالة {n}',
  'Loading style looks…': 'جارٍ تحميل الإطلالات…',
  'No style looks are available for this shop yet.':
    'لا توجد إطلالات متاحة لهذا المتجر بعد.',
  'Could not load the shop style gallery right now.':
    'تعذّر تحميل معرض إطلالات المتجر حاليًا.',

  // Booking modal
  'Close booking dialog': 'إغلاق نافذة الحجز',
  'Booking sections': 'أقسام الحجز',
  'Online Reservations': 'الحجوزات عبر الإنترنت',
  'Book Your Chair': 'احجز كرسيك',
  'Book Appointment': 'حجز موعد',
  'My Bookings ({count})': 'حجوزاتي ({count})',
  'You have no upcoming appointments booked yet.': 'ليس لديك أي مواعيد قادمة بعد.',
  'Book a Cut': 'احجز قصّة',
  'Connected to SaaS': 'متصل بنظام SaaS',
  'Connecting to SaaS': 'جارٍ الاتصال بنظام SaaS',
  'refreshing…': 'جارٍ التحديث…',
  'shop: {slug}': 'المتجر: {slug}',
  'SaaS configured but catalog could not be loaded':
    'تم ضبط SaaS لكن تعذّر تحميل قائمة الخدمات',
  'Local demo mode (set VITE_SAAS_API_URL and VITE_SAAS_SHOP_SLUG)':
    'الوضع التجريبي المحلي (اضبط VITE_SAAS_API_URL و VITE_SAAS_SHOP_SLUG)',
  Retry: 'إعادة المحاولة',
  'We could not load the live services for this shop.':
    'تعذّر تحميل الخدمات المباشرة لهذا المتجر.',
  'Guest: {name} ({phone})': 'العميل: {name} ({phone})',
  'Cancel appointment {code}': 'إلغاء الموعد {code}',
  'Cancelling...': 'جارٍ الإلغاء...',
  Cancel: 'إلغاء',
  'Appointment Confirmed': 'تم تأكيد الموعد',
  'Ref {code}': 'المرجع {code}',
  Service: 'الخدمة',
  Barber: 'الحلاق',
  When: 'الموعد',
  Client: 'العميل',
  'View My Bookings': 'عرض حجوزاتي',
  'Book Another': 'احجز موعدًا آخر',
  'Select Service': 'اختر الخدمة',
  'Choose Barber': 'اختر الحلاق',
  'Pick a Date': 'اختر التاريخ',
  'Available Times': 'الأوقات المتاحة',
  'The shop is closed on the selected day. Please pick another date.':
    'الصالون مغلق في اليوم المحدد. يرجى اختيار تاريخ آخر.',
  'No barber is assigned to this service. Please choose another service.':
    'لا يوجد حلاق مسند لهذه الخدمة. يرجى اختيار خدمة أخرى.',
  'This barber is off on the selected day. Choose another barber or date.':
    'هذا الحلاق في عطلة يوم الموعد المحدد. اختر حلاقًا أو تاريخًا آخر.',
  'No times are available for this service on the selected day.':
    'لا توجد أوقات متاحة لهذه الخدمة في اليوم المحدد.',
  'Full Name': 'الاسم الكامل',
  'Phone Number': 'رقم الهاتف',
  'Email (Optional)': 'البريد الإلكتروني (اختياري)',
  'Notes (Optional)': 'ملاحظات (اختياري)',
  'Karim Mansour': 'كريم منصور',
  'Mid skin fade, textured top': 'قصّة متدرجة متوسطة مع أعلى كثيف',
  'Total:': 'الإجمالي:',
  'Confirm Booking': 'تأكيد الحجز',
  'Booking...': 'جارٍ الحجز...',
  'Any available barber': 'أي حلاق متاح',
  'First available chair': 'أول كرسي متاح',
  Pro: 'محترف',
  barber: 'حلاق',
  stylist: 'مصمم شعر',

  // Errors & status
  'Please select a barbershop service.': 'يرجى اختيار خدمة من الصالون.',
  'Please pick an appointment date.': 'يرجى اختيار تاريخ الموعد.',
  'Please select an available time slot.': 'يرجى اختيار وقت متاح.',
  'This time slot was just reserved. Please select another time.':
    'تم حجز هذا الوقت للتو. يرجى اختيار وقت آخر.',
  'Please enter your full name.': 'يرجى إدخال اسمك الكامل.',
  'Please enter a valid phone number (at least 7 digits).':
    'يرجى إدخال رقم هاتف صحيح (7 أرقام على الأقل).',
  'Please enter a valid email address.': 'يرجى إدخال بريد إلكتروني صحيح.',
  'Live booking is not connected for this shop. Please try again later.':
    'الحجز المباشر غير متصل لهذا المتجر. يرجى المحاولة لاحقًا.',
  'Services are still loading. Please try again in a moment.':
    'لا تزال الخدمات قيد التحميل. يرجى المحاولة بعد لحظات.',
  'Could not submit booking. Please try again.':
    'تعذّر إرسال الحجز. يرجى المحاولة مرة أخرى.',
  'Could not cancel this booking. Please try again.':
    'تعذّر إلغاء هذا الحجز. يرجى المحاولة مرة أخرى.',
  'Could not load availability from the SaaS.':
    'تعذّر تحميل الأوقات المتاحة من نظام SaaS.',
  'Could not load the live catalog.': 'تعذّر تحميل قائمة الخدمات المباشرة.',
  'at {time}': 'الساعة {time}',

  // Language switcher
  'Switch language': 'تغيير اللغة',
  'العربية': 'العربية',
  English: 'English',
};

interface I18nContextValue {
  lang: Language;
  dir: 'ltr' | 'rtl';
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  t: (key: string, vars?: Record<string, string | number>) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

function readInitialLanguage(): Language {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === 'ar' || stored === 'en') return stored;
  } catch {
    // ignore storage errors
  }
  return 'en';
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Language>(readInitialLanguage);

  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // ignore storage errors
    }
  }, [lang]);

  const setLang = useCallback((next: Language) => setLangState(next), []);
  const toggleLang = useCallback(
    () => setLangState((prev) => (prev === 'en' ? 'ar' : 'en')),
    []
  );

  const t = useCallback(
    (key: string, vars?: Record<string, string | number>) => {
      let text = lang === 'ar' ? AR[key] ?? key : key;
      if (vars) {
        for (const [name, value] of Object.entries(vars)) {
          text = text.replaceAll(`{${name}}`, String(value));
        }
      }
      return text;
    },
    [lang]
  );

  const value = useMemo<I18nContextValue>(
    () => ({
      lang,
      dir: lang === 'ar' ? 'rtl' : 'ltr',
      setLang,
      toggleLang,
      t,
    }),
    [lang, setLang, toggleLang, t]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside I18nProvider');
  return ctx;
}

const STYLE_TRANSLATIONS_AR: Record<
  string,
  { name: string; category: string; summary: string; duration: string }
> = {
  '01': {
    name: 'تدريج كامل تنفيذي',
    category: 'مميّزة',
    summary:
      'تدريج جلدي متباين يمتد بنعومة إلى أعلى الرأس الكثيف، مع تحديد حاد ومحيط دقيق.',
    duration: '45 دقيقة · 40$',
  },
  '02': {
    name: 'منشفة ساخنة وموس',
    category: 'طقس',
    summary:
      'طقس حلاقة بالموس المستقيم بتمهّل مع مناشف أوكالبتوس مبخّرة ثلاث مرات، ورغوة صندل، ولمسة حجرية باردة.',
    duration: '40 دقيقة · 35$',
  },
  '03': {
    name: 'نحت لحية ملكي',
    category: 'عناية',
    summary:
      'تنسيق هندسي للحية وتحديد الوجنتين بالموس المستقيم وبلسم نباتي مرطّب لإطلالة نظيفة ومحدّدة.',
    duration: '30 دقيقة · 25$',
  },
  '04': {
    name: 'تدريج بومبادور عصري',
    category: 'مميّزة',
    summary:
      'حجم كثيف في المقدمة يتوازن مع تدرّج متوسط ناعم وزوايا صدغ محددة لحضور لافت.',
    duration: '50 دقيقة · 45$',
  },
  '05': {
    name: 'قصّة ماكينة وتحديد دقيق',
    category: 'مميّزة',
    summary:
      'توحيد فائق النظافة بالماكينة مع تدريج صدغ جلدي حاد وتحديد هندسي بموس مستقيم عند مقدمة الرأس.',
    duration: '30 دقيقة · 28$',
  },
  '06': {
    name: 'قصّة فرنسية كثيفة',
    category: 'مميّزة',
    summary:
      'مقدمة كثيفة مقصوصة يدويًا مع تخفيف خفيف وتدريج منخفض ناعم لحركة طبيعية يومية.',
    duration: '45 دقيقة · 42$',
  },
  '07': {
    name: 'تسريح للخلف مُتقن',
    category: 'مميّزة',
    summary:
      'إطلالة كلاسيكية مسرّحة للخلف مع تدريج جانبي متدرّج وذقن مهذّب بلمسة تحريرية هادئة.',
    duration: '60 دقيقة · 55$',
  },
  '08': {
    name: 'طقس الفحم والبخار',
    category: 'طقس',
    summary:
      'علاج بالبخار والأوكالبتوس مع قناع فحم نباتي منقّي، ومساج للوجه وكمادة باردة.',
    duration: '35 دقيقة · 32$',
  },
  '09': {
    name: 'قصّة مقص احترافية',
    category: 'مميّزة',
    summary:
      'قصّة متوازنة بالمقص فوق المشط تراعي نمو الشعر الطبيعي، تُختتم بحلاقة رقبة بمنشفة دافئة.',
    duration: '45 دقيقة · 35$',
  },
  '10': {
    name: 'عناية كاملة أوبسيديان',
    category: 'عناية',
    summary:
      'تجربتنا المميزة المتكاملة: قصّة مخصّصة، ونحت لحية دقيق، ومناشف بخارية عطرية، وتنشيط لفروة الرأس.',
    duration: '75 دقيقة · 65$',
  },
};

export function localizeStyleLook(styleLook: StyleLookItem, lang: Language): StyleLookItem {
  // Live shop looks are entered by the shop owner, so their name and summary
  // are shown as written. Only the fixed category label and duration unit are
  // translated. Bundled demo looks keep their curated Arabic translations.
  if (styleLook.source === 'saas') {
    if (lang !== 'ar') return styleLook;
    const category = AR[styleLook.category] ?? styleLook.category;
    return {
      ...styleLook,
      category: category as StyleLookItem['category'],
      durationLabel: styleLook.durationLabel.replace(/\bmin\b/, 'دقيقة'),
    };
  }
  if (lang !== 'ar') return styleLook;
  const tr = STYLE_TRANSLATIONS_AR[styleLook.number];
  if (!tr) return styleLook;
  return {
    ...styleLook,
    name: tr.name,
    category: tr.category as StyleLookItem['category'],
    summary: tr.summary,
    durationLabel: tr.duration,
  };
}

export function LanguageToggle({ className = '' }: { className?: string }) {
  const { lang, toggleLang, t } = useI18n();
  return (
    <button
      type="button"
      onClick={toggleLang}
      aria-label={t('Switch language')}
      className={`fixed bottom-5 end-5 z-40 inline-flex items-center gap-2 rounded-full border border-[#D7E2EA]/35 bg-[#0C0C0C]/90 px-4 py-2 text-xs font-medium uppercase tracking-widest text-[#D7E2EA] shadow-lg backdrop-blur transition-colors hover:border-[#D7E2EA] hover:bg-[#D7E2EA] hover:text-[#0C0C0C] cursor-pointer ${className}`}
    >
      <span aria-hidden="true">{lang === 'en' ? 'ع' : 'A'}</span>
      <span>{lang === 'en' ? 'العربية' : 'English'}</span>
    </button>
  );
}
