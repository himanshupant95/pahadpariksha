// RO/ARO 2026 syllabus joined to our chapters. Source: UKPSC advertisement A-1/E-3/DR(RO/ARO)/2026 (31 Dec 2026), appendix 3, read from the PDF pages 29-41.
// National GK is out of scope for the site (Himanshu, 1 Jan 2027): those topics carry no link and the page says so, never link a loosely related page instead.
export type L = [label: string, href: string];
export interface Topic { t: string; l?: L[] }
export interface Unit { n: number; name: string; icon: string; uk?: boolean; topics: Topic[]; test?: L }

const H = '/history/', G = '/geography/', P = '/polity/', K = '/gk/';
const SAN = K + 'uttarakhand-sanskriti-janjatiyan/', VES = K + 'uttarakhand-veshbhusha-vadya-sahitya/', ART = K + 'uttarakhand-arthvyavastha/';
const AG = G + 'agriculture-land-use/', POP = G + 'population-settlement/', RES = G + 'resources-industries/', DIS = G + 'disasters-environment/', LAND = P + 'land-revenue-system/';

export const PRE_UNITS: Unit[] = [
  { n: 1, name: 'सामान्य विज्ञान और कंप्यूटर', icon: 'वि', topics: [
    { t: 'रोज़ के जीवन से जुड़ा सामान्य विज्ञान' },
    { t: 'कंप्यूटर की आधारभूत जानकारी', l: [['कंप्यूटर की मूल बातें', '/computer/computer-fundamentals/'], ['ऑपरेटिंग सिस्टम', '/computer/operating-system/']] },
    { t: 'कंप्यूटर का रोज़ का उपयोग', l: [['इंटरनेट और वेब', '/computer/internet-web/'], ['MS Office', '/computer/office-automation/']] },
  ] },
  { n: 2, name: 'भारत का इतिहास और राष्ट्रीय आंदोलन', icon: 'भा', topics: [
    { t: 'प्राचीन, मध्यकालीन और आधुनिक भारत: राजनीतिक, सामाजिक, आर्थिक और सांस्कृतिक पक्ष' },
    { t: 'स्वतंत्रता आंदोलन, राष्ट्रवाद का विकास और स्वतंत्रता प्राप्ति' },
  ] },
  { n: 3, name: 'भारतीय राजव्यवस्था और अर्थव्यवस्था', icon: 'सं', topics: [
    { t: 'भारतीय राजव्यवस्था और संविधान', l: [['केंद्र-राज्य संबंध', P + 'centre-state-relations/'], ['संवैधानिक आयोग', P + 'constitutional-statutory-bodies/']] },
    { t: 'पंचायती राज और सामुदायिक विकास', l: [['73वाँ संशोधन और पंचायती राज', P + 'panchayati-raj/'], ['सामुदायिक विकास', P + 'panchayati-raj/#samudayik']] },
    { t: 'भारतीय अर्थव्यवस्था और नियोजन' },
  ] },
  { n: 4, name: 'भारत का भूगोल और जनांकिकी', icon: 'भू', topics: [
    { t: 'भारत का भौगोलिक, पारिस्थितिक और सामाजिक-आर्थिक पक्ष' },
    { t: 'भारत की जनांकिकी' },
  ] },
  { n: 5, name: 'सम-सामयिक घटनाएँ', icon: 'आज', test: ['मासिक टेस्ट दीजिए', '/current-affairs/abhyas/'], topics: [
    { t: 'उत्तराखंड की घटनाएँ', l: [['रोज़ का करेंट', '/current-affairs/'], ['उत्तराखंड 2026', '/current-affairs/uttarakhand-2026/'], ['वर्ष 2025-26', K + 'uttarakhand-varsh-2025-26/']] },
    { t: 'राष्ट्रीय और अंतर्राष्ट्रीय घटनाएँ', l: [['साप्ताहिक राष्ट्रीय करेंट', '/current-affairs/national/']] },
    { t: 'खेलकूद', l: [['उत्तराखंड के खेल और खिलाड़ी', VES + '#khel']] },
  ] },
  { n: 6, name: 'उत्तराखंड का इतिहास', icon: 'इ', uk: true, test: ['इतिहास का टेस्ट दीजिए', '/mock-test/uttarakhand-itihas-1/'], topics: [
    { t: 'प्राचीनकाल: आरंभ से 1200 ई. तक', l: [['प्रागैतिहासिक काल', H + 'prehistoric-uttarakhand/'], ['कुणिंद से ब्रह्मपुर', H + 'ancient-uttarakhand/'], ['कत्यूरी वंश', H + 'kartikeyapur-katyuri/']] },
    { t: 'मध्यकाल: 1200 से 1815 ई. तक', l: [['चंद वंश', H + 'chand-dynasty/'], ['परमार वंश', H + 'parmar-dynasty/']] },
    { t: 'गोरखा आक्रमण और शासन', l: [['गोरखा शासन', H + 'gorkha-rule/']] },
    { t: 'ब्रिटिश शासन', l: [['ब्रिटिश कुमाऊँ-गढ़वाल', H + 'british-rule/']] },
    { t: 'टिहरी रियासत और उसकी शासन व्यवस्था', l: [['टिहरी रियासत', H + 'british-rule/#tehri'], ['टिहरी का प्रशासन', H + 'british-rule/#tehri-prashasan']] },
    { t: 'स्वतंत्रता आंदोलन में उत्तराखंड और उसकी विभूतियाँ', l: [['स्वतंत्रता संग्राम', H + 'freedom-struggle/'], ['प्रमुख व्यक्तित्व', H + 'freedom-struggle/#vyaktitva'], ['विभूतियाँ', K + 'uttarakhand-vibhutiyan/']] },
    { t: 'ऐतिहासिक स्थल और स्मारक', l: [['स्मारकों की सूची', SAN + '#smarak'], ['13 ज़िलों के स्थल', K + 'districts/'], ['इतिहास की समयरेखा', K + 'uttarakhand-history-timeline/']] },
    { t: 'उत्तराखंड राज्य निर्माण आंदोलन', l: [['राज्य आंदोलन', H + 'statehood-movement/'], ['राज्य बनने की प्रक्रिया', P + 'state-formation-constitutional-process/']] },
    { t: 'सशस्त्र बलों और देश-दुनिया में योगदान', l: [['गढ़वाल राइफ़ल्स', H + 'british-rule/#sena'], ['INA और उत्तराखंड', H + 'freedom-struggle/#ina'], ['1947 के बाद: युद्ध और वीरता सम्मान', K + 'uttarakhand-vibhutiyan/#sena-yogdan']] },
    { t: 'समाज सुधार आंदोलन', l: [['समाज सुधार आंदोलन', H + 'freedom-struggle/#samaj-sudhar'], ['जागरण का दौर', H + 'freedom-struggle/#jagran'], ['दूसरे जन-आंदोलन', DIS + '#samajik']] },
    { t: 'SC, ST, बच्चों, अल्पसंख्यकों और महिलाओं की कल्याण योजनाएँ', l: [['वर्ग के हिसाब से योजनाएँ', K + 'uttarakhand-yojanayen/#samaj-kalyan'], ['सभी योजनाएँ', K + 'uttarakhand-yojanayen/'], ['आरक्षण के कानून', P + 'special-laws/#aarakshan']] },
  ] },
  { n: 7, name: 'उत्तराखंड की संस्कृति', icon: 'क', uk: true, test: ['संस्कृति के असली प्रश्न', '/pyq/series/sanskriti/'], topics: [
    { t: 'जातियाँ और जनजातियाँ', l: [['पाँच जनजातियाँ', SAN + '#janjati']] },
    { t: 'धर्म और लोक विश्वास', l: [['लोक-देवता', SAN + '#devta'], ['लोक-विश्वास', SAN + '#lok-vishwas'], ['जागर', SAN + '#jagar']] },
    { t: 'साहित्य और लोक साहित्य', l: [['साहित्य और साहित्यकार', VES + '#sahitya'], ['लोक-साहित्य की विधाएँ', K + 'uttarakhand-boliyan/#lok-sahitya'], ['लोकगाथाएँ', K + 'uttarakhand-boliyan/#lokgatha']] },
    { t: 'परंपराएँ और रीति-रिवाज', l: [['रीति-रिवाज', SAN + '#riti'], ['प्रमुख पर्व', SAN + '#parv']] },
    { t: 'वेशभूषा और आभूषण', l: [['वेशभूषा', VES + '#veshbhusha'], ['आभूषण', VES + '#aabhushan']] },
    { t: 'मेले और त्योहार', l: [['मेले', SAN + '#mele'], ['पर्व', SAN + '#parv']] },
    { t: 'खान-पान', l: [['खान-पान', VES + '#khanpan']] },
    { t: 'कला और शिल्प', l: [['लोक-कला और शिल्प', SAN + '#kala'], ['सभी 29 GI टैग', ART + '#gi']] },
    { t: 'नृत्य, गायन और वाद्य यंत्र', l: [['लोक नृत्य', SAN + '#nritya'], ['लोकगीत', VES + '#lokgeet'], ['वाद्य यंत्र', VES + '#vadya']] },
    { t: 'पर्यटन स्थल', l: [['पर्यटन', RES + '#paryatan'], ['13 ज़िले', K + 'districts/']] },
    { t: 'खेलकूद, प्रतियोगिताएँ और पुरस्कार', l: [['खेल', VES + '#khel'], ['राज्य के पुरस्कार', VES + '#puraskar']] },
    { t: 'प्रसिद्ध लेखक, कवि और उनका योगदान', l: [['साहित्यकार', VES + '#sahitya'], ['विभूतियाँ', K + 'uttarakhand-vibhutiyan/']] },
    { t: 'संस्कृति के विकास के लिए शासन के कदम', l: [['सरकार के क़दम', SAN + '#kadam'], ['संस्थान और दिवस', K + 'uttarakhand-pratham-sansthan-niti/#sansthan']] },
  ] },
  { n: 8, name: 'उत्तराखंड का भूगोल और जनांकिकी', icon: 'न', uk: true, test: ['भूगोल का टेस्ट दीजिए', '/mock-test/uttarakhand-bhugol-1/'], topics: [
    { t: 'भौगोलिक स्थिति', l: [['स्थिति, विस्तार और सीमाएँ', G + 'location-extent-boundaries/'], ['मानचित्र', K + 'uttarakhand-maps/']] },
    { t: 'उत्तराखंड हिमालय की विशेषताएँ', l: [['हिमालय का निर्माण', G + 'himalaya-formation-geology/'], ['भौतिक विभाजन', G + 'physiographic-divisions/']] },
    { t: 'नदियाँ और धाराएँ', l: [['नदियाँ और अपवाह तंत्र', G + 'rivers-drainage/'], ['हिमनद', G + 'glaciers/']] },
    { t: 'पर्वत', l: [['प्रमुख चोटियाँ', G + 'physiographic-divisions/#chotiyan'], ['दर्रे', G + 'physiographic-divisions/#darre']] },
    { t: 'जलवायु', l: [['जलवायु', G + 'climate/']] },
    { t: 'वन संसाधन और बागवानी', l: [['वनस्पति', G + 'soils-vegetation/'], ['वन रिपोर्ट', K + 'uttarakhand-van-report/'], ['बागवानी', AG + '#bagwani']] },
    { t: 'प्रमुख फसलें और फसल चक्र', l: [['प्रमुख फसलें', AG + '#fasal'], ['फसल चक्र', AG + '#chakra']] },
    { t: 'सिंचाई के साधन', l: [['सिंचाई', AG + '#sinchai']] },
    { t: 'कृषि जोतें', l: [['कृषि जोतें', AG + '#jot']] },
    { t: 'आपदाएँ और आपदा प्रबंधन', l: [['आपदाएँ', DIS], ['आपदा प्रबंधन', DIS + '#prabandhan']] },
    { t: 'जल संकट और जलागम प्रबंधन', l: [['जल संकट और जलागम', DIS + '#jal']] },
    { t: 'दूरस्थ क्षेत्रों की समस्याएँ', l: [['दूरस्थ क्षेत्र', DIS + '#doorasth'], ['पलायन के कारण', POP + '#palayan'], ['शासन के मुद्दे', P + 'contemporary-governance/']] },
    { t: 'पर्यावरण और पर्यावरण आंदोलन', l: [['पर्यावरण आंदोलन', DIS + '#andolan']] },
    { t: 'जैव विविधता और संरक्षण', l: [['जैव विविधता और संरक्षित क्षेत्र', G + 'biodiversity-protected-areas/']] },
    { t: 'जनसंख्या: घनत्व, लिंगानुपात, साक्षरता', l: [['जनगणना के आँकड़े', POP + '#aankde'], ['ज़िलों का घनत्व', POP + '#ghanatva'], ['लिंगानुपात और साक्षरता की क़तार', POP + '#ling-saksharta'], ['1951 से 2011', POP + '#safar'], ['सात बड़े नगर', POP + '#bade-nagar']] },
    { t: 'जनसंख्या पलायन', l: [['पलायन', POP + '#palayan']] },
  ] },
  { n: 9, name: 'आर्थिक, राजनीतिक और प्रशासनिक परिवेश', icon: 'रा', uk: true, test: ['राजव्यवस्था का टेस्ट दीजिए', '/mock-test/uttarakhand-rajvyavastha-1/'], topics: [
    { t: 'उत्तराखंड की सरकारें और उनकी नीतियाँ', l: [['राज्य: 2000 से 2026', H + 'uttarakhand-since-2000/'], ['मुख्यमंत्री और मंत्रिपरिषद', P + 'chief-minister-council-of-ministers/'], ['राज्य की नीतियाँ', K + 'uttarakhand-pratham-sansthan-niti/#niti'], ['ख़ास कानून', P + 'special-laws/']] },
    { t: 'राज्य की सेवाएँ', l: [['सिविल सेवाएँ', P + 'administrative-structure/#sevaen'], ['RO और ARO का काम', P + 'administrative-structure/#ro-aro'], ['क्षैतिज आरक्षण', P + 'administrative-structure/#kshaitij']] },
    { t: 'राजनीतिक और प्रशासनिक व्यवस्था', l: [['सचिवालय से गाँव तक', P + 'administrative-structure/'], ['विधानसभा', P + 'legislative-assembly/'], ['राज्यपाल', P + 'governor/'], ['उच्च न्यायालय', P + 'judiciary/'], ['चुनाव और दल', P + 'elections-parties/'], ['नगर निकाय', P + 'urban-local-bodies/']] },
    { t: 'पंचायती राज और सामुदायिक विकास', l: [['पंचायती राज', P + 'panchayati-raj/'], ['बैठक, कोरम, अविश्वास प्रस्ताव', P + 'panchayati-raj/#niyam'], ['सामुदायिक विकास', P + 'panchayati-raj/#samudayik']] },
    { t: 'सहकारिता', l: [['सहकारिता', ART + '#sahkarita'], ['सहकारिता नीति 2026', K + 'uttarakhand-yojanayen/']] },
    { t: 'गोरखा और ब्रिटिश काल की भूमि व्यवस्था', l: [['गोरखा काल', LAND + '#gorkha'], ['ब्रिटिश बंदोबस्त', LAND + '#bandobast']] },
    { t: 'थोकदारी, वन पंचायत, सिविल-सोयम वन, नज़ूल, नयाबाद', l: [['गाँव का प्रशासन', LAND + '#gaon'], ['वन पंचायत', LAND + '#van'], ['वन पंचायत की कहानी', K + 'uttarakhand-van-report/#panchayat'], ['नज़ूल, नयाबाद, बेनाप', LAND + '#shabd']] },
    { t: 'ज़मींदारी विनाश, भूमि सुधार और लगान वसूली', l: [['ज़मींदारी उन्मूलन', LAND + '#zamindari'], ['भू-कानून', LAND + '#bhu-kanoon']] },
    { t: 'राजस्व पुलिस व्यवस्था', l: [['राजस्व पुलिस', LAND + '#rajasv-police']] },
    { t: 'तिब्बत से व्यापार: तब और अब', l: [['भारत-तिब्बत व्यापार', ART + '#vyapar']] },
    { t: 'स्थानीय कृषि और पशुपालन', l: [['पशुपालन', AG + '#pashu'], ['कृषि', AG]] },
    { t: 'अलाभकर जोतें और चकबंदी', l: [['चकबंदी', LAND + '#chakbandi'], ['कृषि जोतें', AG + '#jot']] },
    { t: 'बेगार और डडवार प्रथा', l: [['कुली बेगार आंदोलन', H + 'freedom-struggle/#begar'], ['डडवार प्रथा', LAND + '#dadwar'], ['गोरखा काल की बेगार', H + 'gorkha-rule/#kar']] },
  ] },
  { n: 10, name: 'आर्थिक और प्राकृतिक संसाधन', icon: 'अ', uk: true, test: ['अर्थव्यवस्था के असली प्रश्न', '/pyq/series/arth/'], topics: [
    { t: 'मानव संसाधन, शिक्षा व्यवस्था और संस्थान', l: [['मानव संसाधन', ART + '#manav'], ['उत्तराखंड में शिक्षा', K + 'uttarakhand-shiksha/']] },
    { t: 'वन और जल संसाधन', l: [['वन', RES + '#van'], ['जल', RES + '#jal'], ['वन रिपोर्ट', K + 'uttarakhand-van-report/'], ['जमरानी और सौंग बाँध', K + 'uttarakhand-pariyojanayen/#pani']] },
    { t: 'जड़ी-बूटी', l: [['जड़ी-बूटी', RES + '#jadi']] },
    { t: 'कृषि और पशुधन', l: [['कृषि और पशुपालन', AG]] },
    { t: 'जलविद्युत', l: [['ऊर्जा', RES + '#urja'], ['परियोजनाएँ और बाँध', K + 'uttarakhand-pariyojanayen/']] },
    { t: 'खनिज', l: [['खनिज', RES + '#khanij']] },
    { t: 'पर्यटन', l: [['पर्यटन', RES + '#paryatan']] },
    { t: 'लघु और ग्रामीण उद्योग', l: [['उद्योग', RES + '#udyog'], ['निवेश', ART + '#udyog']] },
    { t: 'ग़रीबी और बेरोज़गारी दूर करने की योजनाएँ', l: [['सभी योजनाएँ', K + 'uttarakhand-yojanayen/']] },
    { t: 'राज्य GDP, विकास की प्राथमिकताएँ और नियोजन', l: [['नियोजन और सेतु आयोग', ART + '#niyojan'], ['अर्थव्यवस्था', ART], ['आर्थिक सर्वेक्षण 2025-26', K + 'uttarakhand-arthik-sarvekshan-2025-26/']] },
    { t: 'विपणन और कृषि मंडियाँ', l: [['कृषि मंडियाँ', AG + '#mandi']] },
    { t: 'राज्य के बजट की विशेषताएँ', l: [['बजट 2026-27', K + 'uttarakhand-budget-2026-27/']] },
  ] },
];
export const GAT: { t: string; d: string }[] = [
  { t: 'शाब्दिक और अशाब्दिक तर्क', d: 'सादृश्य, समानता, अंतर, विभेद' },
  { t: 'वर्गीकरण', d: 'शब्दों और चित्रों का वर्गीकरण' },
  { t: 'संख्या और गणना', d: 'अंकगणितीय तर्क, संख्या शृंखला, गणना' },
  { t: 'स्थान और स्मृति', d: 'स्थानिक कल्पना, दृश्य स्मृति, अवलोकन' },
  { t: 'निर्णय और विश्लेषण', d: 'समस्या समाधान, निर्णय लेना, विश्लेषण' },
  { t: 'संकेत और संबंध', d: 'विचार, संकेत और उनके आपसी संबंध' },
];

// State Election Commission RO 2026, prelims: advertisement A-2/E-3/DR/S.E.C(RO)/2026, PDF pages 19-20.
export const SEC_UNITS: Topic[] = [
  { t: 'सामान्य विज्ञान, प्रौद्योगिकी और कंप्यूटर की आधारभूत जानकारी, साइबर अपराध सहित', l: [['साइबर अपराध', '/computer/cyber-security/#thagi'], ['सूचना और अंतरिक्ष प्रौद्योगिकी', '/computer/cyber-security/#prodyogiki'], ['कंप्यूटर', '/computer/']] },
  { t: 'भारत का इतिहास और संस्कृति, राष्ट्रीय आंदोलन, स्वतंत्रता के बाद की राजनीति' },
  { t: 'भारतीय राजव्यवस्था और अर्थव्यवस्था: संविधान, पंचायती राज, नियोजन', l: [['पंचायती राज', P + 'panchayati-raj/']] },
  { t: 'भारत में जनसंख्या, पर्यावरण और नगरीकरण' },
  { t: 'भारत और उत्तराखंड का भूगोल, पड़ोसी राज्यों और देशों से संबंध', l: [['उत्तराखंड का भूगोल', G]] },
  { t: 'उत्तराखंड का इतिहास और संस्कृति', l: [['इतिहास', H], ['संस्कृति और जनजातियाँ', SAN], ['वेशभूषा, वाद्य, साहित्य', VES], ['विभूतियाँ', K + 'uttarakhand-vibhutiyan/']] },
  { t: 'उत्तराखंड राज्य नीति: सरकारें, पर्यटन, पर्यावरण, आपदा प्रबंधन, कृषि, चकबंदी, वन, बागवानी, सिंचाई', l: [['राज्य: 2000 से 2026', H + 'uttarakhand-since-2000/'], ['आपदा और पर्यावरण', DIS], ['कृषि और बागवानी', AG], ['चकबंदी', LAND + '#chakbandi'], ['पर्यटन', RES + '#paryatan'], ['जैव विविधता', G + 'biodiversity-protected-areas/']] },
  { t: 'राष्ट्रीय और अंतर्राष्ट्रीय घटनाक्रम, खेलकूद', l: [['राष्ट्रीय करेंट', '/current-affairs/national/']] },
  { t: 'सामान्य बुद्धि परीक्षण: बोधगम्यता, तार्किक और गणितीय क्षमता', l: [['SI 2025 का हल पेपर', '/mock-test/uttarakhand-si-2025-paper-2/']] },
];

// Mains and skill tests: reference only, no lessons. The site covers prelims only (Himanshu, 1 Jan 2027).
export const MAINS_GS = ['सामान्य विज्ञान और प्रौद्योगिकी', 'कंप्यूटर और उसके अनुप्रयोग', 'भारत और उत्तराखंड का इतिहास और संस्कृति', 'राष्ट्रीय आंदोलन और दूसरे देशों से संबंध', 'भारत और उत्तराखंड का भूगोल और जनसंख्या', 'आपदा प्रबंधन और पर्यावरण', 'भारतीय राजव्यवस्था और अर्थव्यवस्था', 'उत्तराखंड की राजव्यवस्था, पंचायती राज और सुशासन', 'उत्तराखंड की अर्थव्यवस्था', 'राष्ट्रीय और अंतर्राष्ट्रीय करेंट अफेयर्स'];
// Appendix-wise posts, PDF page 5: [category, RO Sachivalaya, RO Rajasva Parishad, ARO UKPSC, of which women (all posts)]
export const POSTS: [string, number, number, number, number][] = [['अनारक्षित', 21, 1, 6, 7], ['SC', 24, 0, 1, 7], ['ST', 2, 0, 0, 0], ['OBC', 10, 0, 1, 3], ['EWS', 6, 1, 1, 3]];
export const CITIES: [string, string][] = [['अल्मोड़ा', 'almora'], ['चम्पावत', 'champawat'], ['पिथौरागढ़', 'pithoragarh'], ['हल्द्वानी', 'nainital'], ['रुद्रपुर', 'udham-singh-nagar'], ['खटीमा', 'udham-singh-nagar'], ['बागेश्वर', 'bageshwar'], ['श्रीनगर', 'pauri-garhwal'], ['गोपेश्वर', 'chamoli'], ['नई टिहरी', 'tehri-garhwal'], ['रुद्रप्रयाग', 'rudraprayag'], ['उत्तरकाशी', 'uttarkashi'], ['देहरादून', 'dehradun'], ['ऋषिकेश', 'dehradun'], ['हरिद्वार', 'haridwar'], ['रुड़की', 'haridwar']];
