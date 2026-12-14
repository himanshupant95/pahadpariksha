// Central site settings: edit here, changes apply everywhere.
export const SITE = {
  name: 'पहाड़ परीक्षा',
  nameEn: 'Pahad Pariksha',
  url: 'https://pahadpariksha.in',
  tagline: 'उत्तराखंड प्रतियोगी परीक्षाओं की संपूर्ण तैयारी',
  description:
    'UKSSSC और UKPSC परीक्षाओं के लिए उत्तराखंड सामान्य ज्ञान, सिलेबस, पिछले वर्षों के प्रश्न पत्र, करेंट अफेयर्स और मुफ्त प्रैक्टिस क्विज़, हिंदी में।',
  lang: 'hi',
  locale: 'hi_IN',
  author: {
    name: 'हिमांशु पंत',
    nameEn: 'Himanshu Pant',
    url: '/author/himanshu/',
  },
  // Contact is via the form on /contact/ (Google Forms backend). Set contactEmail once mail forwarding works.
  contactEmail: '',
  telegram: 'https://t.me/pahadpariksha',
  // Official social profiles (also used as schema.org sameAs). Quora is the founder's own profile, so it goes on the Person, not the Organization.
  social: [
    { key: 'telegram', label: 'Telegram', href: 'https://t.me/pahadpariksha' },
    { key: 'facebook', label: 'Facebook', href: 'https://www.facebook.com/pahadpariksha' },
    { key: 'pinterest', label: 'Pinterest', href: 'https://www.pinterest.com/pahadpariksha/' },
  ],
  founderSameAs: ['https://www.quora.com/profile/Himanshu-Pant-249'],
  gaId: 'G-ENLSJ7JMPL',
};

export const NAV = [
  { href: '/', label: 'Home', hi: 'होम' },
  { href: '/notices/', label: 'Notices', hi: 'सूचनाएँ' },
  { href: '/current-affairs/', label: 'Current Affairs', hi: 'करेंट अफेयर्स' },
  { href: '/exams/', label: 'Exams', hi: 'परीक्षाएँ' },
  { href: '/gk/', label: 'Uttarakhand GK', hi: 'उत्तराखंड GK' },
  { href: '/quiz/', label: 'Quiz', hi: 'क्विज़' },
  { href: '/search/', label: 'Search', hi: 'खोजें' },
];
