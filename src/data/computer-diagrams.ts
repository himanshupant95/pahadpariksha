// Original diagrams in public/diagrams/computer (made by scripts/diagrams/computer.py). Used by chapter pages and /computer/diagrams/.
export interface CDiagram { name: string; alt: string; caption: string; page: string; w: number; h: number }
export const CDIAGRAMS: CDiagram[] = [
  { name: 'block-diagram', alt: 'कंप्यूटर का ब्लॉक आरेख', caption: 'इनपुट से CPU (ALU, CU, रजिस्टर) तक, फिर आउटपुट। बीच में मेमोरी डेटा सँभालती है।', page: '/computer/computer-fundamentals/#block', w: 900, h: 650 },
  { name: 'memory-hierarchy', alt: 'मेमोरी का पिरामिड (मेमोरी हायरार्की)', caption: 'ऊपर की मेमोरी सबसे तेज़ और महँगी, नीचे की सबसे बड़ी और सस्ती।', page: '/computer/computer-fundamentals/#memory', w: 900, h: 590 },
  { name: 'computer-generations', alt: 'कंप्यूटर की पाँच पीढ़ियाँ', caption: 'वैक्यूम ट्यूब से AI तक: हर पीढ़ी की तकनीक, समय और उदाहरण।', page: '/computer/computer-fundamentals/#pidhi', w: 1100, h: 480 },
  { name: 'flowchart-symbols', alt: 'फ़्लोचार्ट के चिह्न और उदाहरण', caption: 'अंडाकार, समांतर चतुर्भुज, आयत, हीरा और तीर का अर्थ, साथ में "दो संख्याओं में बड़ी" का फ़्लोचार्ट।', page: '/computer/computer-fundamentals/#algo', w: 960, h: 560 },
  { name: 'os-layers', alt: 'ऑपरेटिंग सिस्टम की परतें', caption: 'आपका क्लिक एप्लिकेशन, शेल और कर्नेल से होकर हार्डवेयर तक पहुँचता है।', page: '/computer/operating-system/#os', w: 900, h: 630 },
  { name: 'excel-cell-reference', alt: 'एक्सेल में सेल का पता और सेल संदर्भ', caption: 'सेल B3 का अर्थ, और सापेक्ष (A1), निरपेक्ष ($A$1), मिश्रित ($A1) संदर्भ का अंतर।', page: '/computer/office-automation/#excel', w: 1000, h: 540 },
  { name: 'network-topologies', alt: 'नेटवर्क टोपोलॉजी: बस, स्टार, रिंग, मेश, ट्री', caption: 'पाँच मुख्य टोपोलॉजी एक नज़र में, मेश की केबल गिनने के सूत्र के साथ।', page: '/computer/computer-networks/#topology', w: 1090, h: 700 },
  { name: 'osi-tcpip-model', alt: 'OSI मॉडल और TCP/IP मॉडल की परतें', caption: 'OSI की 7 परतें, TCP/IP की 4 परतों से मिलान, हर परत के प्रोटोकॉल और डिवाइस।', page: '/computer/computer-networks/#osi', w: 940, h: 680 },
  { name: 'url-anatomy-dns', alt: 'URL के हिस्से और DNS कैसे काम करता है', caption: 'वेब पते के छह हिस्से, और नाम लिखने पर DNS चार कदमों में पेज कैसे खुलवाता है।', page: '/computer/internet-web/#url', w: 1000, h: 540 },
  { name: 'cloud-service-models', alt: 'क्लाउड कंप्यूटिंग के सेवा मॉडल: IaaS, PaaS, SaaS', caption: 'हर मॉडल में कौन-सी परत आप सँभालते हैं और कौन-सी क्लाउड कंपनी।', page: '/computer/generative-ai/#cloud', w: 960, h: 620 },
  { name: 'ai-ml-deep-learning', alt: 'AI, मशीन लर्निंग, डीप लर्निंग और जनरेटिव AI का संबंध', caption: 'चारों घेरे एक-दूसरे के अंदर: जनरेटिव AI, डीप लर्निंग का; डीप लर्निंग, ML का; और ML, AI का हिस्सा है।', page: '/computer/generative-ai/#ai', w: 900, h: 670 },
  { name: 'llm-next-word', alt: 'LLM (जैसे ChatGPT) अगला शब्द कैसे चुनता है', caption: 'प्रॉम्प्ट से उत्तर तक: मॉडल हर संभावित शब्द की संभावना निकालकर सबसे संभावित शब्द चुनता है। इसीलिए कभी-कभी आत्मविश्वास से ग़लत उत्तर (हैलुसिनेशन) भी देता है।', page: '/computer/generative-ai/#genai', w: 900, h: 650 },
  { name: 'indiaai-mission-pillars', alt: 'IndiaAI मिशन के 7 स्तंभ', caption: 'मार्च 2024 में स्वीकृत ₹10,371.92 करोड़ का IndiaAI मिशन और उसके सात स्तंभ।', page: '/computer/generative-ai/#bharat', w: 900, h: 580 },
];
export const cd = (name: string) => CDIAGRAMS.find((d) => d.name === name)!;
