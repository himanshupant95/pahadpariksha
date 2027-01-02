// "सामान्य हिंदी" series (pillar: /hindi/). UKSSSC graduate level and other Group C exams: 20 of 100 marks.
// Chapters follow the official UKSSSC graduate-level syllabus (approved 25 Aug 2026), section 01 सामान्य हिंदी.
// Set `live: true` when a chapter ships. Standard references: कामता प्रसाद गुरु (हिंदी व्याकरण), NCERT व्याकरण,
// केंद्रीय हिंदी निदेशालय की मानक वर्तनी। Where books differ, the page says so.

export const HSERIES = {
  name: 'सामान्य हिंदी',
  tagline: 'नियम समझिए, 20 में से 20 अंक का लक्ष्य रखिए',
  href: '/hindi/',
};

export interface HChapter { part: number; slug: string; title: string; syl: string; hook: string; icon: string; en: string; live?: boolean }

export const HCHAPTERS: HChapter[] = [
  { part: 1, slug: 'sandhi', title: 'संधि और संधि-विच्छेद', syl: 'संधि एवं संधि विच्छेद', hook: 'स्वर, व्यंजन और विसर्ग संधि के सारे नियम, सूत्र और जाल', icon: 'अ+इ', en: 'Sandhi: joining of sounds', live: true },
  { part: 2, slug: 'samas', title: 'समास और समास-विग्रह', syl: 'शब्द संरचना: समास', hook: 'छह समास, पहचान की एक कुंजी और एक शब्द के दो समास', icon: 'नील+कंठ', en: 'Samas: compound words', live: true },
  { part: 3, slug: 'vartani-vakya-shuddhi', title: 'वर्तनी और वाक्य-शुद्धि', syl: 'हिंदी वर्तनी, विराम चिह्न, वाक्य-शुद्धि', hook: 'मानक वर्तनी, 60 अशुद्ध-शुद्ध शब्द और वाक्य की सात आम गलतियाँ', icon: 'शुद्ध', en: 'Spelling and sentence correction', live: true },
  { part: 4, slug: 'muhavare-lokoktiyan', title: 'मुहावरे और लोकोक्तियाँ', syl: 'मुहावरे एवं लोकोक्तियाँ', hook: 'अंगों से जुड़े मुहावरे, 31 लोकोक्तियाँ, अर्थ और प्रयोग', icon: 'नौ दो ग्यारह', en: 'Idioms (muhavare) and proverbs (lokoktiyan)', live: true },
  { part: 5, slug: 'shabd-bhandar', title: 'शब्द-भंडार', syl: 'तत्सम, तद्भव, देशज, आगत, पर्यायवाची, विलोम, अनेकार्थी', hook: '45 तत्सम-तद्भव जोड़े, विदेशी शब्द, पर्याय, विलोम और एक शब्द', icon: 'शब्द', en: 'Vocabulary: word origins, synonyms, antonyms', live: true },
  { part: 6, slug: 'shabd-sanrachna', title: 'संज्ञा से क्रिया तक, उपसर्ग और प्रत्यय', syl: 'संज्ञा, सर्वनाम, विशेषण, क्रिया, लिंग, वचन, कारक, उपसर्ग, प्रत्यय', hook: 'पद के आठ भेद, आठ कारक, 22 उपसर्ग और कृत्-तद्धित प्रत्यय', icon: 'पद', en: 'Parts of speech, case, prefixes and suffixes', live: true },
  { part: 7, slug: 'varn-vichar', title: 'हिंदी भाषा, देवनागरी और वर्ण-विचार', syl: 'भाषा, बोलियाँ, देवनागरी, वर्ण और ध्वनि', hook: 'हिंदी का विकास, पहाड़ी बोलियाँ, मानक वर्णमाला और उच्चारण स्थान', icon: 'क', en: 'Hindi language, Devanagari and phonetics', live: true },
  { part: 8, slug: 'vakya-parichay', title: 'वाक्य परिचय', syl: 'वाक्य की परिभाषा, अंग, प्रकार', hook: 'उद्देश्य-विधेय, उपवाक्य, सरल-संयुक्त-मिश्र और अर्थ के आठ भेद', icon: 'वाक्य', en: 'Sentence types', live: true },
  { part: 9, slug: 'patra-lekhan', title: 'पत्र-लेखन और कार्यालयी हिंदी', syl: 'टिप्पण, प्रारूपण, विज्ञप्ति, सरकारी और अर्धसरकारी पत्र', hook: 'चार प्रारूप, 11 रूपों का अंतर, राजभाषा नियम और 24 प्रशासनिक शब्द', icon: 'पत्र', en: 'Letter writing and official Hindi', live: true },
  { part: 10, slug: 'jansanchar-computer', title: 'जनसंचार और हिंदी में कंप्यूटर', syl: 'जनसंचार के माध्यम, हिंदी में कंप्यूटर का अनुप्रयोग', hook: 'माध्यम, यूनिकोड, हिंदी टाइपिंग और AI', icon: 'यूनिकोड', en: 'Mass media and Hindi computing', live: true },
];

export const hHref = (c: HChapter) => `/hindi/${c.slug}/`;
