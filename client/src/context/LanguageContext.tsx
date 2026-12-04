import React, { createContext, useContext, useState } from 'react';

type Lang = 'en' | 'hi';

interface Translations {
  [key: string]: { en: string; hi: string };
}

const dict: Translations = {
  tagline: {
    en: 'Devotion in Every Detail.',
    hi: 'हर श्रृंगार में भक्ति, हर रूप में प्रेम।',
  },
  home: { en: 'Home', hi: 'मुख्य पृष्ठ' },
  shop: { en: 'Shop', hi: 'खरीदारी' },
  poshak: { en: 'Poshak', hi: 'पोशाक' },
  jewellery: { en: 'Jewellery', hi: 'आभूषण' },
  shringar: { en: 'Shringar', hi: 'श्रृंगार' },
  festivals: { en: 'Festival Collections', hi: 'उत्सव संग्रह' },
  designOwn: { en: 'Design Your Own', hi: 'स्वयं डिज़ाइन करें' },
  becomeSeller: { en: 'Become a Seller', hi: 'विक्रेता बनें' },
  searchPlaceholder: {
    en: 'Search Laddu Gopal poshak, mukut, bansuri, pichwai...',
    hi: 'लड्डू गोपाल पोशाक, मुकुट, बाँसुरी, पिछवाई खोजें...',
  },
  exploreCollection: { en: 'Explore Collection', hi: 'संग्रह देखें' },
  customizeKanha: { en: 'Customize Your Kanha', hi: 'अपने कान्हा का श्रृंगार रचें' },
  shopByCategory: { en: 'Shop by Sacred Category', hi: 'पवित्र श्रेणियों के अनुसार खरीदें' },
  bestsellingPoshak: { en: 'Bestselling Poshak', hi: 'सर्वाधिक लोकप्रिय पोशाक' },
  festivalSpecial: { en: 'Festival Special Collections', hi: 'उत्सव विशेष संग्रह' },
  completeShringar: { en: 'Complete Shringar Sets', hi: 'सम्पूर्ण श्रृंगार सेट' },
  vrindavanArtisans: { en: 'Handmade by Vrindavan Artisans', hi: 'वृंदावन के कारीगरों द्वारा हस्तनिर्मित' },
  newArrivals: { en: 'New Arrivals', hi: 'नवीनतम संग्रह' },
  featuredSellers: { en: 'Featured Vrindavan Studios', hi: 'प्रमुख वृंदावन कला केंद्र' },
  customerReviews: { en: 'Devotee Blessings & Reviews', hi: 'भक्तों के अनुभव एवं समीक्षाएँ' },
  aboutTitle: { en: 'About Shringarika', hi: 'श्रृंगारिका के विषय में' },
  addToCart: { en: 'Add to Cart', hi: 'कार्ट में जोड़ें' },
  buyNow: { en: 'Buy Now', hi: 'अभी खरीदें' },
};

interface LanguageContextValue {
  lang: Lang;
  setLang: (l: Lang) => void;
  toggleLang: () => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Lang>(() => {
    const saved = localStorage.getItem('shringarika_lang');
    return saved === 'hi' ? 'hi' : 'en';
  });

  const setLang = (l: Lang) => {
    setLangState(l);
    localStorage.setItem('shringarika_lang', l);
  };

  const toggleLang = () => setLang(lang === 'en' ? 'hi' : 'en');

  const t = (key: string) => dict[key]?.[lang] || key;

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}

