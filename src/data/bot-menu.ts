// What the Telegram bot tells a student who picks an exam (welcome in the group, /start in the bot's private chat,
// channel join requests). Published as /bot.json on every deploy; the Cloudflare Worker reads it (cached 1 hour),
// so editing this file and pushing is all it takes to change the bot's replies. Keep each text short: it is a phone message.
export interface BotLink { t: string; u: string }
export interface BotTrack { key: string; button: string; title: string; intro: string; links: BotLink[]; source?: 'UKSSSC' | 'UKPSC' }

export const BOT_TRACKS: BotTrack[] = [
  {
    key: 'uksssc', button: '📝 UKSSSC', source: 'UKSSSC',
    title: 'UKSSSC की तैयारी (समूह "ग" भर्तियाँ)',
    intro: 'पटवारी, VPDO, स्नातक स्तरीय, पुलिस, कनिष्ठ सहायक जैसी भर्तियों के लिए उत्तराखंड GK, सामान्य हिंदी और करेंट अफेयर्स, सब मुफ़्त और हिंदी में।',
    links: [
      { t: 'स्नातक स्तरीय भर्ती 2026: पद, सिलेबस, तैयारी', u: '/exams/uksssc-snatak-star-2026/' },
      { t: 'पुलिस कांस्टेबल 2026: 1684 पद, फ़िज़िकल', u: '/exams/uttarakhand-police-constable/' },
      { t: 'पुलिस SI 2026: 200 पद', u: '/exams/uttarakhand-police-si/' },
      { t: 'मुफ़्त मॉक टेस्ट: स्नातक, कांस्टेबल, SI, GK', u: '/mock-test/' },
      { t: 'कनिष्ठ सहायक 2026: परीक्षा तिथि', u: '/exams/uksssc-kanishth-sahayak-2026/' },
      { t: 'सामान्य हिंदी: संधि, समास, शुद्धि', u: '/hindi/' },
      { t: 'उत्तराखंड GK: इतिहास, भूगोल, राजव्यवस्था', u: '/gk/' },
      { t: 'नई सूचनाएँ और एडमिट कार्ड', u: '/notices/' },
    ],
  },
  {
    key: 'ukpsc', button: '🏛️ UKPSC', source: 'UKPSC',
    title: 'UKPSC की तैयारी (PCS, RO/ARO व अन्य)',
    intro: 'लोअर PCS, अपर PCS, RO/ARO जैसी परीक्षाओं के उत्तराखंड खंड के लिए अध्याय, असली पिछले प्रश्न और आयोग की अंक योजना वाले मॉक टेस्ट।',
    links: [
      { t: 'लोअर PCS 2026: 6 मुफ़्त मॉक टेस्ट', u: '/exams/lower-pcs-2026/' },
      { t: 'लोअर PCS उत्तर कुंजी और स्कोर कैलकुलेटर', u: '/answer-key/lower-pcs-2026/' },
      { t: 'अपर PCS 2026 प्रारंभिक: उत्तराखंड खंड का हल', u: '/exams/upper-pcs-2026-prelims-analysis/' },
      { t: 'UKPSC के पिछले प्रश्नपत्र, हल सहित', u: '/pyq/' },
      { t: 'उत्तराखंड इतिहास, भूगोल, राजव्यवस्था', u: '/gk/' },
    ],
  },
  {
    key: 'ca', button: '📰 करेंट अफेयर्स', title: 'उत्तराखंड करेंट अफेयर्स',
    intro: 'हर रात अगले दिन के परीक्षा-उपयोगी बिंदु, स्थायी GK और अभ्यास प्रश्न। हर हफ़्ते राष्ट्रीय करेंट और हर महीने टेस्ट व PDF।',
    links: [
      { t: 'आज के करेंट अफेयर्स', u: '/current-affairs/' },
      { t: '1 मिनट की वेब स्टोरी', u: '/web-stories/' },
      { t: 'राष्ट्रीय और अंतरराष्ट्रीय (साप्ताहिक)', u: '/current-affairs/national/' },
      { t: 'मासिक टेस्ट और PDF', u: '/current-affairs/abhyas/' },
    ],
  },
  {
    key: 'dates', button: '📅 परीक्षा तिथियाँ', title: 'आवेदन और परीक्षा की तिथियाँ',
    intro: 'UKSSSC और UKPSC की हर आवेदन, सुधार और परीक्षा तिथि एक कैलेंडर में। एक बार Google Calendar में जोड़ें, हर तिथि से एक दिन पहले रिमाइंडर मिलेगा।',
    links: [
      { t: 'परीक्षा कैलेंडर (फ़ोन में जोड़ें)', u: '/exams/calendar/' },
      { t: 'सभी परीक्षाएँ', u: '/exams/' },
    ],
  },
];

export const BOT_WELCOME = 'पहाड़ परीक्षा में आपका स्वागत है 🏔️\nUKSSSC और UKPSC की तैयारी के लिए उत्तराखंड GK, करेंट अफेयर्स, असली पिछले प्रश्न और मुफ़्त मॉक टेस्ट, सब हिंदी में।\n\nआप किसकी तैयारी कर रहे हैं? नीचे चुनिए:';
