// Exam hub data. /exams/ (cards), /exams/lower-pcs-2026/ (tracker), /exams/uttarakhand-police-si/.

// UKPSC Lower PCS 2026 — Uttarakhand section of the prelims syllabus (units 5–10), taught as 7 chapters.
// A chapter is live when it has `links`; otherwise it shows "जल्द उपलब्ध".
export interface LssChapter { n: number; t: string; d: string; unit: string; links?: [string, string][] }
export const LSS_CHAPTERS: LssChapter[] = [
  { n: 1, t: 'भूमि व्यवस्था और राजस्व प्रशासन', d: 'थोकदारी, बेनाप, नजूल, नयाबाद, सिविल-सोयम वन, वन पंचायत, ज़मींदारी उन्मूलन, राजस्व पुलिस, भू-कानून 2025', unit: 'इकाई 9', links: [['/polity/land-revenue-system/', 'अध्याय पढ़ें']] },
  { n: 2, t: 'राज्य की राजव्यवस्था', d: 'विधानसभा, उच्च न्यायालय, लोकायुक्त, अधिकरण, सेवा का अधिकार, आरक्षण के कानून, UCC', unit: 'इकाई 9', links: [['/polity/legislative-assembly/', 'विधानसभा'], ['/polity/judiciary/', 'न्यायपालिका'], ['/polity/special-laws/', 'ख़ास कानून']] },
  { n: 3, t: 'उत्तराखंड की अर्थव्यवस्था', d: 'राज्य GDP, प्रति व्यक्ति आय, बजट, उद्योग, जलविद्युत, पर्यटन, खनिज और सभी 29 GI टैग', unit: 'इकाई 10', links: [['/gk/uttarakhand-arthvyavastha/', 'अध्याय पढ़ें'], ['/gk/uttarakhand-arthvyavastha/#gi', 'GI टैग']] },
  { n: 4, t: 'कृषि, बागवानी और पशुपालन', d: 'फ़सलें, फ़सल चक्र, बारहनाजा, सिंचाई, जोतें-चकबंदी, सेब-कीवी, मिलेट नीति, बद्री गाय, कृषि मंडियाँ', unit: 'इकाई 8, 9, 10', links: [['/geography/agriculture-land-use/', 'अध्याय पढ़ें'], ['/geography/agriculture-land-use/#mandi', 'मंडियाँ']] },
  { n: 5, t: 'आपदा और पर्यावरण आंदोलन', d: 'आपदा प्रबंधन, जल संकट, चिपको, मैती, बीज बचाओ, शराबबंदी आंदोलन', unit: 'इकाई 8 · भूगोल अध्याय 12–15' },
  { n: 6, t: 'जनसंख्या और पलायन', d: 'घनत्व, लिंगानुपात, साक्षरता, पलायन के कारण और असर', unit: 'इकाई 8 · भूगोल अध्याय 9' },
  { n: 7, t: 'संस्कृति भाग 2', d: 'वेशभूषा, आभूषण, वाद्य यंत्र, खान-पान, साहित्यकार, खेल और पुरस्कार', unit: 'इकाई 7' },
];
export const lssLive = () => LSS_CHAPTERS.filter((c) => c.links).length;

// Official prelims syllabus units (Advt. A-1/E-2/DR/LSS/2026-27) mapped to pages on this site.
export const LSS_MAP: [string, [string, string][]][] = [
  ['5. सामयिक घटनाएँ', [['/current-affairs/', 'रोज़ का करेंट (उत्तराखंड)'], ['/current-affairs/national/', 'राष्ट्रीय-अंतरराष्ट्रीय (साप्ताहिक)'], ['/gk/uttarakhand-varsh-2025-26/', 'वर्ष 2025–26']]],
  ['6. उत्तराखंड का इतिहास', [['/history/', 'इतिहास के 9 अध्याय']]],
  ['7. उत्तराखंड की संस्कृति', [['/gk/uttarakhand-sanskriti-janjatiyan/', 'संस्कृति और जनजातियाँ']]],
  ['8. भूगोल और जनांकिकी', [['/geography/', 'भूगोल के अध्याय'], ['/geography/agriculture-land-use/', 'कृषि और बागवानी'], ['/gk/uttarakhand-tulnatmak-talikayen/', 'ज़िलों की तुलना']]],
  ['9. आर्थिक, राजनीतिक व प्रशासनिक परिवेश', [['/polity/', 'राजव्यवस्था'], ['/polity/land-revenue-system/', 'भूमि व्यवस्था'], ['/geography/agriculture-land-use/#jot', 'जोतें व चकबंदी']]],
  ['10. आर्थिक व प्राकृतिक संसाधन', [['/gk/uttarakhand-arthvyavastha/', 'अर्थव्यवस्था'], ['/geography/agriculture-land-use/#mandi', 'कृषि मंडियाँ'], ['/gk/uttarakhand-yojanayen/', 'योजनाएँ']]],
];

// UKSSSC Advt. 85/UKSSSC/2026 (25 Nov 2026): SI and related uniformed posts. Read from the official PDF, 29 Nov 2026.
export const SI_POSTS: [string, string, number][] = [
  ['उप निरीक्षक नागरिक पुलिस (पुरुष/महिला)', 'उत्तराखंड पुलिस', 93],
  ['उप निरीक्षक अभिसूचना (पुरुष/महिला)', 'उत्तराखंड पुलिस', 19],
  ['प्लाटून कमांडर (पुरुष) PAC/IRB', 'उत्तराखंड पुलिस', 81],
  ['अग्निशमन द्वितीय अधिकारी', 'उत्तराखंड पुलिस', 5],
  ['उप आबकारी निरीक्षक', 'आबकारी विभाग', 2],
];
