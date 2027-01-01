// UKSSSC and UKPSC sections: /exams/ (both side by side), /exams/uksssc/ and /exams/ukpsc/.
// Dates come from lib/calendar.ts and lib/phase.ts, so past exams drop off and "apply now" closes on their own at the nightly build.
import { calendarEvents, type CalEvent } from '../lib/calendar';
import { phase, statusLine, today } from '../lib/phase';
import { PAPERS } from './pyq';
import { SI_POSTS, GRAD_POSTS, CONSTABLE_POSTS, UKPSC_CAL_URL } from './exams';

export type Com = 'UKSSSC' | 'UKPSC';
export interface Card { href: string; kick: string; t: string; d: string; status: string; open?: boolean; img?: string; tag?: string }
export interface Link { href: string; t: string; d: string }
const sum = (a: (string | number)[][]) => a.reduce((n, p) => n + Number(p[2]), 0);
const over = (a: string) => phase(a) === 'over';
const IMG: Record<string, string> = { '84': 'constable', '85': 'si', '87': 'group-c' };
const card = (advt: string, href: string, t: string, d: string): Card => ({ href, t, d, kick: `विज्ञापन ${advt}/2026`, status: over(advt) ? 'परीक्षा हो चुकी' : statusLine(advt), open: phase(advt) === 'open', img: IMG[advt] });

export const COMMISSIONS: Record<Com, { slug: string; full: string; site: string; siteLabel: string; what: string; exams: string[]; cards: Card[]; mocks: Link[]; keys: Link[]; start: Link[]; answers: { q: string; a: string; href: string; l: string }[]; source: { t: string; href: string } }> = {
  UKSSSC: {
    slug: '/exams/uksssc/', full: 'उत्तराखंड अधीनस्थ सेवा चयन आयोग', site: 'https://sssc.uk.gov.in/', siteLabel: 'sssc.uk.gov.in',
    what: 'समूह "ग" की भर्तियाँ: पुलिस कांस्टेबल, पुलिस SI, पटवारी, ग्राम पंचायत विकास अधिकारी, कनिष्ठ सहायक और वन आरक्षी।',
    exams: ['कनिष्ठ सहायक और आशुलिपिक', 'पटवारी और लेखपाल', 'ग्राम विकास अधिकारी और ग्राम पंचायत विकास अधिकारी', 'वन आरक्षी', 'पुलिस कांस्टेबल और उप निरीक्षक'],
    cards: [
      card('84', '/exams/uttarakhand-police-constable/', 'पुलिस कांस्टेबल 2026', `${sum(CONSTABLE_POSTS)} पद, 12वीं पास। पद, आयु, लंबाई और दौड़ के अंक।`),
      card('85', '/exams/uttarakhand-police-si/', 'पुलिस SI 2026', `${sum(SI_POSTS)} पद, 200 अंकों की लिखित परीक्षा। योग्यता, फ़िज़िकल और असली पेपर।`),
      card('87', '/exams/uksssc-snatak-star-2026/', 'स्नातक स्तरीय भर्ती 2026', `${sum(GRAD_POSTS)} पद: पटवारी, ग्राम पंचायत विकास अधिकारी, सुपरवाइज़र और अन्य।`),
      { href: '/exams/uksssc-kanishth-sahayak-2026/', img: 'ja', kick: 'विज्ञापन 78 और 80', t: 'कनिष्ठ सहायक 2026', d: 'विज्ञापन 78 की परीक्षा 20 दिसंबर को हुई। विज्ञापन 80 के 553 पदों की नई तिथि बाकी है।', status: 'विज्ञापन 80 की परीक्षा स्थगित' },
    ],
    mocks: [
      { href: '/mock-test/uksssc-full-mock-1/', t: 'UKSSSC पूरा टेस्ट 1', d: '100 प्रश्न, 2 घंटे' },
      { href: '/mock-test/uksssc-full-mock-2/', t: 'UKSSSC पूरा टेस्ट 2', d: '100 प्रश्न, 2 घंटे' },
      { href: '/mock-test/uksssc-full-mock-3/', t: 'UKSSSC पूरा टेस्ट 3', d: '100 प्रश्न, 2 घंटे' },
      { href: '/mock-test/uksssc-group-c-mock-2027/', t: 'समूह-ग स्नातक मॉक 2027', d: 'स्नातक स्तरीय भर्ती के लिए' },
      { href: '/mock-test/uttarakhand-constable-2025-paper/', t: 'कांस्टेबल 2025 का असली पेपर', d: 'टाइमर और व्याख्या के साथ' },
      { href: '/mock-test/uttarakhand-si-mock-1/', t: 'पुलिस SI मॉक टेस्ट 1', d: 'उत्तराखंड GK और सामान्य हिंदी' },
    ],
    keys: [
      { href: '/answer-key/uksssc-junior-assistant-answer-key-2026/', t: 'कनिष्ठ सहायक 2026 उत्तर कुंजी', d: 'आयोग की औपबंधिक कुंजी, सभी 140 प्रश्न और स्कोर' },
      { href: '/exams/uksssc-snatak-star-2026/aavedan-kaise-karen/', t: 'स्नातक स्तरीय भर्ती: आवेदन कैसे करें', d: 'फ़ॉर्म भरने का पूरा तरीका' },
    ],
    start: [
      { href: '/gk/', t: 'उत्तराखंड GK', d: 'इतिहास, भूगोल, राजव्यवस्था और 13 ज़िले' },
      { href: '/hindi/', t: 'सामान्य हिंदी', d: 'संधि, समास, वर्तनी और मुहावरे' },
      { href: '/computer/', t: 'कंप्यूटर', d: 'स्नातक स्तरीय पाठ्यक्रम की इकाई' },
      { href: '/current-affairs/', t: 'उत्तराखंड करेंट अफेयर्स', d: 'रोज़ के परीक्षा-उपयोगी बिंदु' },
    ],
    answers: [
      { q: 'उत्तराखंड पुलिस का फ़िज़िकल कब होगा?', a: 'आयोग ने अभी तिथि घोषित नहीं की है। फ़िज़िकल पहले होगा और लिखित परीक्षा बाद में। कांस्टेबल की लिखित परीक्षा 4 अप्रैल 2027 को संभावित है।', href: '/exams/uttarakhand-police-constable/', l: 'कांस्टेबल फ़िज़िकल की पूरी जानकारी' },
      { q: 'उत्तराखंड SI की परीक्षा कब है?', a: 'लिखित परीक्षा की संभावित तिथि 18 अप्रैल 2027 है। इससे पहले शारीरिक मानक और दक्षता परीक्षा होगी, जिसकी तिथि अभी नहीं आई है।', href: '/exams/uttarakhand-police-si/', l: 'SI भर्ती का पूरा पेज' },
      { q: 'कनिष्ठ सहायक का पेपर कब है?', a: 'विज्ञापन 78 की परीक्षा 20 दिसंबर 2026 को हो चुकी है। विज्ञापन 80 की परीक्षा स्थगित है और उसकी नई तिथि अभी घोषित नहीं हुई है।', href: '/exams/uksssc-kanishth-sahayak-2026/', l: 'कनिष्ठ सहायक का पूरा पेज' },
    ],
    source: { t: 'आयोग के विज्ञापन और सूचनाएँ', href: 'https://sssc.uk.gov.in/recruitment-notification/' },
  },
  UKPSC: {
    slug: '/exams/ukpsc/', full: 'उत्तराखंड लोक सेवा आयोग, हरिद्वार', site: 'https://psc.uk.gov.in/', siteLabel: 'psc.uk.gov.in',
    what: 'राज्य सिविल सेवा और ऊँचे पदों की भर्तियाँ: अपर PCS, लोअर PCS, RO/ARO, राजस्व निरीक्षक और प्रवक्ता।',
    exams: ['सम्मिलित राज्य सिविल या प्रवर अधीनस्थ सेवा (अपर PCS)', 'सम्मिलित राज्य सिविल या अवर अधीनस्थ सेवा (लोअर PCS)', 'समीक्षा अधिकारी और सहायक समीक्षा अधिकारी (RO/ARO)', 'कर एवं राजस्व निरीक्षक', 'सहायक वन संरक्षक और वन क्षेत्राधिकारी (ACF/FRO)', 'प्रवक्ता, राजकीय इंटर कॉलेज'],
    cards: [
      { href: '/exams/ukpsc-ro-aro-2026/', img: 'ro-aro', kick: '74 पद', t: 'RO/ARO 2026', d: 'आवेदन 20 जनवरी 2027 तक: योग्यता, पैटर्न, कट-ऑफ़ और असली पेपर।', status: 'प्रारंभिक परीक्षा 30 मई 2027 (संभावित)' },
      { href: '/exams/lower-pcs-2026/', img: 'lower-pcs', kick: '54 पद', t: 'लोअर PCS 2026', d: over('LPCS') ? 'संभावित आंसर की, स्कोर और मुख्य परीक्षा का पैटर्न।' : 'उत्तराखंड की इकाई 5 से 10 की पूरी तैयारी।', status: over('LPCS') ? 'प्रारंभिक परीक्षा हो चुकी' : 'प्रारंभिक परीक्षा 27 दिसंबर 2026' },
      { href: '/exams/upper-pcs-2026-prelims-analysis/', img: 'upper-pcs', kick: 'पेपर विश्लेषण', t: 'अपर PCS 2026', d: '29 नवंबर के पेपर में उत्तराखंड के 56 प्रश्न, उत्तर सहित।', status: 'प्रारंभिक परीक्षा हो चुकी' },
    ],
    mocks: [1, 2, 3, 4, 5, 6].map((n) => ({ href: `/exams/lower-pcs-2026/mock-test-${n}/`, t: `लोअर PCS मॉक टेस्ट ${n}`, d: 'असली अंक योजना पर' })),
    keys: [
      { href: '/answer-key/lower-pcs-2026/', t: 'लोअर PCS 2026 उत्तर कुंजी', d: 'Set C की हमारी संभावित कुंजी और स्कोर कैलकुलेटर' },
      { href: '/exams/lower-pcs-2026-prelims-analysis/', t: 'लोअर PCS 2026 पेपर विश्लेषण', d: 'पेपर का स्तर और आगे क्या पूछा जा सकता है' },
    ],
    start: [
      { href: '/pyq/series/', t: 'विषयवार असली प्रश्न', d: 'जो विषय कमज़ोर है, उसी के प्रश्न' },
      { href: '/history/', t: 'उत्तराखंड का इतिहास', d: 'प्रागैतिहासिक काल से राज्य निर्माण तक' },
      { href: '/geography/', t: 'उत्तराखंड का भूगोल', d: 'नदियाँ, हिमनद, जलवायु और वन' },
      { href: '/polity/', t: 'उत्तराखंड की राजव्यवस्था', d: 'विधानसभा, पंचायती राज और ख़ास कानून' },
    ],
    answers: [
      { q: 'UKPSC RO/ARO 2026 की परीक्षा कब है?', a: 'आयोग के कैलेंडर में प्रारंभिक परीक्षा की संभावित तिथि 30 मई 2027 है। 74 पदों का विज्ञापन 31 दिसंबर 2026 को आया, आवेदन की अंतिम तिथि 20 जनवरी 2027 है।', href: '/exams/ukpsc-ro-aro-2026/', l: 'RO/ARO का पूरा पेज' },
      { q: 'लोअर PCS 2026 की मुख्य परीक्षा कब होगी?', a: 'आयोग के जुलाई 2027 तक के कैलेंडर में इसकी तिथि नहीं है। मुख्य परीक्षा 600 अंकों की होगी।', href: '/exams/lower-pcs-2026/', l: 'मुख्य परीक्षा का पैटर्न' },
      { q: 'UKSSSC और UKPSC में क्या अंतर है?', a: 'UKSSSC समूह "ग" के पदों की भर्ती करता है। UKPSC राज्य सिविल सेवा और दूसरे ऊँचे पदों की भर्ती करता है। दोनों में उत्तराखंड GK काम आता है।', href: '/exams/', l: 'दोनों आयोगों की परीक्षाएँ' },
    ],
    source: { t: 'आयोग का परीक्षा कैलेंडर (23 नवंबर 2026)', href: UKPSC_CAL_URL },
  },
};
// Notes read from the official advertisement (Advt 79, appendix 1: one paper, 100 questions, commerce and accountancy only)
const NOTE: Record<string, string> = { 'uksssc-79-exam': '100 प्रश्न, 2 घंटे। पूरा पेपर वाणिज्य, व्यापार प्रशासन और लेखा से है, इसमें उत्तराखंड GK नहीं है।' };
export const upcoming = (c: Com) => calendarEvents().filter((e) => e.source === c && e.kind === 'exam' && (e.end || e.date) >= today && !(e.href === '/exams/lower-pcs-2026/' && over('LPCS')))
  .map((e) => ({ ...e, title: e.title.replace(/^(UKSSSC|UKPSC):? /, '').replace(/: (लिखित परीक्षा|परीक्षा)(,.*)?$/, ''), note: NOTE[e.id], own: e.href && !e.href.includes('#') && e.href !== '/notices/' ? e.href : undefined })) as (CalEvent & { note?: string; own?: string })[];
export const daysTo = (iso: string) => Math.max(0, Math.round((Date.parse(iso) - Date.parse(today)) / 864e5));
// UKPSC keys sit on psc.uk.gov.in, UKSSSC keys on the state CDN
export const papersOf = (c: Com) => PAPERS.filter((p) => new URL(p.keyUrl).hostname === 'psc.uk.gov.in' ? c === 'UKPSC' : c === 'UKSSSC');
// Group C posts now filled by UKSSSC whose 2022-23 papers were set by UKPSC
export const SAME_POSTS = ['patwari-lekhpal-2022', 'junior-assistant-2022', 'forest-guard-2022', 'jail-warders-2022'].map((s) => PAPERS.find((p) => p.slug === s)!);
