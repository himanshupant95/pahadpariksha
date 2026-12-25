// Paid PDFs sold on the Instamojo store (pahadpariksha.myinstamojo.com, free Lite plan).
// The PDF files themselves are NOT in this repo (public repo = free download). They are built by
// scripts/store/ into store-out/ (gitignored) and uploaded to Instamojo by hand.
// Change a price here AND on Instamojo AND on the cover image (the covers print the price).
// Counts printed by scripts/store/pyq_book.py for the current PDF (and on the cover image). Rebuild → update here.
export const PYQ_BOOK = { qs: 553, papers: 28, pages: 73, official: 8 };

export const STORE_URL = 'https://pahadpariksha.myinstamojo.com/';

export interface StoreItem {
  key: 'kit' | 'pyq' | 'combo' | 'mock';
  title: string;
  short: string;
  price: number;
  was?: number;
  url: string;
  points: string[];
  tone: string; // card gradient, matches the cover colours
  img: string; // cover from public/images/store/<key>-480.webp, -640.webp and -960.webp (square)
}

export const STORE: Record<StoreItem['key'], StoreItem> = {
  mock: {
    key: 'mock',
    img: '/images/store/mock',
    title: 'UKSSSC समूह-ग स्नातक स्तर 2027: 10 मॉक टेस्ट (PDF)',
    short: '10 मॉक टेस्ट, स्नातक स्तर',
    price: 99,
    url: 'https://pahadpariksha.myinstamojo.com/product/uksssc-group-c-10-mock-tests-2027',
    points: ['100-100 प्रश्नों के 10 पूरे टेस्ट, विज्ञापन 87 के पाठ्यक्रम पर', '1,000 प्रश्न: 800 नए और 200 पिछले वर्षों के', 'उत्तर कुंजी और हर प्रश्न की व्याख्या', '149 पेज, प्रिंट करने लायक'],
    tone: 'linear-gradient(135deg,#064e3b,#0f766e)',
  },
  kit: {
    key: 'kit',
    img: '/images/store/kit',
    title: 'उत्तराखंड पुलिस SI और कांस्टेबल 2027: रिवीजन किट (PDF)',
    short: 'पुलिस SI-कांस्टेबल किट',
    price: 149,
    url: 'https://pahadpariksha.myinstamojo.com/product/uttraakhndd-pulis-si-aur-kaansttebl-2027-utt',
    points: ['उत्तराखंड GK के 5 हाई-यील्ड अध्याय', 'सामान्य हिंदी के 9 पूरे अध्याय', '100-100 प्रश्नों के 2 अभ्यास सेट, व्याख्या सहित', '122 पेज, प्रिंट करने लायक'],
    tone: 'linear-gradient(135deg,#1e3a8a,#14532d)',
  },
  pyq: {
    key: 'pyq',
    img: '/images/store/pyq',
    title: `उत्तराखंड GK PYQ बैंक: ${PYQ_BOOK.qs} हल प्रश्न (PDF)`,
    short: 'उत्तराखंड GK PYQ बैंक',
    price: 99,
    url: 'https://pahadpariksha.myinstamojo.com/product/uttraakhndd-gk-pyq-baink-571-hl-prshn-vissyv',
    points: [`UKPSC के ${PYQ_BOOK.papers} असली प्रश्नपत्र, 2002 से 2026`, `${PYQ_BOOK.official} हाल के प्रश्नपत्र आयोग की अंतिम कुंजी से, पुराने हमारे जाँचे उत्तरों के साथ`, 'हर प्रश्न के साथ व्याख्या', `${PYQ_BOOK.pages} पेज, प्रिंट करने लायक`],
    tone: 'linear-gradient(135deg,#065f46,#14532d)',
  },
  combo: {
    key: 'combo',
    img: '/images/store/combo',
    title: 'कॉम्बो: पुलिस किट + PYQ बैंक (2 PDF)',
    short: 'कॉम्बो: दोनों PDF',
    price: 199,
    was: 248,
    url: 'https://pahadpariksha.myinstamojo.com/product/konmbo-pulis-si-kaansttebl-riviijn-kitt-uttr',
    points: [`रिवीजन किट (122 पेज) + PYQ बैंक (${PYQ_BOOK.pages} पेज)`, 'एक ZIP फ़ाइल में दोनों PDF', '₹49 की बचत'],
    tone: 'linear-gradient(135deg,#7c2d12,#1e3a8a)',
  },
};
