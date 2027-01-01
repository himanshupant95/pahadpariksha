// "कंप्यूटर का आधारभूत ज्ञान" series (pillar: /computer/). Part of सामान्य ज्ञान एवं सामान्य अध्ययन (40 अंक) in the
// official UKSSSC graduate-level syllabus approved 25 Aug 2026 (VDO, VPDO, Patwari, Lekhpal, ARO etc.), unit
// "Fundamentals of Computers". Chapters follow its six bullets in order. Uses the Hindi series' visual system.

export const CSERIES = {
  name: 'कंप्यूटर का आधारभूत ज्ञान',
  tagline: 'UKSSSC पाठ्यक्रम की छह इकाइयाँ, सात अध्याय, आसान हिंदी में',
  href: '/computer/',
};

export interface CChapter { part: number; slug: string; title: string; syl: string; hook: string; icon: string; en: string; live?: boolean }

export const CCHAPTERS: CChapter[] = [
  { part: 1, slug: 'computer-fundamentals', title: 'कंप्यूटर की मूल बातें', syl: 'Computer basics, software, algorithms, flowcharts, programming languages', hook: 'पीढ़ियाँ, CPU, मेमोरी, इनपुट-आउटपुट, सॉफ़्टवेयर, एल्गोरिदम, फ़्लोचार्ट और प्रोग्रामिंग भाषाएँ', icon: 'CPU', en: 'Computer fundamentals', live: true },
  { part: 2, slug: 'operating-system', title: 'ऑपरेटिंग सिस्टम, विंडोज़ और लिनक्स', syl: 'OS concepts, open-source and proprietary OS, Windows features, shortcuts, software installation, Control Panel, system tools, Linux basics', hook: 'OS के कार्य और प्रकार, 32 कीबोर्ड शॉर्टकट, कंट्रोल पैनल और लिनक्स के मूल कमांड', icon: 'OS', en: 'Operating systems, Windows and Linux', live: true },
  { part: 3, slug: 'office-automation', title: 'ऑफ़िस ऑटोमेशन: Word, Excel, PowerPoint, Access', syl: 'Word processing, spreadsheets and presentation software', hook: 'वर्ड, एक्सेल, पावरपॉइंट और एक्सेस के फ़ीचर, फ़ॉर्मूले, फ़ंक्शन, शॉर्टकट और फ़ाइल एक्सटेंशन', icon: 'Σ', en: 'Office automation tools', live: true },
  { part: 4, slug: 'computer-networks', title: 'कंप्यूटर नेटवर्क', syl: 'Network characteristics, types and components, topologies, OSI model', hook: 'LAN से WAN तक, राउटर-स्विच-हब, पाँच टोपोलॉजी और OSI की सात परतें', icon: 'LAN', en: 'Computer networks', live: true },
  { part: 5, slug: 'internet-web', title: 'इंटरनेट, वेब और HTML', syl: 'Internet, WWW, IP address, URL, domain name, email, browser, search engine, protocols, website, HTML', hook: 'IP पता, URL के हिस्से, DNS, ई-मेल प्रोटोकॉल, पोर्ट नंबर और HTML के मूल टैग', icon: 'www', en: 'Internet, web and HTML', live: true },
  { part: 6, slug: 'cyber-security', title: 'साइबर सुरक्षा, साइबर अपराध और IT अधिनियम', syl: 'Cyber security, threats, Indian IT Act, firewalls, cookies, AI, data science, ML, IoT, blockchain, cloud, big data, edge computing, generative AI, AR/VR, green computing', hook: 'ठगी के 7 तरीके, डिजिटल अरेस्ट, 1930, मालवेयर, फ़ायरवॉल, IT अधिनियम और BNS की धाराएँ, CERT-In और उत्तराखंड का S4C', icon: '🔒', en: 'Cyber security and emerging technologies', live: true },
  { part: 7, slug: 'generative-ai', title: 'जनरेटिव AI और उभरती तकनीकें', syl: 'Artificial Intelligence, Data Science, Machine Learning, IoT, Blockchain, Cloud Computing, Big Data, Edge Computing, Generative AI, AR/VR, Green Computing', hook: 'AI, ML, LLM और ChatGPT कैसे काम करते हैं, डीपफ़ेक, IoT, ब्लॉकचेन, क्लाउड, IndiaAI मिशन और उत्तराखंड AI मिशन', icon: 'AI', en: 'Generative AI and emerging technologies', live: true },
];

export const cHref = (c: CChapter) => `/computer/${c.slug}/`;

// Real questions from UKSSSC papers, mapped to a chapter. a = index of the official answer.
export interface CPyq { ch: string; src: string; n: number; q: string; o: string[]; a: number; e: string }
export const CPYQ_SRC: Record<string, { by: string; short: string; href: string }> = {
  ja26: { by: 'UKSSSC', short: 'कनिष्ठ सहायक, 20 दिसंबर 2026 (सीरीज़ B)', href: '/answer-key/uksssc-junior-assistant-answer-key-2026/' },
};
export const CPYQ: CPyq[] = [
  { ch: 'computer-fundamentals', src: 'ja26', n: 11, q: 'निम्नलिखित कंप्यूटर हार्डवेयर घटकों में से किसे आउटपुट डिवाइस के रूप में वर्गीकृत नहीं किया गया है?', o: ['मॉनिटर', 'स्कैनर', 'प्रिंटर', 'प्लॉटर'], a: 1, e: 'स्कैनर कागज़ के चित्र या पाठ को कंप्यूटर में डालता है, इसलिए इनपुट डिवाइस है। मॉनिटर, प्रिंटर और प्लॉटर आउटपुट देते हैं।' },
  { ch: 'computer-fundamentals', src: 'ja26', n: 97, q: 'मूल IBM PC/XT मॉडल में उपयोग किया जाने वाला Intel 8088 किस प्रकार का माइक्रोप्रोसेसर था?', o: ['4-बिट', '64-बिट', '16-बिट', '32-बिट'], a: 2, e: '8088 अंदर से 16-बिट प्रोसेसर था, पर उसकी बाहरी डेटा बस 8-बिट की थी। IBM PC (1981) और PC/XT (1983) में यही लगा था।' },
  { ch: 'computer-fundamentals', src: 'ja26', n: 134, q: 'हाई परफॉर्मेंस कंप्यूटिंग के लिए निम्नलिखित में से कौन-सी इकाई सबसे तेज़ प्रोसेसिंग गति को दर्शाती है?', o: ['TFLOPS', 'GFLOPS', 'FLOPS', 'MFLOPS'], a: 0, e: 'FLOPS से M (मेगा, 10⁶), G (गीगा, 10⁹), T (टेरा, 10¹²) तक गति बढ़ती है। सुपरकंप्यूटर इससे भी आगे पेटा (10¹⁵) और एक्सा (10¹⁸) FLOPS तक जाते हैं।' },
  { ch: 'operating-system', src: 'ja26', n: 16, q: 'माइक्रोसॉफ्ट ने किस वर्ष विंडोज़ 3.0 ऑपरेटिंग सिस्टम जारी किया था?', o: ['1981', '1983', '1985', '1990'], a: 3, e: 'विंडोज़ 1.0 (20 नवंबर 1985) के बाद विंडोज़ 3.0 मई 1990 में आया, जो पहला बहुत लोकप्रिय संस्करण बना। 1981 में MS-DOS आया था।' },
  { ch: 'operating-system', src: 'ja26', n: 129, q: 'निम्नलिखित में से कौन-सा कार्य कंप्यूटर के ऑपरेटिंग सिस्टम द्वारा किया जाने वाला मुख्य कार्य नहीं है?', o: ['मेमोरी मैनेजमेंट', 'डिवाइस मैनेजमेंट', 'यूज़र के प्रोग्राम को कंपाइल करना', 'फ़ाइल मैनेजमेंट'], a: 2, e: 'प्रोग्राम को कंपाइल करना कंपाइलर (एक अलग सिस्टम सॉफ़्टवेयर) का काम है। मेमोरी, डिवाइस, फ़ाइल और प्रोसेस का प्रबंधन OS करता है।' },
  { ch: 'office-automation', src: 'ja26', n: 102, q: 'स्प्रेडशीट में चार्ट या ग्राफ का मुख्य उद्देश्य क्या होता है?', o: ['फॉर्मूला को प्रोग्राम के रूप में निष्पादित करना', 'विश्लेषण और तुलना के लिए डेटा को दृश्य रूप में प्रस्तुत करना', 'सेल डेटा स्टोरेज को बदलना', 'डेटा एंट्री को स्वचालित रूप से सत्यापित करना'], a: 1, e: 'चार्ट संख्याओं को चित्र (कॉलम, पाई, लाइन) में दिखाता है ताकि तुलना और रुझान जल्दी समझ आएँ। डेटा की जाँच डेटा वैलिडेशन से होती है।' },
  { ch: 'internet-web', src: 'ja26', n: 110, q: 'कंप्यूटर नेटवर्क में डोमेन नाम का मुख्य कार्य क्या है?', o: ['LAN में कंप्यूटरों को भौतिक रूप से जोड़ना', 'ट्रांसमिशन के दौरान डेटा एन्क्रिप्शन करना', 'स्थाई हार्डवेयर एड्रेस आवंटित करना', 'मानव पठनीय होस्ट नाम को एक IP address से मैप करना'], a: 3, e: 'डोमेन नाम (जैसे sssc.uk.gov.in) याद रखने में आसान नाम है। DNS इसे कंप्यूटर के IP पते में बदलता है। स्थायी हार्डवेयर पता MAC पता होता है।' },
  { ch: 'cyber-security', src: 'ja26', n: 1, q: 'सूचना प्रौद्योगिकी अधिनियम, 2000 के अंतर्गत डिजिटल हस्ताक्षर का मुख्य उद्देश्य क्या है?', o: ['ईमेल भेजते समय इंटरनेट की गति बढ़ाना', 'इलेक्ट्रॉनिक रिकॉर्ड की कानूनी वैधता, अखंडता और सुरक्षा सुनिश्चित करने के लिए उनका प्रमाणीकरण', 'हस्तलिखित दस्तावेजों को डिजिटल चित्रों में बदलना', 'कम्प्यूटर में पासवर्ड सुरक्षित रूप से संग्रहीत करना'], a: 1, e: 'IT अधिनियम की धारा 3 डिजिटल हस्ताक्षर से इलेक्ट्रॉनिक रिकॉर्ड के प्रमाणीकरण की बात करती है। इससे पता चलता है कि रिकॉर्ड किसने भेजा और उसमें बदलाव नहीं हुआ।' },
  { ch: 'cyber-security', src: 'ja26', n: 5, q: 'कंप्यूटर और इंटरनेट के संदर्भ में, कुकीज़ का मुख्य उद्देश्य क्या है?', o: ['कंप्यूटर को वायरस से बचाना', 'उपयोगकर्ता की जानकारी संग्रहित करना तथा ब्राउज़िंग अनुभव को बेहतर बनाना', 'इंटरनेट की गति बढ़ाना', 'ईमेल को एन्क्रिप्ट करना'], a: 1, e: 'कुकी वेबसाइट द्वारा ब्राउज़र में रखी गई छोटी टेक्स्ट फ़ाइल है, जो लॉग-इन, भाषा या कार्ट जैसी जानकारी याद रखती है।' },
];
