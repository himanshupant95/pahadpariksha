// "उत्तराखंड का भूगोल", chapter series (pillar: /geography/). Set `live: true` when a chapter ships.
export const GSERIES = {
  name: 'उत्तराखंड का भूगोल',
  nameEn: 'Uttarakhand Geography',
  tagline: 'शून्य से UPSC/UKPSC स्तर तक: मानचित्रों के साथ, अध्याय-दर-अध्याय',
  blurb: 'स्थिति और हिमालय के निर्माण से लेकर नदियों, हिमनदों, जलवायु, वन, जनसंख्या, आपदाओं और परीक्षा-अभ्यास तक: भारतीय सर्वेक्षण विभाग, GSI, वाडिया संस्थान, जनगणना जैसे आधिकारिक व वैज्ञानिक स्रोतों पर आधारित, अपने बनाए मानचित्रों के साथ।',
  href: '/geography/',
};

export interface GChapter { part: number; slug: string; title: string; unit: string; hook: string; live?: boolean; img?: string; see?: [string, string]; href?: string }

export const UNITS = [
  { id: 'I', name: 'भाग I: भौगोलिक आधार' },
  { id: 'II', name: 'भाग II: अपवाह तंत्र व जल' },
  { id: 'III', name: 'भाग III: जलवायु व पारिस्थितिकी' },
  { id: 'IV', name: 'भाग IV: मानव व आर्थिक भूगोल' },
  { id: 'V', name: 'भाग V: भौगोलिक चुनौतियाँ (आपदाएँ)' },
  { id: 'VII', name: 'भाग VI: परीक्षा-तैयारी' },
];

export const GCHAPTERS: GChapter[] = [
  { part: 1, slug: 'location-extent-boundaries', unit: 'I', title: 'स्थिति, विस्तार और सीमाएँ', hook: 'अक्षांश-देशांतर, क्षेत्रफल, पड़ोसी राज्य-देश, 13 ज़िले, सामरिक महत्त्व', live: true, img: '/maps/geo/g01-extent-320.webp' },
  { part: 2, slug: 'himalaya-formation-geology', unit: 'I', title: 'हिमालय का निर्माण और भूगर्भीय संरचना', hook: 'पृथ्वी की परतें, प्लेट विवर्तनिकी, टेथिस, MBT-MCT, उत्तराखंड की चट्टानें', live: true, img: '/maps/geo/g03-profile-garhwal-320.webp' },
  { part: 3, slug: 'physiographic-divisions', unit: 'I', title: 'भौतिक विभाजन: तराई से टेथिस तक', hook: 'तराई, भाबर, शिवालिक, दून, लघु व वृहत हिमालय, घाटियाँ, दर्रे, चोटियाँ', live: true, img: '/maps/geo/g03-profile-kumaon-320.webp' },
  { part: 4, slug: 'rivers-drainage', unit: 'II', title: 'नदियाँ और अपवाह तंत्र', hook: 'यमुना, भागीरथी, अलकनंदा, रामगंगा, काली-सरयू, पंच प्रयाग, बाँध, झीलें', live: true, img: '/maps/geo/g04-river-systems-320.webp' },
  { part: 5, slug: 'glaciers', unit: 'II', title: 'हिमनद और हिमनदीय भू-आकृतियाँ', hook: 'गंगोत्री, सतोपंथ, मिलम, पिंडारी, मोरेन, सर्क, पीछे हटते हिमनद, GLOF', live: true, img: '/maps/geo/g05-glaciers-320.webp' },
  { part: 6, slug: 'climate', unit: 'III', title: 'जलवायु', hook: 'मानसून, पश्चिमी विक्षोभ, पर्वतीय वर्षा, बादल फटना, ऊँचाई और तापमान', live: true, img: '/maps/geo/g06-district-rainfall-320.webp' },
  { part: 7, slug: 'soils-vegetation', unit: 'III', title: 'मिट्टियाँ और प्राकृतिक वनस्पति', hook: 'ऊँचाई के अनुसार वन, बुग्याल, मिट्टी के प्रकार व अपरदन', live: true, img: '/maps/geo/g07-vegetation-belts-320.webp' },
  { part: 8, slug: 'biodiversity-protected-areas', unit: 'III', title: 'जैव विविधता और संरक्षित क्षेत्र', hook: 'कॉर्बेट, राजाजी, नंदा देवी, फूलों की घाटी, गंगोत्री, अभयारण्य', live: true, img: '/maps/geo/g08-protected-areas-320.webp' },
  { part: 9, slug: 'population-settlement', unit: 'IV', title: 'जनसंख्या और बस्तियाँ', hook: 'जनगणना 2011, ज़िलेवार वितरण, घटती आबादी, घोस्ट विलेज, पलायन आयोग, जनगणना 2027', live: true, img: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d4/Vacant_houses_in_the_Pauri_district.jpg/330px-Vacant_houses_in_the_Pauri_district.jpg' },
  { part: 10, slug: 'agriculture-land-use', unit: 'IV', title: 'कृषि, बागवानी और पशुपालन', hook: 'फ़सलें, फ़सल चक्र, बारहनाजा, सिंचाई, जोतें-चकबंदी, सेब-कीवी, मिलेट नीति, बद्री गाय, मंडियाँ', live: true, img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/64/Terraced_farming%2C_paddy_cultivation_in_Kumaon%2C_Uttarakhand_-_1.jpeg/330px-Terraced_farming%2C_paddy_cultivation_in_Kumaon%2C_Uttarakhand_-_1.jpeg' },
  { part: 11, slug: 'resources-industries', unit: 'IV', title: 'संसाधन, उद्योग और परिवहन', hook: 'वन, जल, खनिज, जलविद्युत, पर्यटन, औद्योगिक पट्टी', live: true, img: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/03/Tehri_Dam_India.jpg/330px-Tehri_Dam_India.jpg' },
  { part: 12, slug: 'disasters-environment', unit: 'V', title: 'आपदाएँ, पर्यावरण और जन-आंदोलन', hook: 'भूस्खलन, भूकंप, बादल फटना, केदारनाथ 2013, चमोली 2021, आपदा प्रबंधन, नौले-धारे, चिपको, मैती', live: true, img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/90/Rescue_and_relief_operations_by_Armed_forces%2C_at_Gauri_Kund%2C_in_Kedarnath_valley%2C_Uttarakhand.jpg/330px-Rescue_and_relief_operations_by_Armed_forces%2C_at_Gauri_Kund%2C_in_Kedarnath_valley%2C_Uttarakhand.jpg' },
  { part: 13, slug: 'exam-guide', unit: 'VII', title: 'भूगोल से क्या पूछा जाता है', hook: 'आयोग के असली प्रश्नों की गिनती: कौन-सा अध्याय पहले पढ़ें', live: true },
  { part: 14, slug: 'map-practice', unit: 'VII', title: 'मानचित्र अभ्यास: ज़िले और मुख्यालय', hook: 'नक्शे पर टैप करके 13 ज़िले और मुख्यालय पहचानें', live: true },
  { part: 15, slug: 'practice-questions', unit: 'VII', title: 'भूगोल टेस्ट: 50 असली प्रश्न', hook: '40 मिनट, ऋणात्मक अंक और हर उत्तर की व्याख्या', live: true, href: '/mock-test/uttarakhand-bhugol-1/' },
];

export const gHref = (c: Pick<GChapter, 'slug' | 'href'>) => c.href ?? `/geography/${c.slug}/`;
