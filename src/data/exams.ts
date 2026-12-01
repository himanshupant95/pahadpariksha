import { CHAPTERS as HCH, chapterHref } from './history';
import { GCHAPTERS, gHref } from './geography';
import { PCHAPTERS, pHref } from './polity';

// Exam hub data. /exams/ (cards), /exams/lower-pcs-2026/ (tracker), /exams/uttarakhand-police-si/.

// UKSSSC Advt. 85/UKSSSC/2026 (25 Nov 2026): SI and related uniformed posts. Read from the official PDF, 29 Nov 2026.
export const SI_POSTS: [string, string, number][] = [
  ['उप निरीक्षक नागरिक पुलिस (पुरुष/महिला)', 'उत्तराखंड पुलिस', 93],
  ['उप निरीक्षक अभिसूचना (पुरुष/महिला)', 'उत्तराखंड पुलिस', 19],
  ['प्लाटून कमांडर (पुरुष) PAC/IRB', 'उत्तराखंड पुलिस', 81],
  ['अग्निशमन द्वितीय अधिकारी', 'उत्तराखंड पुलिस', 5],
  ['उप आबकारी निरीक्षक', 'आबकारी विभाग', 2],
];

// Lower PCS prelims syllabus (GS units 5–10) as one card per topic page: built pages link, unbuilt show "जल्द".
// Cards come from the series data files, so a chapter turns live here the moment `live: true` is set there.
export interface LssCard { t: string; d: string; href?: string; tag?: string }
export interface LssUnit { id: string; n: string; name: string; syl: string; cards: LssCard[] }
const geo = (slugs: string[]): LssCard[] => slugs.map((sl) => { const c = GCHAPTERS.find((x) => x.slug === sl)!; return { t: c.title, d: c.hook, href: c.live ? gHref(c) : undefined, tag: `भूगोल · अध्याय ${c.part}` }; });
const pol = (skip: string[]): LssCard[] => PCHAPTERS.filter((c) => c.unit !== 'VI' && !skip.includes(c.slug)).map((c) => ({ t: c.title, d: c.hook, href: c.live ? pHref(c) : undefined, tag: `राजव्यवस्था · अध्याय ${c.part}` }));
export const LSS_UNITS: LssUnit[] = [
  { id: 'ikai-5', n: '5', name: 'सामयिक घटनाएँ', syl: 'राज्य, राष्ट्रीय व अंतरराष्ट्रीय महत्व की सामयिक घटनाएँ', cards: [
    { t: 'उत्तराखंड करेंट अफेयर्स (रोज़)', d: 'हर दिन के परीक्षा-उपयोगी बिंदु, तथ्य और क्विज़', href: '/current-affairs/', tag: 'करेंट' },
    { t: 'राष्ट्रीय-अंतरराष्ट्रीय करेंट (साप्ताहिक)', d: 'PIB और आधिकारिक स्रोतों से सत्यापित, PDF सहित', href: '/current-affairs/national/', tag: 'करेंट' },
    { t: 'मासिक संकलन: नवंबर 2026', d: 'पूरे महीने के उत्तराखंड बिंदु एक जगह', href: '/current-affairs/month/2026-11/', tag: 'करेंट' },
    { t: 'UKPSC प्रश्नपत्रों से निकले तथ्य', d: 'हाल के पेपरों में आए उत्तराखंड के ख़ास तथ्य, स्रोत सहित', href: '/gk/uttarakhand-pariksha-tathya/', tag: 'परीक्षा-तथ्य' },
    { t: 'उत्तराखंड वर्ष 2025–26', d: 'बजट, सूचकांक, कानून, नियुक्तियाँ और प्रमुख घटनाएँ', href: '/gk/uttarakhand-varsh-2025-26/', tag: 'वर्ष की समीक्षा' },
  ] },
  { id: 'ikai-6', n: '6', name: 'उत्तराखंड का इतिहास', syl: 'प्रागैतिहासिक काल से राज्य निर्माण तक, समाज सुधार आंदोलन', cards:
    HCH.map((c) => ({ t: c.title, d: `${c.period} · ${c.hook}`, href: c.live ? chapterHref(c) : undefined, tag: `इतिहास · अध्याय ${c.part}` })) },
  { id: 'ikai-7', n: '7', name: 'उत्तराखंड की संस्कृति', syl: 'जातियाँ-जनजातियाँ, धर्म, लोक साहित्य, वेशभूषा, मेले-त्योहार, नृत्य-वाद्य, खेल-पुरस्कार, साहित्यकार', cards: [
    { t: 'जनजातियाँ और लोक-संस्कृति', d: 'पाँच जनजातियाँ, पर्व, मेले, लोक नृत्य', href: '/gk/uttarakhand-sanskriti-janjatiyan/', tag: 'संस्कृति' },
    { t: 'देवभूमि दर्पण: 13 ज़िले', d: 'हर ज़िले के मेले, स्थल, संस्थान और व्यक्तित्व', href: '/gk/districts/', tag: 'ज़िले' },
    { t: 'संस्कृति भाग 2', d: 'वेशभूषा, आभूषण, वाद्य यंत्र, ढोल सागर, लोकगीत, खान-पान, साहित्यकार, खेल और पुरस्कार', href: '/gk/uttarakhand-veshbhusha-vadya-sahitya/', tag: 'संस्कृति' },
  ] },
  { id: 'ikai-8', n: '8', name: 'उत्तराखंड का भूगोल एवं जनांकिकी', syl: 'स्थिति, हिमालय, नदियाँ, पर्वत, जलवायु, वन, बागवानी, फ़सलें, सिंचाई, जोतें, आपदाएँ, जल संकट, पर्यावरण आंदोलन, जैव विविधता, जनसंख्या व पलायन', cards: [
    ...geo(['location-extent-boundaries', 'himalaya-formation-geology', 'physiographic-divisions', 'rivers-drainage', 'glaciers', 'climate', 'soils-vegetation', 'biodiversity-protected-areas', 'agriculture-land-use', 'population-settlement', 'disasters-environment']),
    { t: 'पर्यावरण आंदोलन', d: 'चिपको, मैती, बीज बचाओ, रक्षासूत्र, पानी राखो', href: '/geography/disasters-environment/#andolan', tag: 'भूगोल · अध्याय 12' },
    { t: 'पलायन और घोस्ट विलेज', d: 'पलायन आयोग, 1,792 गैर-आबाद गाँव, कारण और असर', href: '/geography/population-settlement/#palayan', tag: 'जनांकिकी' },
    { t: 'ज़िलों की तुलना और रैंक तालिकाएँ', d: 'जनसंख्या, क्षेत्रफल, घनत्व, लिंगानुपात, साक्षरता, वन आवरण', href: '/gk/uttarakhand-tulnatmak-talikayen/', tag: 'जनांकिकी' },
    { t: 'उत्तराखंड का मानचित्र', d: 'राजनीतिक और भौतिक मानचित्र, HD और PDF', href: '/gk/uttarakhand-maps/', tag: 'मानचित्र' },
  ] },
  { id: 'ikai-9', n: '9', name: 'आर्थिक, राजनीतिक व प्रशासनिक परिवेश', syl: 'सरकारें, सेवाएँ, प्रशासन, पंचायती राज, सहकारिता; गोरखा-ब्रिटिश भू-व्यवस्था, ज़मींदारी विनाश, राजस्व पुलिस; तिब्बत व्यापार, बेगार-डडवार', cards: pol([]) },
  { id: 'ikai-10', n: '10', name: 'आर्थिक व प्राकृतिक संसाधन', syl: 'मानव संसाधन, शिक्षा संस्थान; वन, जल, जड़ी-बूटी, कृषि, पशुधन, जलविद्युत, खनिज, पर्यटन, उद्योग; योजनाएँ, GSDP, बजट, कृषि मंडियाँ', cards: [
    { t: 'उत्तराखंड की अर्थव्यवस्था', d: 'GSDP, बजट, उद्योग, ऊर्जा, पर्यटन, खनिज, शिक्षा संस्थान, तिब्बत व्यापार', href: '/gk/uttarakhand-arthvyavastha/', tag: 'अर्थव्यवस्था' },
    { t: 'सभी 29 GI टैग', d: 'उत्पाद, ज़िले और वर्ष', href: '/gk/uttarakhand-arthvyavastha/#gi', tag: 'अर्थव्यवस्था' },
    { t: 'प्रमुख योजनाएँ 2000–2026', d: 'राज्य सरकार की योजनाएँ: लाभ और पात्रता', href: '/gk/uttarakhand-yojanayen/', tag: 'योजनाएँ' },
    { t: 'कृषि मंडियाँ और विपणन', d: 'मंडी अधिनियम 2011, मंडी परिषद रुद्रपुर, e-NAM', href: '/geography/agriculture-land-use/#mandi', tag: 'भूगोल · अध्याय 10' },
    ...geo(['resources-industries']),
  ] },
];
const allCards = LSS_UNITS.flatMap((u) => u.cards);
export const lssCounts = () => ({ live: allCards.filter((c) => c.href).length, total: allCards.length });

// UKPSC exam calendar 2026-27, updated: letter 128/2026-27, Haridwar, 23 Nov 2026 (published on psc.uk.gov.in 27 Nov 2026).
// [ISO start date, display date, exam, department]. Dates are provisional per the commission.
export const UKPSC_CAL_URL = 'https://psc.uk.gov.in/public/uploads/pdf/1795763678.pdf';
export const UKPSC_CAL: [string, string, string, string][] = [
  ['2026-11-29', '29 नवंबर 2026 (रवि)', 'सम्मिलित राज्य सिविल/प्रवर अधीनस्थ सेवा (अपर PCS) 2026 — प्रारंभिक', 'कार्मिक विभाग'],
  ['2026-12-06', '6 दिसंबर 2026 (रवि)', 'प्रवक्ता राजकीय इंटर कॉलेज 2025 — मुख्य (कला), वस्तुनिष्ठ', 'माध्यमिक शिक्षा विभाग'],
  ['2026-12-27', '27 दिसंबर 2026 (रवि)', 'सम्मिलित राज्य सिविल/अवर अधीनस्थ सेवा (लोअर PCS) 2026 — प्रारंभिक', 'कार्मिक विभाग'],
  ['2027-01-06', '6 जनवरी 2027 (बुध)', 'वैयक्तिक सहायक 2025 — वस्तुनिष्ठ व लिखित', 'उच्च न्यायालय, नैनीताल'],
  ['2027-01-30', '30 जनवरी 2027 (शनि)', 'प्रवक्ता राजकीय इंटर कॉलेज 2025 — मुख्य (गृह विज्ञान)', 'माध्यमिक शिक्षा विभाग'],
  ['2027-04-25', '25 अप्रैल 2027 (रवि)', 'कर एवं राजस्व निरीक्षक — वस्तुनिष्ठ', 'शहरी विकास विभाग'],
  ['2027-05-01', '1–2 मई 2027 (शनि-रवि)', 'पशु चिकित्साधिकारी — वस्तुनिष्ठ', 'पशुपालन विभाग'],
  ['2027-05-08', '8–14 मई 2027', 'सहायक अभियंता (सिविल/यांत्रिक/विद्युत/कृषि/आईटी) — मुख्य', 'ग्रामीण निर्माण, लघु सिंचाई, शहरी विकास आदि'],
  ['2027-05-30', '30 मई 2027 (रवि)', 'समीक्षा अधिकारी / सहायक समीक्षा अधिकारी (RO/ARO) 2026 — प्रारंभिक', 'सचिवालय व लोक सेवा आयोग'],
  ['2027-06-06', '6 जून 2027 (रवि)', 'समीक्षा अधिकारी (लेखा) / सहायक समीक्षा अधिकारी (लेखा) 2026 — प्रारंभिक', 'सचिवालय प्रशासन'],
  ['2027-06-26', '26 जून – 1 जुलाई 2027', 'कनिष्ठ अभियंता — मुख्य', 'लोक निर्माण, ग्रामीण निर्माण, लघु सिंचाई आदि'],
];
