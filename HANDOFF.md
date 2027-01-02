# pahadpariksha.in — Handoff (as of 17 Nov 2026, 10:30 AM IST)

Paste this file into a new chat to continue. Owner: Himanshu (GitHub `himanshupant95`).

> **Social posts, reels, Quora:** read `social/PLAYBOOK.md` first, then `social/README.md` for what is live and what is pending.


## Content calendar 2027 (added 25 Dec 2026)
- Run `python3 social/tools/whats_due.py` first in every session. Important day = post on all platforms, after Himanshu's yes. Details in `social/PLAYBOOK.md`. Sheet: https://claude.ai/artifact/7tbHsxjUMRK16CwkDJL6q8

## 1. What the project is
- **pahadpariksha.in**: Hindi-first prep site for Uttarakhand government exams (UKSSSC/UKPSC: Lower PCS, PCS, Patwari/Lekhpal, VDO, JA etc.).
- **Stack:** Astro static site (trailingSlash `'always'`), Pagefind search, `@astrojs/sitemap` (rebuilt on every deploy; excludes /404 and /search/), GitHub Pages.
- **Repo:** `himanshupant95/pahadpariksha`, branch `main`.
  - `deploy.yml` runs on push to main and on workflow_dispatch.
  - Bot commits made with GITHUB_TOKEN don't trigger other workflows, so the bots run `gh workflow run deploy.yml`.
- **Commit identity:** `git -c user.name="Himanshu Pant" -c user.email="himanshupant95@users.noreply.github.com" commit …`, then `git pull --rebase origin main && git push origin main`.
- **In Claude Code sessions:**
  - `gh` GraphQL is blocked, so use REST, e.g. `gh api -X POST repos/himanshupant95/pahadpariksha/actions/workflows/news.yml/dispatches -f ref=main -f 'inputs[mode]=preview'`.
  - The secrets API path is blocked. The user adds secrets himself.

## 2. Accounts and services (all on blog.hypehive@gmail.com)
| Service | What | Notes |
|---|---|---|
| Gemini API (AI Studio) | GitHub secret `GEMINI_API_KEY` | Free tier. OpenAI-compatible endpoint `generativelanguage.googleapis.com/v1beta/openai/chat/completions`. The model is picked at run time from `/v1beta/models` (currently gemini-3.8 / 3.7 / 3.6-flash). **Google Search grounding is NOT available free** (returns 429), so we don't use it. |
| Groq (backup AI) | GitHub secret `GROQ_API_KEY` | Free tier, tested OK. Models are picked at run time; prefers `openai/gpt-oss-120b`, then `qwen/qwen3.8-27b`. Used only if every Gemini model fails. Groq's Cloudflare check fails inside the Claude built-in browser, so make keys in normal Chrome. |
| Google Form "Pahad Pariksha - Contact" | Site contact form | Edit id `1c6-wAayr_3FIT3TCc6VaSFRD8sDA3VpTSb1RJG6FK5Q`; email notifications on. **User to-do:** delete the TEST response; rename the Drive file "Untitled form". |
| Google Sheet "Pahad Pariksha - Uttarakhand Current Affairs Fact Sheet" | id `1u36mKoQWDuiPKnarvEgYfV140co3qY_mmyvDvNf9y-M` | Two tabs, described below. |

The sheet's two tabs:
- **All facts:** A1 = `=IMPORTDATA("https://pahadpariksha.in/current-affairs/facts.csv?v=2")`.
- **Month view:** B1 = `'2026-11`; A3 = `=QUERY('All facts'!A:I,"select A,C,D,E,F,G,H,I where B starts with '"&B1&"'",1)`.

Rules agreed with the user:
- Claude never types API keys or passwords. The user pastes them.
- The user accepts terms and age checks himself.
- Don't route around geo-blocks or scrape Google News internals. Decoding Google News article URLs was blocked as unauthorised access.

## 3. Site structure (key files)
**District series "देवभूमि दर्पण · 13 ज़िले, 13 कहानियाँ"**
- `src/data/districts.ts` lists SERIES and DISTRICTS, parts 1–13.
  - **Live:** all 13 (series complete 19 Nov 2026; parts 11–13 Rudraprayag, Bageshwar, Champawat).
  - Parts 11–13 heroes: Kedarnath (Naresh Balakrishnan, CC BY-SA 4.0), Baijnath (SAMARTH052000, CC BY-SA 4.0), Baleshwar panorama (Pranavspn, CC BY-SA 3.0); Champawat series card uses Baleshwarmahadev.jpg (PD).
  - Set `live: true` when a district page ships.
- `src/layouts/District.astro` is the locked template:
  - series pill and prev/next navigation
  - grid timeline (`.yr` / `.ev`)
  - report-error button linking to `/contact/?topic=तथ्य में त्रुटि&page=…`
- District pages live in `src/pages/gk/districts/<slug>.astro`; quizzes in `src/data/quizzes/<slug>.json` (15 questions each); the series hub is `src/pages/gk/districts/index.astro`.
- `src/components/SeriesGrid.astro` shows Garhwal (7) and Kumaon (6), and becomes a swipe carousel on mobile.
- Each new district needs:
  - Wikimedia hero image (CC licence credited) and locator SVG
  - OSM iframe
  - about 19–20 sections
  - quiz JSON
  - entries in DailyQuestion `quizUrl`, homepage `districtPages` and `gk/uttarakhand-districts`

**Homepage (`src/pages/index.astro`)**
- Updates strip: open applications, notices, current affairs.
- Dark green series band, topics grid with DailyQuestion, latest content.

**Site-wide (`src/layouts/Base.astro`)**
- Mobile header: one swipeable nav row.
- Script turns tables with 3+ columns into stacked cards on phones (`numfirst` for a short first column).

**Contact**
- `src/components/ContactForm.astro` posts to Google Forms `formResponse` (no-cors). It has a honeypot and prefill from `?page=` / `?topic=`.
- `src/data/site.ts`: `contactEmail` is empty, because contact@pahadpariksha.in has no MX records.

## 4. Current-affairs pipeline (the main recent work)
**Workflow `.github/workflows/news.yml`** (permissions: contents write, actions write)

| Time (IST) | Cron | What it does |
|---|---|---|
| 12:11 PM | `41 6 * * *` | Collect headlines only, no AI |
| 12:05 AM | `35 18 * * *` | Daily edition, then deploy |
| 2:17 AM | `47 20 * * *` | Safety net, a no-op if the edition already ran |
| 4:53 AM | `23 23 * * *` | Second safety net, same |

- The safety nets were added because GitHub ran the 12:05 AM job about 7 hours late on 17 Nov.
- Manual `mode` input: `edition` | `collect` | `preview` (dry run on today's headlines, prints points, saves nothing) | `backfill` (adds sub-points to older points that lack them).

**`scripts/fetch-news.mjs`** (collector)
- 11 Google News RSS searches (hi + en, `when:2d`).
- Filters: PLACE regex, RULES scoring, NOISE regex (politics, elections, crime etc.).
- Dedupe: token overlap coefficient ≥ 0.5 within 4 days. Normalise Devanagari with `[^\p{L}\p{M}\p{N} ]`; without `\p{M}` the matras get stripped.
- KEEP_DAYS 45. Writes `src/data/news.json`.

**`scripts/digest-news.mjs`** (AI editor, about 2–3 AI calls a night)
- **Stage 1:** one call per complete IST day (yesterday) with that day's headlines plus the points already published within ±7 days.
  - The prompt applies the "UKPSC/UKSSSC GK test" with KEEP/DROP lists. Awards count only if given by a government or a nationally recognised body (no memorial, sammelan or private-trust awards).
  - Each point: Hindi, max 30 words, imp 3 or 2, a category from CATS, a tag, plus `q`/`qen` search queries. Max 10 points a day.
- **Stage 2 (enrich):**
  - For each point, fetch up to 8 related titles each from hi and en Google News RSS (`q` + `after:/before:` date range).
  - One call returns up to 3 `details` `{k,v}` per point, with k ∈ कारण, विवरण, श्रेणी, संस्था, पृष्ठभूमि.
  - कारण/विवरण come only from headlines. पृष्ठभूमि is the model's own static GK about the same named entity; this is the riskiest part, so review it.
- **Fallbacks:** `ask()` tries 3 Gemini models with retries on 429/5xx (20/40/60s), then Groq. If enrich fails, the point is kept without details.
- **Output:** `src/data/digest.json` holds `{reviewed[], points[], updated}`. Each point is `{id,date,fact,cat,imp,tag,model,refs[],details?,added}`.

**Display**
- `src/lib/digest.ts`: Point and Detail types, weekOf/monthOf helpers.
- `src/components/PointList.astro`: shows `details` as `›` sub-bullets; uses `> li` selectors so the nested list doesn't break the numbering.
- `src/components/Compilation.astro`: weekly and monthly pages, print-to-PDF.
- Pages: `src/pages/current-affairs/` (index, `week/[w]`, `month/[m]`, `facts.csv.ts`).
- CSV columns: Date, Month, Category, Importance, Fact, **Details**, Keyword, Source, Link.

**State on 17 Nov morning**
- 17 points in total.
- The 17 Nov edition added 1 point (exports ₹13,000 crore, first among hill states) via gemini-3.6-flash. Its पृष्ठभूमि line (NITI Aayog export index) is off-topic padding; review it.
- Backfill gave 15 of 16 older points sub-points. The good ones: Tenzing Norgay award (MoYAS, since 1994), Jauljibi (Kali–Gori confluence, 1914), Gauchar (1943), Swachh Survekshan (MoHUA, 2016).
- About 6 sub-points just restate the main fact.

## 5. Next steps (in order)
1. **Duplicate-detail filter:** in `enrich()`, drop any detail whose token overlap with the fact is ≥ about 0.6 (reuse a `similar()`-style overlap). Then strip the existing restating details from digest.json: census, police colours, Hema Negi, Kedarnath, wildlife, Lakhpati Didi, Advaita Kala "संस्था: प्रसार भारती". Also review or remove the export-index पृष्ठभूमि line.
2. **Check visually** that sub-points render on `/current-affairs/` and a week page, on desktop and mobile, and that the sheet shows Details. The Claude built-in browser was disconnected this morning; to restore it, fully quit and reopen the desktop app, open the browser pane, and message from there.
3. **Google-safety items** (proposed, user hasn't approved yet):
   - `noindex` weekly and monthly pages with fewer than about 8 points.
   - A "हम करेंट अफेयर्स कैसे बनाते हैं" methodology page (AI-assisted, sourced, error-report).
   - Optionally a daily review summary of new points.
   - Never one page per fact (that pattern counts as scaled content abuse).
4. **Next district:** Almora (part 4), fully researched in the same template, then Pauri and Tehri.
5. **Deferred:** private preview page or nightly email of new points; ImprovMX email forwarding; history page from the user's book .md (don't reproduce the UOU book text); previous papers; Telegram/WhatsApp channel; AdSense; self-hosting Wikimedia images; sitemap lastmod; UKPSC notice tracker (paused).

## 6. Facts flagged earlier that still need checking on district pages
- Haridwar population: 18,90,422 (Census 2011 final) vs 19,27,029 (provisional).
- Nainital area: 4,251 vs 3,860 sq km.
- Gandhi's "Mahatma" title origin is disputed.
- Tagore at Ramgarh: 1903 or 1914.
- Tehsil lists may be out of date.

## Daily current-affairs page (19 Nov 2026)
- `/current-affairs/` is THE daily page (no per-day pages, by owner's choice): newest edition on top, fully open; earlier days below as `#18-november-2026`-style sections; rolling window `CA_WINDOW_DAYS = 30` (src/lib/digest.ts), older days live in weekly/monthly compilations.
- Title/description name the latest date daily. Schema: CollectionPage (+ItemList of days), BreadcrumbList, FAQPage. Sitemap `lastmod`/`changefreq: daily` for this URL (astro.config.mjs).
- Share/hero image: `scripts/og-current-affairs.mjs` runs before `astro build`, writes `public/og/current-affairs-<date>.jpg` (gitignored). Rendered by sharp/librsvg with the committed fonts in `scripts/fonts/` (fonts.conf) — falls back to og-default.jpg if rendering fails.
- Monthly PDF button removed (owner will publish a hand-made month-end PDF); weekly PDF stays.

## History series complete (19 Nov 2026)
- Chapters 6–8 live: /history/gorkha-rule/, /history/british-rule/, /history/freedom-struggle/ (quizzes history-gorkha/-british/-freedom.json, wired in DailyQuestion). Series tagline now "पाषाण युग से टिहरी के विलय (1949) तक".
- Source book = UOU "उत्तराखण्ड का राजनीतिक इतिहास" (OCR .md, chapters 4–9 + appendices) used as reference only; text is original. Cross-checked with Allahabad HC Kumaun justice history, dehradun.nic.in, India Code (Dehra Dun Act 1871), tehri.nic.in, gov.uk (Darwan Singh Negi), indianculture.gov.in.
- Book errors flagged on pages: Sri Dev Suman death 1945 (correct 25 Jul 1944); Deghat 18 Aug (common 19 Aug); "recruitment clause in Sugauli" (not in treaty text).
- Possible next: a chapter 9 on post-1949 / Uttarakhand state movement (1994 Rampur Tiraha, Khatima, Mussoorie; state 9 Nov 2000) to match "राज्य निर्माण तक".

## History chapter 9 live (19 Nov 2026)
- /history/statehood-movement/ — "राज्य आंदोलन और राज्य निर्माण" (1938–2026): early demands, UKD, Kaushik samiti, 1994 kands, Act 2000, capital question, CM/governor/election tables, laws 2000–2026, disasters, silver jubilee; quiz history-statehood.json (wired in DailyQuestion). Series tagline now "पाषाण युग से राज्य निर्माण (2000) और आज तक".
- Flagged conflicts on page: Act assent 25 Aug 2000 (India Code) vs 28 Aug; Sriyantra Tapu 10 Nov 1995 (enwiki says 1994); Kaushik samiti "Jan 1993" impossible (UP under President's rule); SRC 1955 did not recommend a hill state (Panikkar's note = "Agra State").
- Current as of Nov 2026: CM Dhami; Governor Dr. Dhal Singh Bisen (oath 19 Oct 2026). Update when these change.
- Commons long filenames (>~160 chars) use ".../500px-thumbnail.jpg" thumbs — Figure.astro can't build those; use inline <figure>.

## Geography series — hub + chapters 1–5 live (19 Nov 2026)
- Hub `/geography/` (src/pages/geography/index.astro): chapters grouped by UNITS, interactive Atlas, glossary, FAQ, CollectionPage/ItemList + Breadcrumb schema. Data: `src/data/geography.ts` (18 chapters; set `live: true` + `img` when a chapter ships).
- Chapters: location-extent-boundaries, himalaya-formation-geology, physiographic-divisions, rivers-drainage, glaciers. Layout `src/layouts/GeographyChapter.astro`; components in `src/components/geo/` (GeoMap, Atlas, ChapterEnd, MapPractice, diagrams/*). Styles `src/styles/geo.css`. Quizzes geo-*.json (10 each, wired in DailyQuestion) — all are self-written UKPSC-level PRACTICE questions, never claimed as PYQs.
- Maps are our own (scripts/maps/README.md). Commons photos licence-checked via the Commons API: Panchachuli (e/e0), Kamet (c/c6), Ranikhet panorama (2/20 — NOT 4/4d), terrace farming (6/64, CC BY-SA 3.0), Mana (b/b3), Devprayag (e/ee), Gaumukh (6/63), Neelkanth/Satopanth (4/4f), Valley of Flowers (7/7f).
- Flagged on pages: glacier count 968 (Raina & Srivastava 2008) vs 1,290 (WIHG, Jun 2025); seismic code IS 1893:2016 in force (2025 Zone VI code withdrawn 3 Mar 2026); collision ~50 Ma (range 55–45); Nanda Devi "2nd highest in India" only excluding K2; pass heights vary by source (omitted); Panch Prayag elevations are SRTM confluence minima, not town heights; Chamoli 2021 = rock-ice avalanche, not GLOF.
- Time-sensitive lines to refresh: Tehri complex 2,400 MW (PSP full Apr 2026); Lipulekh trade resumed 1 Aug 2026; Lakhwar/Kishau/Pancheshwar/Jamrani statuses.
- Next: chapters 6–18 (climate onward). Owner prefers staggered publishing.

## Geography Part III live — chapters 6–8 (20 Nov 2026)
- /geography/climate/, /geography/soils-vegetation/, /geography/biodiversity-protected-areas/ (quizzes geo-climate, geo-soils-vegetation, geo-biodiversity; wired in DailyQuestion).
- New maps (scripts/maps/geo_ch678.py): g06-district-rainfall (IMD district normals 1961–2010), g06-altitude-zones, g07-vegetation-belts (SRTM bands — "potential", not actual cover), g08-protected-areas (OSM polygons; Nandhaur + 4 conservation reserves as approximate points because OSM lacks them).
- New diagrams: MonsoonWD, Orographic, AltitudeTemp, VegZonation, FaunaZones.
- Key data: IMD "Climate of Uttarakhand" (annual normal 1,326.1 mm; monsoon ~78%; records 47.4°C Roorkee 22.5.1978, −15.1°C Joshimath 15.1.1974; 495.3 mm Haridwar 18.9.1880). ISFR 2023 forest cover 24,304 km², tree cover 1,231; RFA 38,000 (ISFR 2021). Tigers 560 (AITE 2022), snow leopard 124 (SPAI Jan 2024), elephants 1,792 (SAIEE Oct 2025, not comparable to 2,026).
- Flagged: 71% RFA vs 45.4% forest cover; Dharali 2025 "cloudburst" unconfirmed by IMD; monsoon share 78% vs 79%; PA areas vary by source.
- Refresh when new: ISFR 2025, AITE 2026, Ramsar count, new conservation reserves.

## Schemes page live (20 Nov 2026)
- /gk/uttarakhand-yojanayen/ — 38 entries (33 state schemes + 5 laws) from src/data/schemes.ts (fields: year, when, cm, dept, sector, aim, who, benefit, status, note, src[]). Client-side filters (sector chips, CM era, status, search), CM-era timeline, one-liners, eponyms table, 15-Q quiz (uttarakhand-yojanayen.json, wired in DailyQuestion), FAQ + ItemList/FAQ schema.
- Status meaning: active = cited 2025–26/2026–27 source; merged; historic = current status not verified; law.
- Flagged conflicts: Gaura Devi Kanyadhan 2006-07 vs 2015; Ghasyari 2019 (IMPRI) vs launch 30 Oct 2021 (PIB); Apple Mission 2016 (IMPRI) vs first apple policy 2023; homestay hill cap ₹10 lakh vs ₹15 lakh reports; women horizontal reservation % not primary-verified.
- Add new schemes by appending to SCHEMES; refresh "updated" date in the page.

### Schemes page — central programmes (20 Nov 2026)
- `src/data/schemes.ts` now also exports `CENTRAL` (14 entries, `scope: 'central'`, `ut` = Uttarakhand-specific exam facts) + `sortedCentral()`. New sectors `infra`, `water`; new status `build` (निर्माणाधीन).
- Cards rendered by `src/components/SchemeCard.astro` (card CSS lives there, scoped). Page has राज्य/केंद्र scope toggle, separate #kendra section with quick table, central one-liners; timeline stays state-only.
- Quiz now 25 Qs. Flagged conflicts: R–K rail cost/deadline (₹24.6k→₹37k cr; 2026→2028→2029), Silkyara cost ₹853 vs ₹1,384 cr, Char Dham 825/889/900+ km, D–D expressway corridor 12/14 km, JJM denominators, Jamrani central share ₹1,557.18 vs ₹1,730 cr, VVP-II district split sums to 41.

## Polity series — hub live (20 Nov 2026)
- Hub `/polity/` (src/pages/polity/index.astro), built to the owner's "Pahad Pariksha — Uttarakhand Polity Learning Hub" brief. Data: `src/data/polity.ts` (17 planned chapters in 6 units — none live yet; set `live: true` + `img` when one ships), `src/data/polity-articles.ts` (160 provisions for the Article Explorer). Components: `src/components/polity/ArticleExplorer.astro` + `diagrams/*` (StateFormation, GovCM, BillFlow, LocalTiers, AdminHierarchy, ThreeLists). Styles `src/styles/polity.css`. Quiz `polity-hub.json` (15, practice questions — never PYQs).
- Module 1 (history) is NOT duplicated: hub links to the history series chapters (HISTORY_LINKS).
- Levels: must/pre/adv/bg are exclusive; "मुख्य हेतु" is an overlay tag (`MAINS` set in polity-articles.ts).
- Every changeable fact carries kind + source; `VERIFIED_ON` and `OFFICE` (Governor, CM, Speaker, LoP, CJ, SEC, 6th SFC) must be refreshed when an office-holder changes. Open research gaps are listed on the page (`GAPS`): Services Tribunal parent act, Deputy Speaker vacancy, UCC assent date (11 vs 12 Mar 2024), 2008 delimitation table, real PYQs.
- Next: chapter 1 "राज्य निर्माण की संवैधानिक प्रक्रिया" (/polity/state-formation-constitutional-process/), then Governor, CM & CoM, Assembly… staggered.
- **Language rule for all polity pages (owner, 20 Nov 2026):** simple everyday Hindi in full sentences, written like a teacher explaining — not telegraphic notes. Keep a constitutional term (प्रसादपर्यंत, निरर्हता, गणपूर्ति, परंतुक, भारित व्यय…) only where the exam uses it, and explain it in brackets the first time. Write "अनुच्छेद" in prose ("अनु." only in tight table cells/badges); avoid →, ≠, ·, stacked semicolons. Hub text, all 160 explorer cards, diagrams and the quiz were rewritten to this standard.
- **Chapter 1 live (20 Nov 2026):** /polity/state-formation-constitutional-process/ — layout `src/layouts/PolityChapter.astro` (clone of GeographyChapter, polity series nav), reuses geo `ChapterEnd`. Interactive bits are inline in the page: "अनुच्छेद 2 या 3?" game, bill-journey stepper (9 steps), before/after seats tabs, Act's 10 parts accordion. Quiz `polity-state-formation.json` (12, practice). Hero = new Parliament photo (PIB, GODL-India, c/ca/…). Verified from primary records: Act 29/2000 arrangement (94 sections, 10 parts, 10 schedules), S.O. 950(E) 20-10-2000, LS 1-8-2000 / RS 10-8-2000 (RS amendments = schedule renumbering), 2000 LS seats incl. Hardwar (SC), RS seat lots (2002/2004/2006), Pradeep Chaudhary v UoI [2009] 8 SCR 112 (some copies date it 5-5-2008 — flagged on page), Name Act 52/2006 (LS intro 4-12-2006, assent 21-12-2006, GSR 779(E), in force 1-1-2007). Removed the unverified "LS agreed 11 Aug" from the hub diagram. Next: chapter 2 "राजाओं के शासन से लोकतंत्र तक" (also भाग 1), then Governor.
- **Chapter 2 live (20 Nov 2026):** /polity/political-evolution/ — "राजाओं के शासन से लोकतंत्र तक". Historical facts reused from the history series (source-checked there); new: revenue-police timeline (Oct 2022 cabinet, Jan 2023 ~1,800 villages, May 2024 HC one-year direction, Jul 2025 India Today: still ~half the area) — refresh when an official completion figure appears. Widgets: era "समय-यात्रा" tabs (6 eras × 6 questions), "किस काल का शब्द?" game, "पुरानी समस्या → संविधान" (Art. 23, 265, 50, 14/21, 326/164, 40/243). Quiz `polity-political-evolution.json` (12). Hero = Narendranagar palace (CC BY-SA 4.0). भाग 1 complete; next: chapter 3 Governor.

## PYQ coverage pass (21 Nov 2026)
- Owner uploaded a 356-page merged PDF (as .md) of 11 recent UKPSC papers (2025–26 + one older VPS paper; Hindi text is legacy-font garbled, English text usable). ~285 Uttarakhand questions were extracted and probed against the site: ~70% were already covered (history/geography/polity/districts/schemes/maps).
- New: `src/data/exam-facts.ts` (groups of source-checked facts) + `src/components/ExamFacts.astro` (`<ExamFacts group="…" />`, rendered before the quiz). Inserted on /history/chand-dynasty/, /history/freedom-struggle/, /geography/biodiversity-protected-areas/, /polity/; new page /gk/uttarakhand-pariksha-tathya/ (economy, people, trap questions), linked from /gk/.
- Left out because not verifiable from a reliable source in that pass: Puriya Naithani's court, Hukka Club year, Hewett Sanskrit Pathshala founder, Khumri/Pachavan/Maitri/Kuri (tribal terms), Dadwar, ISFR district-wise forest %, 2011 towns >1 lakh count, longest river, first Deputy Speaker of 1st Assembly, Vishal Kirti/Purusharth years, Kumaon Bhabar trust, several 2025 current-affairs items (youth festival theme, Surya Dev Bhoomi Challenge, CII summit venue). Add them to exam-facts.ts once sourced.
- Natural homes for future chapters: tribes & folk culture page (Khumri, Pachavan, Saraun, Bhumia, Gangnath, Aipan), geography ch. 9–11 (census ranks, land classes Talaun/Upraon, minerals, HMT Ranibagh, dams–rivers table).

## Comparison page (21 Nov 2026)
- New: /gk/uttarakhand-tulnatmak-talikayen/ (Census 2011 district table, ISFR 2023 district forest table, rank summary, match-lists, quiz `tulnatmak-talikayen`).
- Largest-district consistency: site now follows Census 2011 (Chamoli 8,030 > Uttarkashi 8,016; 13 districts sum to 53,483). Removed the unsourced "7,692 / pre-Rudraprayag" claim from chamoli/uttarkashi pages; districts.ts hook and districts-rivers quiz Q now use "lowest density" for Uttarkashi. Exam advice: both options present → Chamoli; only Uttarkashi → Uttarkashi.
- ISFR 2023 Pauri total printed as 3,560.55 is an FSI typo; class sum 3,360.55 used (state total then matches 24,303.83).

## Year in Review 2025–26 (21 Nov 2026)
- New: /gk/uttarakhand-varsh-2025-26/ — economy (Eco Survey 2025-26, NCAER), Budget 2026-27 (₹1,11,703.21 cr; suppl. 27 Oct 2026 → ₹1,19,547.39 cr), indices (SDG 2023-24, FHI 2026, full literacy 6th state), UCC + amendment 2026, Minority Education Act 2025, timeline Jan 2025–Nov 2026, Governor Dhal Singh Bisen (19 Oct 2026), Kumbh 2027 dates, Char Dham. Quiz `varsh-2025-26` (15 Qs). Linked from /gk/ and /current-affairs/.
- Refresh this page when: next Economic Survey / Budget (Feb–Mar 2027), Kumbh starts, assembly elections 2027, new SDG index.

## PYQ bank (21 Nov 2026)
- New: /pyq/ index + /pyq/[slug]/ (data: src/data/pyq/*.json, loader src/data/pyq.ts). 8 UKPSC papers from the user's uploaded merged PDF, Uttarakhand questions only (279). Every answer cross-checked programmatically against the official key (series A) — 0 mismatches.
- Code → exam: SDJ Upper PCS pre 2025 P-I (key 1385921111); XYA AG office RO/ARO 2024 (956306142); RGS SEC RO 2024 pre (736704039); GSI ACF/FRO 2025 (39397394); SDP DSO main 2025 P-I (8275244); HCA HC ARO 2025 (345848352, PROVISIONAL — swap to amended key when UKPSC publishes it); KOT SEC RO main 2024 (285809332); APK APS main 2024 (1072485139). All at psc.uk.gov.in/public/uploads/answerkey/<id>.pdf.
- Not included: GSP (PCS 2025 GAT, no UK content), VPS/LPS (PCS 2012, no key online).
- Question text is our Hindi rendering; explanations note where the commission's answer differs from common books (e.g. largest district, longest river = Kali per APK key).

## Interlinking (21 Nov 2026)
- `src/data/related.ts` + `src/components/RelatedLinks.astro` → "आगे पढ़ें" block injected in Base.astro for mapped paths. When adding a new page, add its label to `L` and a mapping in `M`.
- `src/data/quiz-index.ts` holds QUIZ_URL (used by DailyQuestion) and QUIZ_GROUPS (used by /quiz/ hub). New quiz → add to both.

## LSS-2026 syllabus gap chapters (21 Nov 2026)
- Home page section "पाठ्यक्रम के 7 नए अध्याय" (`syllabus` array in src/pages/index.astro). Add `links` to a card when its chapter ships.
- Live: 1 land-revenue-system (new polity part 14; later parts renumbered), 2 = legislative-assembly + judiciary + special-laws.
- Soon: 3 economy, 4 agriculture/horticulture, 5 disasters & environmental movements, 6 population & migration, 7 culture part 2.
- HC CJ in OFFICE now acting CJ Manoj Kumar Tiwari (from 9 Oct 2026). Update when a regular CJ is appointed.

## Cleanup (21 Nov 2026)
- Redirects in astro.config `redirects`: /gk/uttarakhand-rivers/ → /geography/rivers-drainage/, /gk/uttarakhand-districts/ and /quiz/uttarakhand-districts-rivers/ → /gk/districts/. The district table, borders, formation years and the mixed quiz now live on /gk/districts/ (#ek-nazar, #quiz).
- All meta descriptions ≤160 chars (pyq and current-affairs are templated; keep new ones short).
- About, Contact, Disclaimer, Exams rewritten. Exams has the LSS-2026 pattern from the official ad, with a date check that flips "आवेदन चालू" after 26 Nov 2026.

## Economy chapter (21 Nov 2026)
- /gk/uttarakhand-arthvyavastha/ (Article layout): ES 2025-26 + PRS budget 2026-27 numbers, industry, energy, tourism 2025, agri, minerals, institutes, Indo-Tibet trade, GI table (GI_LIST, 29 items).
- GI count is now 29 (Bedu + Badri cow ghee certificates 5 Nov 2025, GI Registry apps 1188/1390). Culture page and its quiz updated to match. Update GI_LIST when new GIs are registered.
- Home syllabus card 3 is live. Refresh numbers after the 2027-28 budget / ES 2026-27.

## Images and audit (21 Nov 2026)
- Wikimedia images are self-hosted at build time: scripts/localize-images.mjs (CI only; cache .cache/wm via actions/cache in deploy.yml). Rewrites dist HTML to https://pahadpariksha.in/img/wm/... Base.astro has a client fallback (retry smaller size, then hide broken img). Keep using Commons URLs in source; never hotlink-only.
- Titles trimmed to ~60 chars (+ " | पहाड़ परीक्षा"). Keep new titles short.
- Geography chapter 11 card points to the economy page until that chapter exists (GChapter.see). Remaining syllabus topics map to geography chapters 9, 10, 12–15.
- Style gap: district (≈60 semicolons/dashes per 1000 words), history (≈35–50) and geography (≈30–40) pages are in older note style; polity/new pages ≈3–7. Rewrite in batches, districts first.

## Telegram channel (21 Nov 2026)
- Public channel **t.me/pahadpariksha** ("Pahad Pariksha | UKPSC UKSSSC"), created from the owner's account. Auto-delete turned OFF (account default was 1 day). Welcome post with 5 facts published.
- Site: `.tg-join` strip at the end of every indexable page (Base.astro), footer link, `sameAs` in Organization schema (Base + about).
- **Autoposting** (`scripts/channel.mjs`, `.github/workflows/channel.yml`): the existing review bot @pahadpariksha_review_bot is a channel admin (Post + Edit only), same TELEGRAM_BOT_TOKEN secret. 8:07 AM IST latest edition (top 8 points + one Q with spoiler answer), Sunday weekly compilation, 1st–2nd monthly compilation (only if the page is live), 6:13 PM IST one quiz-poll from the chapter quiz bank (rotates through every question once before repeating). Safety-net crons at 9:43 AM / 7:49 PM; `src/data/channel-state.json` prevents repeats. New official notices are posted from notices.yml (`channel.mjs notices`). Override channel with repo variable TELEGRAM_CHANNEL. `DRY=1 node scripts/channel.mjs <mode>` previews.

## Weekly quiz contest (Telegram)
- Discussion group "Pahad Pariksha | Quiz Contest & Chat" (id -1003760260207, linked to the channel; auto-delete off; bot admin with Pin only).
- `scripts/contest.mjs` + `.github/workflows/contest.yml`: Sunday 10:07 AM IST posts the next unplayed set from `src/data/contests/<subject>-<n>.json` (20 own practice questions, options shuffled) as NON-anonymous quiz polls; 9:07 PM IST closes them, ranks (score, then earliest finish), posts top 10 in group + channel, appends `src/data/contest-results.json`.
- Answers come from the Cloudflare Worker: `poll_answer` updates stored in KV binding `CONTEST` (60 days); GitHub reads them via `/contest?key=sha256(BOT_TOKEN+':contest')`. Worker URL lives in `src/data/contests/config.json`.
- Test: Actions → Weekly quiz contest → mode `selftest`, test ✓ → 3 polls in the owner chat, 4 min, result.
- Add a new set every week (subject rotation: इतिहास, भूगोल, राजव्यवस्था, ज़िले, संस्कृति, अर्थव्यवस्था, करेंट).

## Catch-up review (26 Nov 2026)
- Current affairs 22–25 Nov manually reviewed: 8 weak/duplicate/political points dropped (UCC speeches, Banbasa figure clash, duplicate Baini-Bhuli, tablets, minor sports), 12 corrected (Chharchum bridge moved to 23 Nov; stromatolite site = Gangolihat, GSI 9 Oct 2026, removed the unsourced "3.5–3.7 bn yr" age; WII founded 1982 not 1999), 4 added (Board exams 2027, Gopal Ratna – Sudhesh Chauhan, Gangotri all-weather road, UKSSSC 200 SI posts). 26 Nov is left to the nightly edition.
- recruitments.json: hand-added UKSSSC Advt 84 (constable 1694, 25 Nov–25 Dec) and the 200-post SI advt (1–31 Dec) because ukssscrecruitment.in has not listed them yet; fetch-notices drops these once the portal lists the same advt/dates.
- UKPSC notices last imported 11 Dec 2026 (manual, built-in browser). Exam calendar 2026-27 (letter 128, 23 Nov) is in src/data/exams.ts UKPSC_CAL — update it when UKPSC revises the calendar.
- Contest bug fixed: `git add` of a missing results file saved no state, and late Sunday-night runs (2:42/4:02 AM Mon) were read as "start" → itihas-1 was posted twice on 23 Nov and never closed. Mode is now decided by IST day+hour; state saves per file. itihas-1 is still unplayed, so it runs again on 29 Nov.
- Telegram scripts retry connect-phase network errors (23 Nov timeouts).

## Polity chapter 3 live: Governor (1 Dec 2026)
- /polity/governor/ (src/pages/polity/governor.astro), quiz `polity-governor.json` (12 Qs), wired in quiz-index.ts (QUIZ_URL + QUIZ_GROUPS) and related.ts (label, own links, backlinks from /polity/, assembly, political-evolution). polity.ts part 3 `live: true`, VERIFIED_ON 2026-12-01. Same pattern as the 21 Nov batch (no hero `img`).
- Reuses `GovCM` diagram from the hub and `OFFICE` for the current Governor. Governor list and dates (9 so far; Gurmit Singh 15 Sep 2021 to 18 Oct 2026; Dr. Dhal Singh Bisen from 19 Oct 2026) from governoruk.gov.in/former-governors/; ex-officio roles and 11 state universities also from Lok Bhavan pages.
- Lower PCS tracker: unit 9 now 7/16. Remaining LSS topics: polity 4, 6, 8–13, 16; geography ch 11 (resources-industries); culture part 2.

## Polity chapter 4 live: CM, Council of Ministers, AG (1 Dec 2026)
- /polity/chief-minister-council-of-ministers/, quiz `polity-cm-council.json` (12 Qs); wired in polity.ts (live), quiz-index.ts, related.ts (also backlinks from governor, assembly, statehood-movement).
- CM list reused from /history/statehood-movement/ (source cm.uk.gov.in). 20 Mar 2026 cabinet expansion (5 ministers, full 12) from news reports (ThePrint). Current Advocate General not named: no official source found; add to OFFICE when confirmed.
- Also 1 Dec: `.cards4` number-card styles added to polity.css (were missing; affected assembly and judiciary too).
- Lower PCS tracker: unit 9 now 8/16. Next: polity 6 (legislative-process-budget).

## Polity chapter 6 live: law-making, budget, House procedure (1 Dec 2026)
- /polity/legislative-process-budget/, quiz `polity-legislative-process.json` (12 Qs); wired in polity.ts (live), quiz-index.ts, related.ts (backlinks from hub, assembly, varsh-2025-26).
- Goes deeper than the assembly chapter (links back instead of repeating): bill types and stages, Art 199 vs 207, budget stages and terms (202–206, 266–267), cut motions, guillotine, question types, motions, committees (PAC + CAG Art 151(2)), anti-defection detail.
- Budget 2026-27 figures reused from /gk/uttarakhand-varsh-2025-26/ (already sourced to budget documents). 2016 appropriation-bill voice-vote detail written from general knowledge; verify if questioned.
- Lower PCS tracker: unit 9 now 9/16. Next: polity 8 (panchayati-raj).

## Polity chapter 8 live: Panchayati Raj (1 Dec 2026)
- /polity/panchayati-raj/, quiz `polity-panchayati-raj.json` (12 Qs); wired in polity.ts (live), quiz-index.ts, related.ts (label, own links, backlinks from hub and land-revenue).
- Official sources checked 1 Dec: sec.uk.gov.in (13 ZP, 95 blocks, SEC formed 30 Jul 2001, Act 2016 ss.14/59/96, 2026 by-elections + DPC notice), secresult.uk.gov.in 2025 results (358 ZP / 2,974 KP / 7,499 pradhan posts, 12 districts), uk.gov.in (95 blocks district-wise; GPs 7,950).
- GP count conflict: uk.gov.in 7,950 vs SEC intro 7,485 vs 7,499 pradhan posts in 2025 (12 districts). Page says ~7,500 and explains the gap.
- Education thresholds for women/reserved categories differ across reports: page says only 'Class 10 for general, relaxation for others'. Twins clarification (2025 bill) from news (The Week).
- Lower PCS tracker: unit 9 now 10/16. Next: polity 9 (urban-local-bodies).

## Polity chapter 9 live: urban local bodies (1 Dec 2026)
- /polity/urban-local-bodies/, quiz `polity-urban-local-bodies.json` (12 Qs); wired in polity.ts (live), quiz-index.ts, related.ts (label, own links, backlinks from hub and panchayati-raj).
- Official sources checked 1 Dec: udd.uk.gov.in/list-of-ulb/ (108 bodies incl. Seroli Kalan; 11 nagar nigams), UDD introduction (urban pop 30.2% / 30.5 lakh Census 2011; 107 ULBs = 11/45/51; inherited UP Acts), sec.uk.gov.in intro (1916 Act s.13-B, 1959 Act s.45), SEC ULB results (Kichha + Siraulikalan 2026), UDD event page (Kirti Nagar in Mann Ki Baat).
- Split conflict: UDD online list counts 45 NPP + 52 NP; UDD intro 45/51 + Seroli Kalan = 46/51 (used on page, gap explained). SEC homepage still shows old 8 nagar nigams / 43 / 41.
- Lower PCS tracker: unit 9 now 11/16. Remaining polity: 10, 11, 12, 13, 16.

## Polity chapter 10 live: elections and parties (1 Dec 2026)
- /polity/elections-parties/, quiz `polity-elections-parties.json` (12 Qs); wired in polity.ts (live), quiz-index.ts, related.ts (backlinks from hub and legislative-process-budget).
- Official sources checked 1 Dec: ceo.uk.gov.in (CEO Dr. B.V.R.C. Purushottam; SIR 2026 draft 14 Jul, final 3 Oct 2026, matched to 2003 roll; SSR 2027 draft; by-election list 2014–2024; Rajya Sabha 2026 notification 22 Sep 2026; 2027 assembly election prep).
- NOT on page: exact elector totals from SIR final roll (press note PDF 2026-63 could not be text-extracted here). Add from that PDF if wanted.
- 2002–2022 results reused from /history/statehood-movement/. Lok Sabha 5/5 BJP in 2014/2019/2024 and NOTA 2013 (PUCL) from general knowledge.
- Lower PCS tracker: unit 9 now 12/16. Remaining polity: 11, 12, 13, 16.

## Source-priority rule (owner, 1 Dec 2026) — applies to ALL content
Pick and cite sources strictly in this order:
1. **Government / official** (dept sites, GOs, gazette, Census, India Code, commissions, ministries, Lok Bhavan press notes).
2. **Standard books, well-known historians/scholars**, universities, heritage bodies (UOU books, INTACH, etc.).
3. **Agencies/papers nearest to govt sources** (PTI, ANI, The Tribune, ThePrint, Amar Ujala…).
4. **Anything else** (Wikipedia, coaching sites, blogs) — only when 1–3 have nothing; say so on the page.
If tiers disagree, the higher tier wins and the conflict is noted on the page. New pages group the source list by these four tiers (see the `SRC`/`TIER_NAME` pattern in /gk/uttarakhand-veshbhusha-vadya-sahitya/). Methodology page states this publicly.

## Culture part 2 live (1 Dec 2026)
- /gk/uttarakhand-veshbhusha-vadya-sahitya/ — dress, ornaments, instruments + Dhol Sagar, folk songs, food, literature (Sahitya Akademi table), folk artists, sports (state game football GO 646/2011, 38th National Games), state awards (Uttarakhand Gaurav 2025/2026, Teelu Rauteli). Quiz `sanskriti-bhag-2.json` (15). Wired: exams.ts card (Lower PCS unit 7 now 3/3), quiz-index, related.ts (both ways with part 1), /gk/ hub card, homepage latest.
- To verify when reachable: Sahitya Akademi site (award table is tier 4 now), Gaurav Samman 2026 list from an official press note (tier 4 now), Dhol "state instrument" final GO (only committee report found), Gaurda birth year 1862/1872, Gumani 1790/91, Mohan Upreti 1925/1928, singori leaf (malu vs oak).
- 1 Dec (later): culture part 2 deepened from the PYQ bank — new sections: court literature + Garhwal kalam (Mola Ram, Mukandi Lal 1968), books & authors (Williams 1874, Gansser 1964, Pushpesh Pant), newspapers (Samay Vinod 1868 Hindi-Urdu per revised key), Lekhak Gaon (Thano, 25 Oct 2024), state sports awards, NG opening/closing venues, "UKPSC ने क्या पूछा" table (13 real Qs). 8 Commons images (licences checked via Commons API from the built-in browser; container can't reach Commons). Quiz now 25. Sources 42, all cited.
- **Reading-text rule (owner, 1 Dec 2026):** chapter pages carry no inline [n] citation markers, no quote marks around ordinary words, no semicolons, no " / " and no notes about how the site is built or what was/wasn't verified. Sources stay only in the tiered list at the bottom. Exam traps and genuine date disagreements stay, written as plain sentences.
- `src/components/MatchSeries.astro` (1 Dec 2026): replaces "मिलान-तालिका" tables with a one-card-at-a-time MCQ revision series (progress bar, score, note after each answer, retry-wrong-only, full table in a <details>). Items: {topic, clue, answer, options[4], note}. First used on culture part 2; reuse it for other chapters' match tables.

## Geography chapter 11 live (1 Dec 2026)
- /geography/resources-industries/ — forests (ISFR 2023 45.44%), water (SARRA, JJM, Jamrani, Lakhwar), herbs (HRDI Gopeshwar), livestock/wool/tea (Tea Board 12 Feb 2004), minerals (Chandak magnesite, PYQ trap silica sand–Pauri), hydropower table + pump storage explainer, SIIDCUL 7 estates + policy timeline (2002/2003/2008/GIS 2023), tourism, transport (Chardham 825 km, Silkyara 4.531 km, R–K rail 125.20 km per key, airports/airstrips, UCADA heliports, Parvatmala ropeways, Dobra-Chanti). 15-row "UKPSC ने क्या पूछा" table, 19-card MatchSeries, quiz geo-resources.json (12). 9 Commons images.
- GeographyChapter.astro now accepts `tier` on sources and groups them by tier when present (older chapters unaffected).
- Quiz hub now also lists geo-population, geo-agriculture, geo-disasters (were missing). related.ts has labels for geography ch 9–12.
- Lower PCS tracker: 49/53. Remaining: polity 11, 12, 13, 16.

## Monthly Uttarakhand CA: PDF + practice test (2026-12-01)
- PDF: `python3 scripts/monthly-ca-pdf.py YYYY-MM` → public/pdf/uttarakhand-ca-YYYY-MM.pdf (cover, contents + QR, big stories, category cards, tables, 25 MCQ with key). Reads digest.json points of that month + src/data/ca-practice/YYYY-MM.json. SKIP dict in the script drops duplicate/promotional/conflicting points. Text passes through e() which strips semicolons, quotes and spaced slashes.
- Practice: one JSON per month in src/data/ca-practice/ ({month,label,range,questions[{cat,date,q,st?,m?,options,answer,explain}]}), rendered by src/components/CaPractice.astro at /current-affairs/abhyas/<month>/ (index at /current-affairs/abhyas/). Practice mode + test mode (0.8 min per Q, +1/−¼). Keep roughly a quarter statement/match questions.
- Linked from month compilation page banner, CA index notes, homepage latest list.
- Nov 2026: 74 Qs (16 statement, 3 match), PDF 31 pages, range 13–30 Nov.
- 2026-12-01 update: Nov 2026 now covers 1–30 Nov. 14 researched points for 1–12 Nov were added to digest.json (model "editor"): foundation-day events, the Gangotri, Kedarnath and Yamunotri closings, the Devbhoomi Parivar portal, RE-SAF, and more. The practice set has 90 Qs (21 statement, 5 match). The PDF is 35 pages and its big-stories page spreads 12 imp-3 points across the month.

## UKSSSC graduate-level 2026 page (2026-12-01)
- /exams/uksssc-snatak-star-2026/ built from UKSSSC Advt 87/2026 (1 Dec 2026, 34-page scanned PDF, read in the browser PDF viewer). Data is in GRAD_POSTS in src/data/exams.ts: 13 post names, 293 posts. Apply 11 Dec 2026 – 10 Jan 2027, corrections 13–15 Jan, exam 23 May 2027 (tentative). The Uttarakhand GK section reuses LSS_UNITS.
- The advt says the syllabus (परिशिष्ट-1) is already on sssc.uk.gov.in. The 20/40/40 split shown on the page is from past graduate-level exams. Replace it with the official appendix once someone uploads it.
- Linked from /exams/ (first card) and the homepage latest list. A monthly CA test card was added to LSS unit 5.

## CA review 3 Dec 2026 (morning)
- GitHub's 12:05 AM edition for 2 Dec had not run by 8 AM (only delayed runs of the 1 Dec safety nets fired). 2 Dec was done by hand and every headline up to 2 Dec IST was marked reviewed, so a late nightly run adds nothing twice.
- Added: 1 Dec delimitation (Constitution 132nd Amendment Bill passed LS 363–166, assembly 70→105, LS 5→~8; RS vote pending when written — update once RS votes); 2 Dec forensic department separated from police (Dr. Kapil Dev director); 2 Dec HC refuses protection to unregistered live-in couple under UCC (order 28 Nov). ₹390 cr routine sanctions left out (routine fund sanction rule).
- Corrected: drinking-water O&M Policy 2026 (removed unsourced "8965 panchayats / water tax"), PG bond (removed unsourced ₹75 lakh penalty), Bapugram de-notification (594.90 acres, in-principle; removed unverified Bindukhatta), pod-taxi extra corridor detail, Vovinam and pentathlon background lines.
- Notices: Upper PCS pre paper uploaded 2 Dec (objections till 8 Dec); Lower PCS correction window 3–12 Dec added (category सूचना, since भर्ती/विज्ञापन is hidden). psc.uk.gov.in was not reachable from the cloud session and Chrome was offline, so these came from secondary reports of the official notices — re-check on the UKPSC site.

## Polity chapter 12 live (3 Dec 2026): संवैधानिक और कानूनी आयोग
- /polity/constitutional-statutory-bodies/, quiz `polity-constitutional-bodies.json` (12 Qs, practice); wired in polity.ts (live, VERIFIED_ON 2026-12-03, OFFICE + UKPSC chair and CIC), quiz-index.ts, related.ts (backlinks from hub, elections-parties, special-laws).
- Sections: why commissions, UKPSC (Art 315–323 table, Haridwar 2001, chair + 6 sanctioned, Lt Gen Gajendra Joshi from Jul 2026), SEC (243K/243ZA, Sushil Kumar 29.08.2024, 7th), SFC (243I/243Y, 6th SFC N. Ravishankar, report 2026–31 given 31 Mar 2026), SIC (RTI s.15, est. 3 Oct 2005, Radha Raturi first woman CIC Apr 2025), Lokayukta (Act 06/2014 + amdt 28/2014, in force only from appointment date; composition, selection committee, 5 yrs/70, CM coverage rule; vacant since 2013; search committee Jun 2026), SHRC (13 May 2013, Justice Vijender Jain first chair; current chair NOT named — unverified), Women commission (UK Act 28/2005), SCPCR (notified 10 May 2011, first chair Ajay Setia, now Dr Geeta Khanna), USDMA (DM Act s.14, GO 10.10.2007, CM chair, CS CEO), others (UKSSSC Act 20/2014, Right to Service commissioner Dipendra Chaudhary Sep 2026, Public Services Tribunal, SLSA), comparison table, "शिकायत किसके पास?" game (8).
- Images reused from already-licence-checked Commons files (HC Nainital, Garhwali women, 2013 NASA flood).
- Lower PCS tracker: unit 9 now 13/16. Remaining polity: 11 (centre-state), 13 (administrative structure), 16 (contemporary governance).

## Polity chapter 16 live (3 Dec 2026): आज के शासन के मुद्दे
- /polity/contemporary-governance/, quiz `polity-contemporary-governance.json` (12, practice); wired in polity.ts (live), quiz-index.ts, related.ts (hub + backlink from constitutional-statutory-bodies).
- Governance angle only; data for migration and disasters linked to the geography chapters (not re-researched). New facts: Tehri PSP fully commissioned 12.04.2026 (THDC); SC 13 Aug 2013 ban, Ravi Chopra 2014 (24 projects), Centre affidavit May 2026 (no new dams beyond 7 ongoing, Alaknanda-Bhagirathi); FRA as on 31.05.2025: 6,678 claims, 185 titles, 6,493 rejected (MoTA via PIB); HWC: 900+ deaths 2000–2025 (leopard 548, elephant 230, tiger 106, bear 70; PTI citing govt), ex gratia ₹6→10 lakh (Relief Fund Rules 2024 amended), 93 QRTs in 32 divisions, HWC mitigation cell + leopard estimation with WII (LS Q 2530, 15.12.2025); Char Dham 2026 ~65.65 lakh, deaths 297 (SDC Foundation — non-govt, attributed), NGT carrying-capacity case (WII report sealed 23.09.2026, next hearing 17.12.2026 — update after); Tourism Policy 2023, Travel Business Registration Rules 2026 (homestay = permanent resident); Apuni Sarkar (ITDA+NIC, 886 services Aug 2025), CM Helpline 1905 (23 Feb 2019; CPGRAMS link); USAATA (GO 13.06.2016); CAG Report 6 of 2025 MGNREGA social audit (70–92% GPs unaudited, 88,915 obs / 36,742 pending, ₹390.23 lakh vs ₹35.30 lakh recovered).
- Lower PCS tracker: unit 9 now 14/16. Remaining polity: 11 (centre-state), 13 (administrative structure).

## Polity chapter 13 live (3 Dec 2026): सचिवालय से गाँव तक प्रशासन
- /polity/administrative-structure/, quiz `polity-administrative-structure.json` (12, practice); wired in polity.ts (live; OFFICE + मुख्य सचिव आनंद बर्द्धन, DGP दीपम सेठ), quiz-index.ts, related.ts (hub, contemporary-governance backlink). Reuses `AdminHierarchy` diagram.
- Facts: Art 154/163/166/309–312 table; CS Anand Bardhan 19th from 31 Mar 2025 (first CS Ajay Vikram Singh); DGP Deepam Seth 13th from Nov 2024; divisions Garhwal (Pauri, 7) / Kumaon (Nainital, 6); 13 districts, 2011 announcement of Didihat/Ranikhet/Kotdwar/Yamunotri (not notified, ~₹1,400 cr); LGD counts: 129 sub-district units, 95 blocks, 7,817 GPs, 17,343 villages, 108 ULBs, 9 cantonments; UOU book: 110 tehsils + 18 sub-tehsils (older), 82 hill + 13 plain blocks, 670 nyaya panchayats; SDRF order 9 Oct 2013, raised Mar 2014. Revenue police linked to land-revenue chapter.
- Lower PCS tracker: unit 9 now 15/16. Remaining polity: 11 (centre-state relations).

## 2026-12-03: Polity chapter 11, केंद्र-राज्य संबंध (Unit 9 now 16/16)
- Page `src/pages/polity/centre-state-relations.astro`, quiz `src/data/quizzes/polity-centre-state-relations.json` (12 practice Qs). Wired in polity.ts (live), quiz-index.ts, related.ts (own entry + backlinks from governor, special-laws, polity hub).
- Key facts used: lists 97/66/47 original; 42nd Amdt five subjects; UCC passed 7 Feb 2024, assent 11 Mar 2024 under Art 201 (Act 3 of 2024), in force 27 Jan 2025; 16th FC Panagariya, 2026-31, 41%, criteria weights from PRS, revenue deficit grants discontinued; Uttarakhand share ~1.1% (NITI for 14th/15th), ~1.14% in 16th (secondary source, kept as "लगभग"); CSS 90:10 core, 80:20 optional for Himalayan states from 2016-17 (RS PQ 2018); President's rule 27 Mar to 11 May 2016, floor test 33-28; borders China ~350 km, Nepal ~275 km; VVP 51 + 40 villages; Central Zonal Council.
- Watch: if an official state-wise 16th FC table is fetched, replace the "लगभग 1.14" line with the exact figure.

## 2026-12-03: Full audit of all Lower PCS chapters (61 pages)
- Writing: scripted cleanup across chapter pages, their quizzes, data files (schemes, polity, history, geography, districts, exams) and shared components. Removed semicolons (→ danda or comma by context), em dashes (→ colon for short labels, comma mid-sentence, brackets for asides), spaced en-dash ranges (→ "से"), middots, slashes between Hindi words (→ "या", or "और" for paired labels and table headers), arrow chains (→ commas, single arrows → "से"), "~" (→ "लगभग"), unit slashes (→ "प्रति"). Removed inline [n] and <sup class="ref"> citation markers (varsh-2025-26, sanskriti-janjatiyan, tulnatmak-talikayen, arthvyavastha) and two meta paragraphs about how sources were chosen. Kept on purpose: nav arrows (अगला →), score counters (0 / 12), SVG direction arrows, legal citation [2009] 8 SCR.
- Facts: office-holders re-checked. HC still has acting CJ Manoj Kumar Tiwari (since 9 Oct 2026); Sudhir Singh recommended 26 Oct 2026, not yet notified. Fixed one stale future-tense line (special-laws, NCF from July 2026). Blank "since" values in OFFICE no longer show ", ".
- Links and SEO: 0 broken links, fixed anchor /gk/districts/#ek-nazar → #suchi, wrong key '/gk/uttarakhand-districts/' in related.ts, added related lists for population-settlement, agriculture-land-use, disasters-environment and backlinks to low-linked pages. Shortened long titles and descriptions. District card images now have alt text. ArticleExplorer h4 → h3 (heading order).
- Mobile and speed: TOC collapse now runs inline before paint (was causing CLS 0.2-0.25 on every chapter; now 0). Figure gets width and height from the Wikimedia API at build time (src/lib/wmdims.ts, silent fallback offline). 2-column tables no longer forced to 560px (sideways scroll gone on 40 tables). Card tables no longer mislabel the first column as "#" unless it is a real serial column. Credit text bumped to readable size, breadcrumb links underlined, brand link aria-label removed.
- Lighthouse mobile (local preview): performance 98-100, accessibility 96-100, SEO 100, CLS 0.

## 2026-12-03: Lower PCS mock test 1 (free)
- Page `/exams/lower-pcs-2026/mock-test-1/` (src/pages/exams/lower-pcs-2026/mock-test-1.astro), data `src/data/mock/lpcs-mock-1.json`, generator `scripts/mock-lpcs-1-build.py` (run from repo root; it shuffles options with a fixed seed to balance answer letters, keeps code-style options in order, and interleaves units).
- Real scheme: prelims 150 Q, 2 h, +1, −0.25, blank 0. Mock keeps the same pace: 60 Q (Uttarakhand units 5 to 10: 8, 12, 8, 14, 12, 6) in 48 minutes.
- Features: timer with auto-submit, bottom bar, question palette, mark for review, inline submit confirmation (no browser dialogs), progress saved in localStorage (try/catch), result with score, unit-wise marks, filters (all, wrong, skipped), explanation and chapter link per question, retry. All practice questions, labelled as not PYQ.
- Linked from the Lower PCS page (CTA card) and from every history, geography and polity chapter's related list. Lighthouse mobile 100 on all four categories.
- Next: mock test 2 and 3 should reuse the same page as a template (copy file, change data import, KEY and title).
- 2026-12-03 polish pass: mock test intro and rules reworded, resume box now shows questions done and minutes left with a clear "पिछला टेस्ट जारी रखें" and a secondary "नया टेस्ट शुरू करें" button, explanation line reads "सही विकल्प C है।", marking formula written in words. Two option fixes (Q on UCC grammar, GI distractor basmati replaced by मंडुवा). Centre-state chapter: J&K removed from the 90:10 header (now a UT), analytical answer on Art 356 made precise, quiz explanation updated. Author bio "UKSSSC/UKPSC" → "UKSSSC और UKPSC".

## CA review 4 Dec 2026 (morning)
- 3 Dec nightly edition (Groq) reviewed. Dropped: "पद्म श्री गौरव सम्मान" (private award, not govt), Hunar Yojana (old scheme, aggregator-only source), Mohan safari gate ("may open", speculative), World Disaster Management Summit (already on 28 Nov; wrongly dated 3 Dec). Merged beekeeping policy + ₹550 cr crop insurance into one researched point (Kisan-Jawan Samman Diwas, Hathibadkala: ₹550.38 cr PMFBY to 1,18,623 farmers, Maunpalan Niti ₹111.41 cr 50–90% subsidy, CM Samriddhi Yojana, e-procurement portal, ITBP quota 25→50%, SSB 8 units, apple CA/grading ₹144.55 cr).
- Added: Divyangjan Diwas (25 state awards, ₹148 cr+ Nov pension to 10 lakh+), Rajya Sabha passed the 132nd Amendment + delimitation package 3 Dec (177–65); 1 Dec point's status line updated. REAP point reworded.
- UKPSC: psc.uk.gov.in unreachable from the cloud session and Chrome was offline. Secondary reports show nothing new after the 2 Dec Upper PCS question paper (objections till 8 Dec) and the Lower PCS correction window (3–12 Dec). Some sites say the provisional answer key also came on 2 Dec, others say only the question paper — re-check on the UKPSC site.

## 2026-12-04: Two UKSSSC graduate-level gap chapters
- Official UKSSSC graduate-level syllabus (approved 25 Aug 2026, on sssc.uk.gov.in 31 Aug 2026): one paper, Hindi 20, GS 40, Uttarakhand GK 40, typing qualifying. /exams/uksssc-snatak-star-2026/ syllabus box now states this (was "past exams" estimate).
- New /gk/uttarakhand-shiksha/ (उत्तराखंड में शिक्षा): framework cards, 11 state universities (Lok Bhavan list), INIs + HNBGU, research and training institutes, policy timeline 2001–2026 (UBSE, Sanskrit 2nd language 2010, Bal Vatika 12.07.2022, VSK 12.09.2023, Hamari Virasat 2024, Gita shlokas Jul 2025, Minority Education Act effective 1.7.2026, 6th fully literate 8.7.2026, Gayatri mantra Nov 2026 voluntary), schemes, traps table, MatchSeries 18, quiz uttarakhand-shiksha.json (20).
- New /gk/uttarakhand-vibhutiyan/ (प्रमुख विभूतियाँ): data in src/data/vibhutiyan.ts (62 people, 8 categories, 37 Commons portraits licence-checked via Commons API from the built-in browser on 4 Dec 2026). Client-side category chips + search. Titles table, "named after" table, MatchSeries 22, quiz uttarakhand-vibhutiyan.json (20).
- Commons thumbnails: only standard widths work now (330/500/960 OK, 360 FAILS). Portrait cards use 330px.
- Anil Chauhan was CDS 30.09.2022 to 30.05.2026; Gen N.S. Raja Subramani is the 3rd CDS. Pauri district page wording "दूसरे CDS" is still correct.
- Wired: quiz-index (QUIZ_URL + QUIZ_GROUPS vishesh), related.ts (labels, own lists, backlinks from freedom-struggle, statehood, disasters, culture 2, economy), /gk/ hub cards, homepage latest, LSS unit 6 (vibhutiyan card) and unit 10 (shiksha card), economy page link.

## सामान्य हिंदी series (/hindi/), Dec 2026
- Data: src/data/hindi.ts (HCHAPTERS, set `live: true` when a chapter ships; hub, prev/next and UKSSSC block read it).
- Layout: src/layouts/HindiChapter.astro + src/styles/hindi.css (indigo hero with glyph watermark, sticky TOC, rule cards, .cw wrong/right, .vs sentence rows, .idc idiom cards, .flip, .key).
- Each chapter: numbered h2 (`<span class="n">N</span>`), MatchSeries (12), Quiz (15) in src/data/quizzes/hindi-*.json, wired in quiz-index.ts (group 'सामान्य हिंदी') and related.ts.
- Live: sandhi, samas, vartani-vakya-shuddhi, muhavare-lokoktiyan. Next: shabd-bhandar (5) onward.

## Home page redesign (Dec 2026)
- src/pages/index.astro uses `<Base bleed>`: main has no .wrap, header turns deodar (#0f3b2c) to merge with the hero. Page sets its own `.hw` container (1160px).
- Tokens (on `main.bleed`): --deo #0f3b2c, --geru #a3301c (Aipan), --snow #f5f8f6, --glacier #dcefea, --mari #f4b400.
- Headings with class `.dsp` use "Anek Display" = public/fonts/anek-display.woff2 (~9 KB, preloaded). It contains ONLY the glyphs of current .dsp text + digits + Hindi months. After changing any .dsp text: `npm run build && python3 scripts/display-font.py && npm run build` (script verifies shaping against the full font with HarfBuzz; needs fonttools brotli uharfbuzz).
- Ridgeline SVG (Kamet 7,756 m, Nanda Devi 7,816 m, Panchachuli 6,904 m) is generated in frontmatter; draws once, off under reduced motion.
- "आगे क्या है" = MILESTONES (hand-added UKSSSC dates) + UKPSC_CAL; browser recounts days and drops past rows. Add new exam dates there.
- astro.config: build.inlineStylesheets 'always' (sitewide, removes render-blocking CSS). WebSite schema now has SearchAction (/search/?q=).
- Lighthouse (local, gzip): mobile 100/100/100/100.

## Current affairs page redesign (Dec 2026)
- /current-affairs/ uses `<Base bleed>` like the home page: deodar hero (edition, summary, share, "एक नज़र में"), sticky tools bar (date chips + colour-coded category filters), one section per day with a calendar-page date stamp (sticky on desktop), today's quiz as an Aipan chowki.
- Cards: src/components/CaCards.astro (category colour = class h-<hue>; HUE map is in the component and repeated in the page for filter chips: keep them in sync when adding a category). PointList.astro is still used by the weekly/monthly compilations.
- The big OG image is no longer shown on the page (still used for social previews).
- Size control: full cards only for the newest FULL_DAYS (7) days; days 8-30 are a headline list linking to /current-affairs/week/<key>/#p-<id> (compilations render anchors via PointList `anchors`). Archive panel shows 4 weeks + 6 months; everything else lives on /current-affairs/archive/ (grouped by year). Page stays ~45 KB gzipped however long the site runs.
- scripts/display-font.py now reads every page in PAGES; add a page there if it uses .dsp headings.

## GK hub redesign (Dec 2026)
- /gk/ uses `<Base bleed>`: hero with search, popular topics and the "राज्य परिचय पत्र" ID card (glance facts), sticky jump bar, exam paths, subject panels (h-<tone> palette), syllabus units, PYQ chart + live 3-question widget in the Aipan chowki, districts by division, colour-coded tiles (TONE map in frontmatter), feed of latest CA, one-liners, FAQ.
- Emoji icons from the old page are no longer rendered (fields kept in data arrays, unused).

## Long-form layouts redesign (Dec 2026)
- District, HistoryChapter, GeographyChapter, PolityChapter now share the home-page system: `<Base bleed>`, deodar hero (.lh) with display-font h1 and the photo framed on the right (.lh-photo > .lh-img fixed 4:3 box, so a slow/failed image never shifts the page; no photo = full-width headline), content in .lw (1160px).
- Contents list (.d-toc) is numbered and highlights the section in view (components/TocSpy.astro). Facts box is the geru "ID card". Boxes, tags, timeline, tables, series nav and sources restyled in src/styles/longform.css (also used by GK topic pages).
- scripts/display-font.py globs all district/history/geography/polity pages for .dsp text (font ~14 KB). Rebuild the font after adding a chapter or district page.

## 5 Dec 2026: apply guide, Article layout, Hindi 5 and 6
- New: /exams/uksssc-snatak-star-2026/aavedan-kaise-karen/ (application guide, age calculator, HowTo + FAQ schema). Facts from the official advt PDF pages 15-23.
- Article.astro now uses the deodar bleed hero from longform.css (h1.dsp, d-sub, d-meta). Affects 9 GK topic pages, /pyq/ pages and Lower PCS mock test. uttarakhand-yojanayen.astro converted by hand to the same hero.
- display-font.py PAGES now also globs gk/, pyq/ and exams/lower-pcs-2026/. Rerun after any .dsp text change.
- Hindi chapters 5 (shabd-bhandar) and 6 (shabd-sanrachna) live, quizzes in src/data/quizzes/hindi-shabd-*.json. New `.pr` pair grid in hindi.css. hindi.css gradients and scheme sector colours darkened for contrast (all Hindi pages Lighthouse a11y 100).

- English mode: Hindi chapter titles, glyphs and chapter bodies are translate="no"; English glosses come from `en` in src/data/hindi.ts (shown via .en-only). Chapter pages show a short English note explaining why.

- Lower PCS mocks: template is src/components/LpcsMock.astro; each mock = src/data/mock/lpcs-mock-N.json + 4-line page mock-test-N.astro. Hub CTA and series nav find mocks by glob. Plan: 5 new mocks (2-6), 60 non-overlapping Qs each, answers cross-checked against site pages.

## Sep and Oct 2026 CA backfill (5 Dec 2026)
- 30 hand-verified points added to `src/data/digest.json` (11 Sep, 19 Oct), `model: "manual-backfill"`, each with 2+ sources, details, summary and quiz. Single-source items (ropeway list, apple mission, Chandrabhaga bridge, Seepu, first snowfall, HC Mussoorie order) were left out on purpose.
- Practice sets: `src/data/ca-practice/2026-09.json` (18 Q) and `2026-10.json` (21 Q). PDFs: `public/pdf/uttarakhand-ca-2026-09.pdf`, `-10.pdf`.
- New rule in `src/lib/digest.ts`: `isThinMonth()`. A month under 30 points is still indexed if it has 10+ points and 80%+ of them carry `sum` and `details` (curated backfill). Used by the month page and the sitemap filter.
- `Compilation.astro` takes `hasPdf`; the "PDF at month end" note is hidden once a month has a practice set and PDF.
- `scripts/monthly-ca-pdf.py`: question counts on cover, TOC and quiz intro are now computed (were hard-coded 25); range uses "से" instead of a dash. Needs `pip install qrcode`.
- Next backfill: August 2026, then back to January, one month per session, same 2-source rule.

## Telegram daily PYQ test (5 Dec 2026)
- `scripts/channel.mjs pyq`: each afternoon posts the next 10 Uttarakhand questions from `src/data/pyq/*.json` (papers in `order`), as quiz polls in @pahadpariksha: intro, 10 polls, closing link to `/pyq/<slug>/#qN`. A paper's last 1-3 questions are folded into the previous set. Long statement/match questions (>300 chars) go as a message plus a short poll.
- State in `channel-state.json` under `pyq` (`no`, `posted`, `cur` with per-poll progress, `done`). Re-runs resume, never repeat. After all 274 questions, it starts a second round. New paper files join the queue automatically.
- `auto` now posts with wide catch-up windows (daily 6 AM to 11 PM IST, PYQ from 12 PM, quiz from 5 PM), because GitHub delayed scheduled runs by up to 8 hours on 4-5 Dec and posts were skipped. New crons: 12:37 PM and 3:11 PM (PYQ), 9:21 PM (quiz catch-up).

## 6 Dec 2026: YCT coverage audit and two new GK pages
- Audit: 868 Uttarakhand questions from the YCT solved-papers book checked against teaching pages (scripts in /tmp/yct, not committed). Strict-match coverage 81% before, about 84% after (misses 123 to 101 in the 630-question remainder); real coverage is a few points higher because of spelling variants.
- New: /gk/uttarakhand-pratham-sansthan-niti/ (firsts, special days, CAP/HAPPRC/Vigyan Dham etc., Operation Mukti, NCAP, census 2011 provisional vs final) and /gk/uttarakhand-pariyojanayen/ (19 operating hydro stations from CEA 31.08.2026 with river, district, agency; under-construction list; dams and barrages; transport summary). Both have quiz JSON, MatchSeries, tiered sources, and are registered in gk hub, LSS units, related.ts, quiz-index.
- Fixed error: Chilla HEP canal is from Pashulok (Virbhadra) barrage on the Ganga, not the Shakti canal (Shakti canal is Yamuna side, Asan barrage to Kulhal).
- Added: Kumaon Parishad first session president (Jaidutt Joshi), Dandi marchers Jyotiram and Bhairav Dutt, Sin La pass, Doon as structural valleys, Himalaya extent (Nanga Parbat, Namcha Barwa), cross-links.
- Not added (could not verify on reliable sources): Tehri state taxes (Paun-Tuti, Tihar), ornaments Tilhari/Dhagula, Samta newspaper year, Jwaladutt Joshi at 1886 Congress, mining policy 2001. Verify before adding.

## 6 Dec 2026: Hindi chapters 7, 8, 9
- Live: /hindi/varn-vichar/ (7: Hindi's development, upbhashas, Pahadi groups per Grierson, Constitution Part XVII, Devanagari, CHD 2024 standard alphabet 11+33+4+2, uccharan sthan, ghosh/pran), /hindi/vakya-parichay/ (8: tatva, uddeshya-vidhey, padbandh, upvakya, saral/sanyukt/mishra with yojak lists, ashrit types, 8 arth types, rupantaran), /hindi/patra-lekhan/ (9: OL Act 1963 s.3(3), OL Rules 1976 regions, 11 forms of communication per CSMOP/MCRHRDI, 4 letter specimens, noting/drafting, 24 admin terms, informal letter salutations).
- Quizzes: src/data/quizzes/hindi-varn-vichar.json, hindi-vakya-parichay.json, hindi-patra-lekhan.json (15 each). Wired in quiz-index, related.ts, hindi.ts (live), llms.txt now lists the Hindi series.
- hindi.css: `.vs-row .rp` (neutral full-width row for sentence conversions) and `.ltr-g/.ltr` letter specimen cards (h3 inside for heading order).
- Remaining: chapter 10 (jansanchar-computer).

## 6 Dec 2026: Hindi chapter 10, series complete
- Live: /hindi/jansanchar-computer/ (10: communication elements and types, functions of mass media, media comparison, Hindi media timeline from Udant Martand 30 May 1826 to PRP Act 2023/PRGI, chhah kakar, inverted pyramid, journalism genres, TV news stages, ISCII and Unicode U+0900 to U+097F, Unicode vs legacy fonts, INSCRIPT/Remington/phonetic, Kanthasth 1.0 (2018) and 2.0 (14 Sep 2022), LILA, Bhashini (July 2022), TDIL). All 10 Hindi chapters now live.
- Udant Martand closing date differs (DD News 4 Dec 1826, Wikipedia 4 Dec 1827), so the page says only "79 issues", with no closing date.
- Quiz: src/data/quizzes/hindi-jansanchar-computer.json (20). Section 10 added on user request (not in syllabus): AI glossary, AI uses in Hindi, govt AI timeline (Bhashini 2022, IndiaAI Mission 7 Mar 2024 Rs 10,371.92 cr, BharatGen, Sarvam etc. 2025, Adi Vaani 1 Sep 2025, IT Rules SGI amendment in force 20 Feb 2026, India-AI Impact Summit 16-21 Feb 2026), seven pillars, responsible-use box. TV terms and AI glossary use tables, not .pr. `.h-src li` margin added in hindi.css (target-size fix, applies to all Hindi chapters). Lighthouse 100/100/100/100.

## 6 Dec 2026: Lower PCS mocks 3-6 and GA4 events
- Mocks 3, 4, 5, 6 live (`/exams/lower-pcs-2026/mock-test-N/`), 60 Q each, same unit split as mock 1 (8/12/8/14/12/6). Built by `scripts/mock-lpcs-3to6-build.py` from the site's own chapter quizzes and CA practice sets (district quizzes excluded because their unit labels would mislead). Topic dedup: content-word overlap plus rare-keyword check within a mock, looser check against mocks 1-2 and earlier mocks. Seeded, so reruns give the same papers. Note: these are mostly direct MCQs; fewer statement/assertion-reason items than hand-written mocks 1-2.
- GA4 custom events (gtag): `quiz_complete` (quiz_id, score, total, percent; Quiz.astro), `mock_complete` (mock_no, score, attempted, total, time_up; LpcsMock.astro), `revision_complete` (MatchSeries), `ca_practice_complete` (CaPractice), `join_telegram` (any t.me link click, Base.astro). PDF downloads come from GA enhanced measurement (`file_download`).
- GA internal traffic: rule "Himanshu home" in the GTM-managed Google tag (GTM-MSGQCZLP), published as container version 4 on 25 Dec 2026 (same rule, one more home network address added; see the rule for the list). Data filter "Internal Traffic" is Active. Owner opt-out also via `?notrack=1`.

## Jul and Aug 2026 CA backfill (6 Dec 2026)
- 20 hand-verified points added to `src/data/digest.json` (10 Jul, 10 Aug), `model: "manual-backfill"`, each with 2+ independent sources, details, summary and quiz. Scripts kept for reference: `scripts/ca-backfill-2026-07-08.py` (points), `scripts/ca-practice-2026-07-08.py` (practice sets).
- July: Minority Education Authority (1 Jul), Dhami 5 years and Seva Pakhwada (4 Jul), Tanakpur-Nanded express (6 Jul), sixth fully literate state (8 Jul), June pension and auto old-age pension at 60 (8 Jul), first GI gallery at FTA Haldwani (14 Jul), SC clears HC shift to Haldwani (15 Jul), Harela/Harit Yagya (16 Jul), construction worker schemes (23 Jul), STPF for Corbett and Rajaji (24 Jul).
- August: Lipulekh trade resumes (1 Aug), IGNFA 111 officers (1 Aug), ED attaches ₹63.30 lakh in UKSSSC leak (1 Aug), cabinet 7 Aug (wage code rules, Lamachaur HC land, Ganga Expressway MoU), July pension and rates (8 Aug), Kanwar 4.43 crore record (11 Aug), Asian Open short track skating (17 Aug), Char Dham 48 lakh and Yamunotri record (22 Aug), Cooperative Policy 2026 (25 Aug), Code on Wages Rules notified (25 Aug).
- Left out on purpose (single source or conflicting): 11 July cabinet "Arabia madrasa grants end", Anganwadi 3,211 posts, Surya Devbhoomi 2.0 (April, not July), Nanda Raj Jat (disputed), skating dates (AIR says 17 Aug start, ISU-member notice said 23-26 Aug, so point says "अगस्त 2026").
- Practice sets: `src/data/ca-practice/2026-07.json` and `2026-08.json` (18 Q each). PDFs: `public/pdf/uttarakhand-ca-2026-07.pdf` (14 pp), `-08.pdf` (13 pp). Both months pass `isThinMonth()` (10 curated points) and are in the sitemap.
- CA coverage now: Jul, Aug, Sep, Oct (backfill), Nov (full), Dec (daily). Next backfill: June 2026, then back to January.

## On-time scheduler (Cloudflare cron, 6 Dec 2026)
- GitHub ran scheduled jobs hours late (notices tracker ~4×/day instead of every 30 min; 6 Dec contest started 7:22 PM instead of 10:07 AM).
- `cloudflare/telegram-worker.js` now has a `scheduled()` handler. A Cloudflare Cron Trigger `* * * * *` checks the IST clock and fires `repository_dispatch` (existing `GH_TOKEN`, Contents: Read and write):
  - `cron-notices` at 12:00 PM and 10:00 PM only (owner's choice: commission sites rarely change; no GitHub schedule for notices, so the Worker is its only timer)
  - `cron-news` at 12:11 PM (`mode: collect`) and 12:05 AM (`mode: edition`)
  - `cron-channel` at 8:07 AM, 12:37 PM, 6:13 PM
  - `cron-contest` on Sunday at 10:07 AM and 9:07 PM
- The GitHub `schedule:` lines (except notices) stay as safety nets (every job is a no-op when repeated).
- Check: `https://<worker>.workers.dev/cron?key=<WEBHOOK_SECRET>` lists today's slots without starting anything.
- If GitHub refuses a dispatch, the Worker sends the owner one Telegram alert per day (KV key `cronerr:<date>`).
- To change a time, edit `SCHEDULE` in the Worker and paste the code into the Cloudflare dashboard again.

## Growth features (6 Dec 2026)
- **Score cards** (`src/components/ShareScore.astro`, loaded in Base): any component fires `pp:result` {anchor, score, total, label}; a panel appears with a 1080×1350 PNG card drawn on the phone (canvas), WhatsApp share and a Telegram join prompt. Wired into Quiz, LpcsMock, MatchSeries, CaPractice, PYQ series, answer-key page. GA events: `score_share`, `telegram_join_click`.
- **Exam calendar**: `src/lib/calendar.ts` merges MANUAL dates + `recruitments.json` + `UKPSC_CAL` + live adverts → `/calendar.ics` (subscribe; reminder the day before) and `/exams/calendar/`. Add new dates read from advertisements to MANUAL.
- **Web Stories**: `/web-stories/<date>/` (AMP) for days with 3+ points in the last 45 days; posters by `scripts/web-stories.mjs` (public/stories/, gitignored, runs in `npm run build`). Index `/web-stories/`.
- **Answer key / score / cutoff**: `src/data/answer-keys.ts` → `/answer-key/<slug>/`. Count mode now; paste the official key into `key` for tap-your-answers mode; fill `cutoff` by hand once data is in. Live scores go to the Worker `/scores` (D1 binding `SCORES`, table auto-created); without the binding the live section hides itself.
- **Advertisement → page: PAUSED 6 Dec 2026 (owner's call: Gemini free tier is refused, no AI reading of PDFs for now).** The notices bot no longer calls it and the manual workflow was removed; the code stays for later. Was: notices.yml ran `scripts/advert-draft.mjs` on new UKSSSC advertisement PDFs → `src/data/adverts/<slug>.json` (status draft) → owner gets a Telegram summary with `/publish CODE` / `/reject CODE` (handled in `scripts/telegram.mjs apply`). Live adverts render at `/bharti/<slug>/` (+ JobPosting while applications are open), feed the calendar, and are posted to the channel after deploy. Manual: Actions → "Recruitment page draft (manual)". Needs readable Unicode PDFs; Kruti Dev/scans and AI failures send the owner a short message instead. UKPSC PDFs can't be read from GitHub (geo-block).

## Telegram student bot (6 Dec 2026)
- The bot (same Worker) now answers everyone: /start, /menu or any text → welcome + exam buttons; replies use `/bot.json` (edit `src/data/bot-menu.ts`, deploy). Track deep links: `t.me/<bot>?start=uksssc|ukpsc|ca|dates`. Choices stored in KV as `u:<telegram id>` (for future targeted posts).
- Discussion group: each new member gets one welcome (previous one deleted). Bot must be a group admin.
- Channel: plain joins can't be greeted (Telegram rule). Owner `/joinlink` creates an approval invite link; joins through it are approved instantly and greeted privately. Put that link on the site if wanted.
- Hourly (minute 3, Cloudflare cron) the Worker makes sure the webhook receives callback_query/chat_member/chat_join_request and sets the bot's description and command list.

## Current-affairs AI provider (6 Dec 2026)
- Gemini's free tier is refused for this account (403 "free tier is not available for this project", also for new projects). GitHub Models was retired on 30 Jul 2026 (answers "OK" with no content), so it is not used.
- `scripts/digest-news.mjs` order: **Cloudflare Workers AI** via our Worker `POST /ai` (AI binding `AI`, key = sha256(TELEGRAM_BOT_TOKEN + ':ai') in header X-Key; models `@cf/openai/gpt-oss-120b`, `@cf/qwen/qwen3.8-27b`, `@cf/meta/llama-3.3-70b-instruct-fp8-fast`, override with repo variable `CF_AI_MODELS`) → Gemini (fails fast) → Groq. Free allocation 10,000 neurons/day; a night uses ~2–3k. Fact-checker: Groq, or another Workers AI model than the writer. Enrichment 2 points per call.

## 2026-12-10: AI companies and founders
- /hindi/jansanchar-computer/ section 10 now has "प्रमुख AI कंपनियाँ और उनके संस्थापक" (+ CEO column and a big-tech founders/CEO table as of 10 Dec 2026: DeepMind has no CEO since Hassabis stepped down 5 Aug 2026; Apple CEO John Ternus from 1 Sep 2026; Huang reinstated at NVIDIA 23 Nov 2026) (#ai-kampani): OpenAI, Google DeepMind, Anthropic, xAI (SpaceX since Feb 2026), Mistral, DeepSeek, Perplexity, NVIDIA, Sarvam AI, Krutrim; exam box (Google/Microsoft founders, Pichai and Nadella are CEOs not founders, Hassabis Nobel 2024), 5 MatchSeries cards, 1 FAQ, 10 sources. Founders are fixed facts; re-check the CEO and ownership notes (xAI, CEOs) when revising.
- 2026-12-10: /current-affairs/ has a "मासिक संकलन PDF" strip right under the hero (.mpdf). It lists every public/pdf/uttarakhand-ca-YYYY-MM.pdf automatically (newest first): month name → monthly page, PDF button → download. Dropping next month's PDF into public/pdf adds it with no code change.
- 2026-12-10: acronyms on /hindi/jansanchar-computer/ get English full forms written in Devanagari (owner's rule: as the public says them, e.g. OCR = ऑप्टिकल कैरेक्टर रिकग्निशन), inline at first use plus a 'संक्षिप्त रूपों के पूरे नाम' table (#purn-roop, fullForms array). Apply the same style to new chapters.
- 2026-12-10 content refresh: 132nd Amendment status (Parliament 1/3 Dec, Uttarakhand ratified 10 Dec; 70→105 seats after delimitation) on polity/legislative-assembly, polity/elections-parties, polity.ts timeline (VERIFIED_ON 2026-12-10) and gk/uttarakhand-varsh-2025-26 timeline (+ President's Police Colour 6 Nov, 16th state). Pithoragarh: Hat Kalika stromatolite = Uttarakhand's first GSI National Geoheritage Site (Nov 2026). Nainital: Jamrani revised cost ₹3,678.23 cr (Jan 2026 review, target 2029); an unreviewed AI digest point claims ₹5,022 cr (29 Nov) — not used, unverified.
- 2026-12-10: नया पेज /gk/uttarakhand-budget-2026-27/ (बजट एक नजर में से 4 साल की तालिका, प्राप्ति-व्यय बँटवारा, SANTULAN प्रावधान, 10 प्रश्न क्विज़), इन्फ़ोग्राफ़िक public/images/budget/uttarakhand-budget-2026-27.svg। quiz-index, related, gk हब कार्ड, varsh, arthvyavastha, legislative-process-budget से लिंक।
- 2026-12-10: नए पेज /gk/uttarakhand-van-report/ (ISFR 2023, ISFR 2025 आने पर अपडेट) और /gk/uttarakhand-arthik-sarvekshan-2025-26/ (सर्वेक्षण 2026-27 आने पर अपडेट), दोनों में SVG इन्फ़ोग्राफ़िक (public/images/van, public/images/arthik) और 8 प्रश्न क्विज़। साझा CSS src/styles/report.css (बजट, सर्वेक्षण, वन पेज; हर पेज :root में --a1..--a6 रंग देता है)। हब, क्विज़ हब, related और संबंधित अध्यायों से लिंक।
- 2026-12-10: बजट, आर्थिक सर्वेक्षण और वन रिपोर्ट पेज exams.ts (LSS_UNITS इकाई 5, 8, 10: लोअर PCS और UKSSSC स्नातक दोनों पर), पुलिस SI, परीक्षा हब, अपर PCS विश्लेषण, जैव विविधता, संसाधन और योजनाएँ पेज से जुड़े। तीनों पेजों में 'कठिन शब्द आसान भाषा में' (#shabd) खंड: सभी संक्षिप्त रूपों के देवनागरी पूरे नाम, स्थिर/वर्तमान मूल्य, अपस्फीतिकारक, मुद्रास्फीति/अपस्फीति आदि। लोअर PCS ItemList में दोहराए href हटाए।
- 2026-12-10: 'कठिन शब्द आसान भाषा में', 'आसान हिंदी में:' जैसे बनावटी वाक्यांश पूरी साइट से हटाए (25+ फ़ाइलें: शीर्षक, मेटा विवरण, उप-शीर्षक, परीक्षा कार्ड)। रिपोर्ट पेजों में खंड का नाम अब 'शब्दावली'। about पेज का मिशन-वाक्य रखा।
- 2026-12-10: साइट-भर में बजट, सर्वेक्षण और वन रिपोर्ट के लिंक जोड़े: परीक्षा-तथ्य (बजट), अपर PCS विश्लेषण के उत्तर-लिंक (प्राप्तियाँ, SANTULAN), वर्ष 2025-26 समयरेखा और अर्थव्यवस्था खंड, अर्थव्यवस्था अध्याय (SANTULAN, प्राप्ति-क्रम), शिक्षा, केंद्र-राज्य संबंध (वित्त आयोग मानदंड), PYQ श्रृंखला, ज़िला हब, कृषि और संसाधन पेज के स्रोत।
- 2026-12-10: ऑडिट (इन-बिल्ट ब्राउज़र, 191 पेज): report.css की .stack क्लास Base.astro की मोबाइल table.stack से टकराकर बजट/सर्वेक्षण/वन पेजों की तालिकाएँ 38px में काट रही थी: क्लास का नाम .sharebar किया, मोबाइल पर table.num बाएँ संरेखित। GK हब के 3 लिंक पुराने रीडायरेक्ट पेजों से सीधे लक्ष्य पर। वेब-स्टोरी का 'पूरा पढ़ें' अब मासिक पेज के बिंदु (#p-id) पर, क्योंकि पुराने दिन मुख्य पेज से हट जाते हैं।
- 2026-12-10: वेब-स्टोरी कवर अब लाइव टेक्स्ट (HTML) + काटी जा सकने वाली SVG पृष्ठभूमि; 3:4 JPEG सिर्फ़ poster-portrait-src के लिए, क्योंकि लंबे फ़ोन पर बेक्ड-टेक्स्ट वाली छवि किनारों से कटती थी। AMP template=vertical ग्रिड बनाता है, इसलिए flex नियम बेअसर थे: align-content/justify-self से चिप, ब्रांड लाइन और सामग्री का स्थान ठीक किया।
- 2026-12-10: नया पेज /gk/uttarakhand-boliyan/ (स्रोत: PLSI खंड 30 भाग 2, उमा भट्ट-शेखर पाठक 2015; किताब की शब्द-सूचियाँ स्कैन चित्र हैं, पन्ने देखकर रंग और रिश्तों के शब्द चुने)। 13 भाषा-कार्ड, रंग/रिश्ते तुलना, गंध-शब्द, विधाओं के नाम, मार्छा कहावतें, इतिहास, यूनेस्को स्थिति, 12 प्रश्न क्विज़, SVG। जनजाति पेज का राजी वाक्य सुधारा। आगे: गढ़वाली-कुमाऊँनी कहावतों का अलग पेज और हर भाषा का विस्तृत पेज।
- 2026-12-10: बोलियाँ पेज में कुमाऊँनी (14) और गढ़वाली (10) उपबोलियों के क्षेत्र, माझ कुमैयाँ जाल, 4 नए प्रश्न (कुल 16)। वेशभूषा पेज में 'कौन-सा गहना कहाँ और कौन पहनता है' (14 गहने) और 'किस क्षेत्र या समुदाय का व्यंजन' तालिका, स्रोत 43-46।
- 2026-12-10: Added src/data/pyq-archive.json — 271 older UKPSC Uttarakhand questions (PCS pre/mains 2002–2024, Lower PCS 2010, UDA/LDA 2003/2007, + 9 Upper PCS 2025 items not in the official set). Questions translated to Hindi; answers independently verified (status c/p); explanations our own (book notes not used). Wired into pyq-series.ts as non-official sources (STATS.past). New exam-facts groups geo-lakes (glaciers page) and gk-old-pyq (pariksha-tathya).
- 2026-12-10: Daily live quiz — scripts/live-quiz.mjs + .github/workflows/live-quiz.yml. 8 PM IST in the discussion group (config.json → live: 20 Qs, 10 s each, 2 s gap), 5-min reminder in channel, winners (score, then less total time) in group + channel; state src/data/live-quiz-state.json (used question ids, no repeats until bank of ~1,044 short practice questions is exhausted), results live-quiz-results.json. Triggered by existing cron-channel 6:13 PM dispatch (job waits) + GitHub safety nets; worker file now also has a 7:45 PM cron-live-quiz slot (takes effect when the Worker code is re-deployed in Cloudflare). One-time channel announcement: workflow_dispatch mode=announce.
- 2026-12-10: Added Wikimedia Commons figures (Figure component, files already verified elsewhere on the site) to budget-2026-27, van-report, arthik-sarvekshan-2025-26, boliyan; .fig styles in report.css. IndexNow already live (deploy.yml prepare/submit).
- 2026-12-11: Current affairs 10 Dec corrected by hand (digest.json): typos (उत्ताखंड/पुश्कर/उड़हम), Rohtak wrongly placed in UP, Corbett mango tree is at Gulabrai, Rudraprayag (not the national park), filler details removed; added missed point vsrt10dec26 (Uttarakhand Assembly ratified 132nd Amendment on 10 Dec); vsss07dec26 'Bihar first' detail fixed.
- 2026-12-11: UKPSC import — 10 new notices (AG RO/ARO 2024 final result + cancelled list, Lecturer 2025 DV list, PA High Court 2025 detailed notification, Scientific Officer disposal order, ACF/FRO memo). Upper PCS 2026 objection notice (30 Nov, till 8 Dec) confirmed on the official site; Lower PCS 3–12 Dec correction window still not seen on UKPSC page 1 listings.
- 2026-12-12: Current affairs 11 Dec corrected by hand (digest.json). Dropped 94dda9307c (delimitation ratification, duplicate of vsrt10dec26 and wrongly called "bill passed") and fd6829540a (Pauri district census meeting, not exam level). Rewrote 8a7965eb0a: Haridwar Darshan PRT, UKMRC, ₹2,303.64 cr, 21.08 km, 3 corridors, 21 stations, PPP DBFOT, NIT 8 Dec, bids till 4 Jan 2027, filler detail removed. Fixed 1405eb4f42 (132 athletes, out-of-turn jobs): cat खेल, tag typo, eligibility window, GO 728/2023. Added hsta11dec26: National Handicrafts Award 2025 conferred 11 Dec on Sarita Rana (Khatima) and Ashwani Sharma (moonj grass, design innovation). Skipped: Dehradun "103-year December rain record" (no official figure found; IMD record is 108.5 mm on 4 Dec 1923), Mountain Day waste totals (sources differ).
- 2026-12-12: UKPSC notices cleanup + import (built-in browser, psc.uk.gov.in). Added Lower PCS 2026 admit-card notice (letter 264/03/E-2/DR/LSS/2026-27, 11 Dec: prelims 27 Dec confirmed, admit cards from 19 Dec on psc.uk.gov.in/ukpsc.net.in, scribe details by 18 Dec to soexamtwo2@gmail.com; source PDF is Kruti Dev) and ACF/LO/FRO 2025 interview memo/programme (7 Dec, id acf25int0712). Lower PCS correction window (3–12 Dec) now confirmed on UKPSC's announcements; link → pscuk.net.in; hides after 12 Dec. `src/lib/notices.ts`: overrides now support `until`, `category`, `title`, and any title with "अंतिम तिथि DD/MM/YYYY" expires after that date (removed 18 stale Lecturer answer-key/objection items and the Upper PCS objection notice). UKPSC 'recruitment' rows that are really memos/results (PA HC detailed notification, Scientific Officer disposal order, AG RO/ARO cancelled list, ACF memo) recategorised via overrides so they show. Lower PCS page, exams hub, homepage milestones and calendar (`ukpsc-lpcs-scribe`, `ukpsc-lpcs-admit`; LSS 27 Dec no longer tentative) updated. PA HC "Detailed Notification" (7 Dec) content not read (listed neutrally, hides after 6 Jan 2027).
- 2026-12-12: CTR fixes from GSC (28 days to 9 Dec: 260 clicks, 25.4K impressions, CTR 1%, pos 7.8). Police SI page: title/description now target "notification / apply online / syllabus / physical" (those queries ranked 60–88); new top block with official links (apply ukssscrecruitment.in, Adv_85.pdf, important-dates page) and a 7-question FAQ (visible + FAQPage). Says syllabus and physical date not announced as of 12 Dec: update when UKSSSC releases them. /gk/districts/: title promises rankings instead of repeating the zero-click question, jump nav in the answer box, population column + population ranking (census.ts), 2 more FAQs. Hindi: searchable lookup tables (filter script in HindiChapter.astro, `.sq` styles in hindi.css): /hindi/samas/ 124-word list (src/data/samas-suchi.ts), /hindi/sandhi/ 96-word list built from the page's own rule examples; titles/descriptions rewritten around "कौन सा समास है", "संधि-विच्छेद", counts; muhavare title uses computed counts (40 + 30). Re-check CTR for these URLs in GSC around 26 Dec.
- 2026-12-12: Site audit. Link graph (scripts not committed; BFS over dist/): 191 real pages, all reachable from the homepage in ≤3 clicks (62 at 1, 81 at 2, 47 at 3), 0 broken internal links, sitemap matches dist (thin weekly pages intentionally out). Added contextual links for the weakest exam pages: Lower PCS answer-key from /exams/, calendar from notices/Lower PCS/SI/Graduate pages, exam pages cross-linked, web stories + yojanayen from /current-affairs/. Schemes (src/data/schemes.ts, /gk/uttarakhand-yojanayen/, updated 12 Dec): added बैणी-भुली योजना (Nov 2026), मुख्यमंत्री समृद्धि योजना + मौनपालन नीति (3 Dec 2026), उच्च शिक्षा कौशल संवर्धन योजना-2026 (4 Oct), देवभूमि परिवार योजना (in-principle 12 Nov 2025, portal 2 Nov 2026), राज्य सहकारिता नीति 2026 (25 Aug); refreshed लखपति दीदी (3.5 lakh, 4 Dec), REAP (youth 18–35 now 30% subsidy), युवा भविष्य निर्माण (launched 7 Sep). Baini-Bhuli: check in late Dec whether the first ₹10,000 instalment was actually released and add the date. Office-holders (polity.ts OFFICE) still current; HC Chief Justice still acting (Sudhir Singh recommended 26 Oct, no appointment found).
- 2026-12-12: Daily 8 PM live quiz PAUSED (0 participants on 11 Dec): config.json live.paused=true, automatic triggers removed from live-quiz.yml (comment there says how to restore), pinned channel announcement deleted (msg 142) via new `unannounce` mode. Daily current affairs, 6:13 PM quiz poll and the 10-question PYQ set continue.
- 2026-12-12: Telegram CTA component `src/components/TgExamCta.astro` (wording switches by date: before 27 Dec / 27 Dec–10 Jan / later) on Lower PCS, Police SI, notices and the Lower PCS answer-key page.
- 2026-12-12: LOWER PCS EXAM-DAY RUNBOOK (27 Dec). (1) Answer-key page /answer-key/lower-pcs-2026/ opens score entry automatically on 27 Dec. (2) Get the question booklet (candidate photos/PDF; UKPSC uploaded the Upper PCS paper 3 days after the exam). (3) Fill src/data/lower-pcs-2026.ts (QS, SERIES, PUBLISHED, PATTERNS) — the page /exams/lower-pcs-2026-prelims-analysis/ is built only when QS is non-empty. (4) In answer-keys.ts set analysis: '/exams/lower-pcs-2026-prelims-analysis/'; optionally paste a full 150-answer expected key with keyStatus 'expected' (page shows an "unofficial" warning). (5) Add the paper to pyq-series.ts like upper-pcs-2026, link from /exams/ and the Lower PCS page, post on Telegram (manual-notices.json + channel mode manual). (6) When UKPSC's provisional key comes: replace key, keyStatus 'provisional', keyUrl.

## 2026-12-12: April, May, June 2026 monthly current affairs backfilled
- 30 hand-checked points (10 per month) appended to `src/data/digest.json` by `scripts/ca-backfill-2026-04-06.py` (model `manual-backfill`, added `2026-12-12T10:00:00.000Z`). Each point has 2+ independent sources (lok bhavan, PIB, PMIndia, AIR, eGazette first, then PTI, ANI, IANS, Garhwal Post).
- Left out: UKPSC PCS 2024 final result (a notice item, `isNotice()` filters it, so it belongs on /notices/), Devbhoomi Parivar Act start date (sources conflict: gazette 11 May vs in force 14 June).
- Practice sets: `scripts/ca-practice-2026-04-06.py` writes `src/data/ca-practice/2026-04.json`, `2026-05.json` and `2026-06.json` (18 questions each, answer positions balanced, statement questions not shuffled).
- PDFs: `public/pdf/uttarakhand-ca-2026-04.pdf`, `-05`, `-06` (made with `scripts/monthly-ca-pdf.py`). They are NOT posted to Telegram automatically: monthpdf mode posts only the previous month.
- All three month pages pass `isThinMonth` (10 curated points) so they are indexed and in the sitemap.
- 2026-12-14: Current affairs 12–13 Dec reviewed by hand (digest.json). Dropped 9 AI points (Kumbh road exposé, MBL arbitration, unverified Atal Ayushman feature figures, HC tie-break order, boxing coach, 14 Dec holiday with wrong "10th Guru" detail, ₹19 cr sanction, 450 solar lights, duplicate press-accreditation point). Fixed: Jamrani (Gaula river, 150.6 m × 405 m RCC, 26 lakh m³ concrete), equine critical care unit (moved to 12 Dec; Happy Home Sanctuary, Chharba/Sahaspur, PFA-PPF, minister Saurabh Bahuguna), press club point merged with pension hike ₹8,000→₹10,000 + tehsil-level accreditation. Added ima12dec26 (IMA POP 12 Dec: 612 cadets, 576 Indian, 36 foreign from 14 countries, CDS Gen N.S. Raja Subramani, Sword of Honour Siddharth Singh) and rasu13dec26 (statehood-agitator cabinet sub-committee: Subodh Uniyal chair, Saurabh Bahuguna, Pradeep Batra). Skipped: startup "1,750 recognised" feature (no new event).
- 2026-12-14: UKPSC import (built-in browser): only new item = Lower PCS PH-category notice (letter 266, 11 Dec, listed 12 Dec): SD/SI sub-category added for 6 posts, online link 13–18 Dec (id lss26ph1212, expires after 18 Dec); added to Lower PCS page table and calendar (ukpsc-lpcs-ph). UKSSSC: added missed Junior Cameraman/…/Tourist Officer DV provisional merit list (11 Dec, id 12d6c7ef6211); HC JA/Steno GR-1 (Advt 78) admit-card notice now stays until exam day via override (exam 20 Dec 11:00–1:30, admit cards from 14 Dec, letter 357); calendar uksssc-78-admit/-exam.
- 2026-12-14: New page /exams/uttarakhand-police-constable/ (UKSSSC Advt 84/2026, 1694 posts, 11 designations) from the official 36-page scanned PDF (ukssscrecruitment.in/PDF_Documents/Adv_84.pdf) + corrigendum 2903 (4 Dec: apply 8–30 Dec, correction 31 Dec–2 Jan, forest guard/STG age 18–28). Data: CONSTABLE_POSTS in src/data/exams.ts. Covers posts/ages, pay L3, fee, horizontal reservation, bond, height/chest per post group, PET marks (police group, fireman 90 m with weight + rope climb, forest 25/14 km in 4 h), PET 100 + written 100 (2 h, ¼ negative, 45%/35%), final merit 25% PET + 75% written, medical. Syllabus NOT released yet (update when UKSSSC publishes it); written exam 4 Apr 2027 is tentative; PET date not announced. Linked from exams hub (card .xc.con), homepage paths, bot menu, notices, SI/graduate pages, related.ts; calendar uksssc-84-corr/-exam. Tip: scanned UKSSSC PDFs can be read in the built-in browser by inflating the page JPEGs (Flate+DCT, /Rotate 270) onto canvases in the same tab.
- 2026-12-14: Weekly national CA editions 2026-12-06 (30 Nov–6 Dec, 9 items, 12 Q) and 2026-12-13 (7–13 Dec, 9 items, 12 Q) + PDFs public/pdf/weekly-ca-2026-12-06.pdf / -13.pdf. national.astro description now comes from an optional `seo` field in the week JSON (fallback auto). Next edition due 20 Dec.
- 2026-12-14: UKSSSC Graduate level (Advt 87) application link NOT live: as of 14 Dec the portal ukssscrecruitment.in lists only adverts 82–86, Important_Dates.aspx?id=87 errors and PDF_Documents/Adv_87.pdf is 404; no postponement/corrigendum notice on sssc.uk.gov.in; no news explaining it (many job sites wrongly say "apply started"). Site now shows a red .pp-alert on /exams/uksssc-snatak-star-2026/ and its aavedan-kaise-karen page, hub card + homepage path say form not live, FAQ/schema/description updated, calendar 11 Dec event changed to 'other' and 10 Jan / 13–15 Jan marked tentative. WHEN UKSSSC opens the form or issues a corrigendum: remove .pp-alert blocks, restore dates (new ones), update calendar MANUAL uksssc-87-*, homepage MILESTONES/paths, exams hub card.

## 2026-12-14 (PYQ: Patwari/Lekhpal 2022)
- Added src/data/pyq/patwari-lekhpal-2022.json: UKPSC Revenue Sub Inspector (Patwari/Lekhpal) Exam-2022, held 12 Feb 2023, booklet LPD series A. 41 Uttarakhand Qs (Q10 + Q61–100). Answers from the official FINAL key (psc results/724829674.pdf). Dropped by the commission: 44, 64, 67, 82, 99 (a=null). Added the date to ISO in pyq-series.ts.
- User is converting more papers to .md. For each one: find the official key on psc.uk.gov.in (answerkey or results pages, fetched via the built-in browser), keep only the UK questions, use the key's series.
- Gap fill from the Patwari 2023 paper: Ramganga tributaries (Khoh, Kosi; Lisar is not one), a Debsa/out-of-state passes trap box, Jagra mela as a state fair (5 Aug 2022), the Kumaun Parishad distractor, ILMT Devasthal, the plastic-to-diesel plants (IIP 2019; Bhimtal second per the UKPSC key), the e-district pilot in Pauri, the HOPE portal, the lokokti 'उलटे बाँस बरेली को' (now 31), Manohar Shyam Joshi's novels, Manaskhand 'रामक्षेत्र'.
- Upper PCS 2026: added 2 missing UK Qs from the user's Series-B copy (Simon boycott, B110; passes match, B121) via a new 'sb' field (p=1110/1121 are ids only). B113 (Sanskrit books by UK authors) skipped: no reliable answer; add it when the official key is out. Counts 53→55.
- Upper PCS 2026 answers cross-checked with the Samveg IAS Set-B key (14 Dec): 16 'm' answers matched, upgraded to 'h'. Simon B110 was wrong (Pant), corrected to Mukundilal (Kafal Tree source). B113 added (a), from the Sanskritbhashi list. Still 'm': C81 (craftsmen) and C142 (legal services, '1999' typo); Samveg marks both disputed. 56 Qs. Added Simon 1928 to the freedom timeline and Garhwal Sanskrit authors to the sahitya page.
- NEW Hindi PYQ bank: src/data/pyq-hindi.json (sources + questions {src,n,ch,t,q,o,a,e,link?}). ch = a hindi chapter slug, or 'sahitya'/'boli'. Shown by components/HindiPyq.astro, injected in layouts/HindiChapter.astro after <slot/> (auto per chapter), and by the full page /pyq/hindi/ (pages/pyq/hindi.astro). Linked from /pyq/ and /hindi/. Seeded with the 20 Hindi Qs of Patwari/Lekhpal 2022 (official key). Site scope: Uttarakhand GK + General Hindi only. For new papers, add the Hindi Qs here and the UK Qs to the pyq/*.json or archive.

## DONE: Facebook Page cover photo (14 Dec 2026)
- Live on the Page (see `social/facebook/README.md`).
- 2026-12-15: Current affairs 14 Dec reviewed by hand (digest.json). Dropped 4 AI points: Chandi Devi ropeway (only reopened after 7–12 Dec maintenance, not an inauguration), HC AYUSH pay-parity order (garbled, court order), Haridwar T20 League (private), MBL arbitration (dropped before too). Rewrote 7e0ae64547 (GO 14 Dec: free UTC bus travel for national/state medal winners, permanent/original residents, Sports Directorate applications + committee, Sports–Transport MOU, ID card/pass, ordinary + Janrath buses) and 678e714697 (132 kV GIS substation Khatima-II at Pakariya, ₹107.37 cr, 2×40 MVA, Khatima–Sitarganj line 1.10 ckm, PTCUL). Marathon 432eebfb3b moved to 13 Dec (race date): Bhagirathi Bisht won Indian Elite women, 2:59:48, inaugural OMC Puri Coastal Marathon (first road-plus-sand marathon). Added ramp14dec26 (RAMP Excellence Award to Uttarakhand, National RAMP Conclave 2026, New Delhi, MoMSME). Skipped: Karthigai Deepam at Kartik Swami (event is 15 Dec — next edition), ₹438 cr sanction (routine), Nanakmatta samagam claims (political).
- 2026-12-16: Current affairs 15 Dec reviewed by hand (digest.json). Dropped 6 AI points: two Bharatiya Dalit Sahitya Akademi fellowships (private body), SRHU IFERD award (private), Tanakpur power station Rajbhasha award (NHPC internal), Hemkund/Kedarnath ropeway (MP's statement, Kedarnath design already on 7 Dec), ₹438 cr sanction (routine). Rewrote b8818fc492 (Kartik Mahadeepam). Added 8: bbhu15dec26, cabn15dec26, mand15dec26, shik15dec26, tehr15dec26 (all from the 15 Dec cabinet, 26 proposals, which the AI editor skipped although 20+ headlines were collected), nipr15dec26, dbn15dec26, ubse15dec26. Source conflicts left out of the text: Class 12 tablet aid (₹10,000 only in uktez), urban SHG count 33,354 vs 33,534, board centres 1,270 vs 1,273. Mangal dal aid is ₹10,000 (IANS + press-note total ₹15.634 cr), not ₹6,000 (ETV). Adi Badri closing is 16 Dec, so next edition.
- 2026-12-17: Current affairs 16 Dec reviewed by hand (digest.json). Dropped all 3 AI points: 099fcff155 (claimed the Baini-Bhuli first instalment was deposited on 16 Dec, but its own headline only says "this month"), d0d538b779 (duplicate of bbhu15dec26), 6cae539d15 (PTCUL, headline-only, replaced). Added 7: ptcl16dec26, ignt16dec26, vjdv16dec26, bpnr16dec26, adib16dec26 (sources only announce the 7:30 PM closing, so worded as scheduled), akhd16dec26, lkhw16dec26. Added missed gold15dec26 (golden card, 15 Dec cabinet). Also dropped from 14 Dec, both added by later edition re-runs: 371312a1bd (duplicate of 971723113e, pension hike 13 Dec) and d58053d00c (vague "first time" exam video surveillance, UKSSSC already used AI cameras in June 2026). Tag typo fixed on 797039d824. Skipped: Uttarkashi ₹45.13 cr projects (routine), SDRF SKOCH award (private body), Agniveer cell (cabinet decision of Aug 2026), forest memorial (already 7 Dec), CEC visit (elections). Note: the 8:07 AM Telegram post went out with the uncorrected AI points.

- 2026-12-19: Current affairs 18 Dec reviewed by hand (digest.json). Dropped 4 AI points: bb6b8c8c6e (free tablet, duplicate of the 15 Dec cabinet DBT point), ba4a599355 (₹63.27 cr sanction, routine), bc3f6d1e81 (ECI youth AEROs, elections; it also said 70 per assembly, it is 1 per seat = 70), 8ec7f59322 (Jaspur biodiversity park, only an inspection and a proposal; 'Udaymaan Singh Nagar' typo, invented naming detail). Rewrote f7683f9028 (107 projects ₹985 cr, PMGSY-IV first batch 73 roads 465.27 km ₹630.59 cr, Rishikesh-Ganga corridor ₹183.06 cr), 7f616b2ffc (NAKSHA Achiever Award, GeoSmart India 2026 symposium, Bharat Mandapam, received by Ranjana Rajguru; Implementation Group 2 with Nagaland, Chandigarh, Kerala), 5d96a64dcb (Tehri dam oustees, Pathri forest block part-1, 369 ha, UP Land Revenue Act 1901 s.32; was wrongly 'Tehri (Lakhwar)'). Moved 88bcdeb8e8 to 16 Dec and rewrote from PIB PRID 2350279 (NMCG/NIH upper Ganga glacier study; stations at Kedarnath near Chorabari and Companion glaciers, Mana below Satopanth, Nandakini valley; AI had put Nandakini in 'Udupi'). Not touched: 17 Dec AI points e0e0b5a5f9 (Pithoragarh passport centre, unverified) and d3d25d4247 (₹45,000 cr Tanakpur-Bageshwar rail figure from a CM speech). Skipped: Film Awards (event on 24 Dec), Garhwal University convocation (17 Dec), ₹459.95 cr sanction (routine).

## 2026-12-17: January, February, March 2026 monthly current affairs backfilled
- 34 points (Jan 11, Feb 12, Mar 11) in `src/data/digest.json` via `scripts/ca-backfill-2026-01-03.py` (model `manual-backfill`). 2+ sources each, except the Sixth State Finance Commission report (31 Mar), which rests on the Lok Bhavan press note alone.
- Tests: `scripts/ca-practice-2026-01-03.py` writes `src/data/ca-practice/2026-01.json`, `-02`, `-03` (18 Q each). PDFs: `public/pdf/uttarakhand-ca-2026-01.pdf`, `-02`, `-03`. Coverage is now all of 2026.
- `scripts/monthly-ca-pdf.py`: the "numbers at a glance" box was hard-coded with November 2026 figures, so the published April to October PDFs carry November numbers. Now per month (`NUMS`), no entry = no box. Added the missing category पर्यटन/पर्यावरण (its points were dropped from PDFs: May 1, June 2). Months under 30 points no longer start a new page per topic. April to October PDFs were regenerated on 17 Dec.
- Left out (single source or disputed): GST tribunal bench at Haldwani, Jagatgram ASI dig, elephant-train workshop at WII, para powerlifting, Raj Jat postponement, 15th FC ₹91.31 crore grant (date not confirmed).
- Fixed: `polity.ts` and `panchayati-raj.astro` said the Sixth SFC was formed in March 2026. Both now say it submitted its report on 31 March 2026.

## 2026-12-17: mock tests, GK PDF, Junior Assistant page
- `/mock-test/` hub + 6 tests (`src/pages/mock-test/`, settings in `src/data/mock-sets.ts`, questions in `src/data/mock/`, player `components/ExamMock.astro`). 330 unique questions picked from the chapter quizzes by `scripts/exam-mocks-build.py`. Constable and SI syllabus is not released: their split is ours and the page says so. Rebuild when UKSSSC publishes it.
- `/gk/uttarakhand-gk-pdf/` + `public/pdf/uttarakhand-gk.pdf` (733 Q&A, 21 pages). Rebuild with `python3 scripts/gk-pdf.py` after quiz changes; it also writes the counts in `src/data/gk-pdf.json`. The number 733 is typed in `src/pages/gk/index.astro`.
- `/exams/uksssc-kanishth-sahayak-2026/`: Advt 78 (exam 20 Dec) and Advt 80 (553 posts, 15 Nov exam postponed, no new date). Update after 20 Dec and when Advt 80 gets a date. Negative marking for Advt 80 not verified, so not stated.
- `varsh-2025-26` quiz: GSDP ₹3.82 lakh crore is the 2025-26 advance estimate (was labelled 2024-25).
- Missing: UKSSSC previous papers (need the user's files).
- `/mock-test/patwari-lekhpal-2022-paper/`: the real UKPSC Patwari/Lekhpal 2022 paper as a timed test (94 of 100; 5 dropped by the commission, Q46 needs its figure), built by `scripts/pyq-mock-patwari-build.py`. It includes the national GS part (Q21-60) because Advt 87 (checked in the official PDF: 293 posts incl. Patwari, Lekhpal, Sahayak Samiksha Adhikari) has the same 20/40/40 split. The PYQ pages stay Uttarakhand + Hindi only. Graduate Level page has a new "इन्हीं पदों के पिछले प्रश्नपत्र" section. Set `real` in mock-sets.ts for real-paper tests. The user's .md had Q60 option (b) in the wrong order: correct is +, ÷, −, =.

## 2026-12-17: automation step 1 (no AI): expiry + morning report
- `src/data/exam-dates.json` + `src/lib/phase.ts`: "apply now" buttons, alerts, titles and hub/homepage cards change on their own after the last date (open → correction → closed → over). A later last date on the UKSSSC portal (recruitments.json) wins. Test a day with `PP_TODAY=2027-01-20 npm run build`. A new exam page should add its row here and use phase()/applyButton()/statusLine().
- `scripts/morning-report.mjs` + `.github/workflows/report.yml` (6:53 AM IST, safety net 8:17): crawls the live site and reports expired/upcoming dates (calendar.ics), portal date changes, broken links, stale text, new notices, yesterday's CA count, failed jobs. Telegram to the owner, `reports/morning.csv` and `reports/log.csv` for the Google Sheet. Rebuilds the site if there was no deploy since midnight. Dry run: `node scripts/morning-report.mjs --dry` (SITE=http://localhost:4321 for a local preview).
- Sheet: "पहाड़ परीक्षा: सुबह की रिपोर्ट" (Google Drive id 1bOBLH_75YQAV9fSzB-cbzgv1LdL0s1PR1y_sEoV2ZfE), two IMPORTDATA tabs.
- Done 17 Dec: UKSSSC letter 3011 (16 Dec 2026) cut सचिवालय रक्षक in Advt 84 from 54 to 44 posts (total 1694 → 1684). Constable page, homepage and bot menu corrected.
- After 27 Dec the Lower PCS page shows an answer-key box (phase LPCS = over). Never delete or redirect the Lower PCS pages: chapters, mocks and the hub serve the next cycle. New official dates must be added by hand.
- Not included: Search Console clicks (needs an API key from the owner). UKPSC notices still need the browser import. Next steps agreed: Dates tab, current-affairs tab, reels tab.

## 2026-12-17: linkable assets (maps, posters, open data)
- Hub `/resources/`. Pages: `/gk/uttarakhand-blank-map/`, `/gk/uttarakhand-interactive-map/`, `/gk/uttarakhand-river-map/`, `/gk/uttarakhand-history-timeline/`, `/gk/uttarakhand-district-data/`. Iframe page `/embed/uttarakhand-map/` (noindex, not in the sitemap; never remove it, other sites may use it).
- Files: `public/maps/kit/` (hi + en). Rebuild from `scripts/maps`: `python3 kit.py && python3 timeline.py && bash kit_export.sh && python3 kit_og.py` (map data folder `/home/claude/mapdata`, see the `map-data` branch). Text of the timeline: `src/data/timeline.json` (poster and page share it; the count 29 is typed in the page description, hub and GK index).
- Open data: `src/lib/district-data.ts` joins census.ts + districts.ts + uk-map.json and feeds the map, the table and `/data/uttarakhand-districts.{csv,json,geojson}`. Change a fact there and all of them change. Keep the file names stable.
- Licence of these assets: CC BY 4.0. Embed credit uses only the brand name (no keyword anchors, Google's widget-link rule).
- `<table class="keep">` stays a table on phones (no card stacking).
- Fixed: the live river maps and atlas showed Girthi/upper Dhauliganga (Chamoli) and the small Kali Rau near Almora in the Kali system; the rivers chapter said Nayar joins the Alaknanda (it joins the Ganga at Vyasghat).

## 2026-12-18: Jan–Nov 2026 CA gap fill (sources rule)
- Owner shared a coaching institute's merged Uttarakhand monthly compilations (Jan–Nov 2026). They were used ONLY to find events the site had missed (Uttarakhand section only). Owner's rule: never cite Drishti IAS (or any coaching institute) as a source. Source order: government sites (PIB, Lok Bhavan, AIR/DD, state and central portals), then agencies (ANI, PTI, UNI, IANS), then established outlets.
- 32 points added by `scripts/ca-gapfill-2026-01-11.py` (model `manual-backfill`, added `2026-12-18T12:00:00.000Z`), written fresh: Jan 3, Feb 1, Mar 5, Apr 3, May 2, Jun 4, Jul 4, Aug 5, Sep 1, Oct 3, Nov 1.
- Corrections found while checking: Swasth Seema MoU was 15 Jan (not late Jan); Sharda corridor 7 Feb was ₹107 cr Sharda Ghat works (the "₹3,300 cr" figure was not confirmed); e-Swasthya Dham is not new (since 2024), point is about 2026 yatra health set-up; pension transfer was 6 May; minimum wage: ₹13,018 unskilled non-engineering, ₹13,800/₹16,900 are engineering units; litchi export 18 Jun; IP conclave 10 Jun; Lok Samvardhan Parv opened 11 Jul; JWG 20–21 Aug; Sashakt Bahna 24 Aug; trek mapping 18 Sep; STPI facility 22 Oct; Pravasi sammelan held 13 Nov.
- Dropped (no government or agency source found): Hemileccinum mushroom, March GLOF working group (replaced by 27 Aug ANI point), state tribal festival 25 Mar, UCC amendment act April notification, one district one sport draft 21 Apr (replaced by 2 Jul CM sports review), NSA powers to DMs, Lokayukta search committee, elephant radio-collaring, trout export to Nepal, Gori Ganga "13 km belt".
- All 20 Drishti refs on older digest points were removed (every such point had other sources). Drishti is still cited in schemes.ts, exam-facts.ts, polity.ts, news.json, national-ca/2026-12-06 and -13, and four polity pages; not touched yet.
- Monthly PDFs Jan–Nov regenerated. Practice sets not extended.

## Paid PDF store (18 Dec 2026)
- Instamojo store https://pahadpariksha.myinstamojo.com (free Lite plan, KYC done, payouts via Cashfree). 3 digital products, 3 downloads per buyer: SI-Constable 2027 kit ₹149, Uttarakhand GK PYQ bank ₹99, combo ZIP ₹199. Lite allows ONE product image (a second image makes Save fail with "feature not available").
- Links and prices live in `src/data/store.ts`; `src/components/BuyPdf.astro` renders the buy box. Placed on: Police SI and Constable pages, every Hindi chapter (HindiChapter layout), every district/history/geography/polity chapter (their layouts), /pyq/, /pyq/<paper>/, /pyq/hindi/, /gk/uttarakhand-gk-pdf/. Store page /store/ (footer link "PDF Store").
- PDFs are built by `scripts/store/` into gitignored `store-out/` (see scripts/store/README.md). Never commit them. Covers were made in ChatGPT and print the price, so a price change needs new covers too.
- Store homepage/About/FAQ text was rewritten in the Instamojo Builder (pahadpariksha.stores.instamojo.com/builder). FAQ refund rule: no refund after download, except a broken file or one that does not match its description, reported within 7 days.
- 2026-12-19: Buy boxes now show the ChatGPT covers (public/images/store/{kit,pyq,combo}-480/-960.webp, square, from the user's Downloads originals; `img` in src/data/store.ts). Police SI and Constable pages now list all 3 products (kit, PYQ bank, combo). Covers print the price: change a price → new cover too.

## 2026-12-20: Kanishth Sahayak (Advt 78) answer key + content gaps from the paper
- New page `/answer-key/uksssc-junior-assistant-answer-key-2026/` (static, wins over `answer-key/[slug].astro`). Data: `src/data/kanishth-sahayak-2026.ts` (all 140 Series-B questions with options, our answer `a`, confidence `c` h/m/u, `why`, `href`, `pre`). `KEY_B` is built from the data. Page has the key grid, a Series-B score matcher (right/wrong/skipped only; negative marking for Advt 78 not confirmed), the "how much came from our content" box, all questions with search, FAQ, disclaimer pointing to sssc.uk.gov.in.
- Coverage box counts only Uttarakhand GK (56) + General Hindi (14). `pre: true` = the answer was already on the site before 20 Dec (34 of 70). The other 34 facts were added today to the linked pages (sanskriti-janjatiyan, tehri, agriculture, veshbhusha, freedom-struggle, disasters, constitutional bodies, soils-vegetation, parmar, van-report, yojanayen, legislative-assembly, chand, dehradun, ancient, british-rule, shiksha, boliyan, muhavare, shabd-bhandar, vartani). Veshbhusha source #41 (Drishti) replaced with The Pioneer; sources 24-27 there are still Drishti and need replacing.
- Still open: Q7 (who inaugurated Suman Park, unconfirmed, a = -1) and Q118 (Hindi literature: the site has no Hindi sahitya page).
- Exam page `/exams/uksssc-kanishth-sahayak-2026/` now links the key in the header and the notices box.
- PYQ (owner's call, 20 Dec): source-confirmed (`c:'h'`) questions are already in PYQ before the official key: `src/data/pyq/uksssc-kanishth-sahayak-2026.json` (52 UK questions, `by:'UKSSSC'`, `official:false`) and 13 Hindi questions in `pyq-hindi.json` (source has `official:false`). Generated from the data file by a one-off script; PyqPaper got optional `by`/`official`, `pyq/[slug].astro` shows a "not the official key" notice for `official:false`. The paid PYQ book (`scripts/store/pyq_book.py`) skips `official:false` papers.
- When the official key comes: fix `a`/`c` in the data file, update the PYQ JSON answers (and add the m/u questions if confirmed), set `official` to true with keyType/keyUrl/keyDate from sssc.uk.gov.in, and add an `answer-keys.ts` entry only if the marking scheme is known.
- 2026-12-21: Current affairs 20 Dec reviewed by hand (digest.json). Dropped 2 AI points: 413df15d69 (Dehradun district Baini-Bhuli figure, district-level and the first instalment is still "soon"; misspelt बैनी), 558fe03894 (Rishikesh bypass consultancy tender, routine). Rewrote aa1eb816ef (Netra Kumbh 2027: 45 days, 12 Jan to 25 Feb 2027, 1.5 lakh checks, 1 lakh spectacles, 10,000 operations, organised by Saksham, launched 29 Nov at Doon Medical College) and fd19666643 (AI said Rajnath Singh "inaugurated" Sainya Dham; it is only rescheduled: Guniyal village, Dehradun, now 3 Jan 2027, was 27 Dec). Fixed a7d279eb70 (Kochi, Kerala). Added himo20dec26 (Himalayan O2 Tehri Lake Festival season 2, 18–20 Dec, Koti Colony, closing with Governor Dhal Singh Bisen; Acro + SIV championship, SIV won by Rajat Rawat, Om Takawe 2nd; the winner detail is from a Bhaskar headline only). Skipped: PTCUL ₹2,333 cr (already ptcl16dec26), guest-teacher honorarium (already mand15dec26), SASCI ₹2,355 cr (June 2026 news re-run), film-policy feature (no new event), Kirsan Mahotsav, Band mela, Akhar Sahitya Samman, Lower PCS admit card (notices page).

## 2026-12-21: Site audit (links, SEO tags, sources, fact consistency)
- Audit scripts (re-runnable on `dist/`): broken internal links and anchors, orphans, title/description/h1/canonical, coaching sources, inline [n], "work in progress" text, conflicting facts across pages. Result: 0 broken links or anchors; the 3 "orphans" are redirect stubs and the map embed; web stories have 2 h1 by design; facts that look different across pages (literacy 79.63/78.82, Nanda Devi 7,816/7,817, Kumaon Parishad 1916 founding / 1917 first session) are already explained where they appear.
- Coaching sources removed everywhere (pages, schemes.ts, exam-facts.ts, polity.ts, news.json, national-ca, digest.json): about 50 Drishti / Adda247 / Testbook / Vision IAS / StudyIQ / Vajiram citations. Replaced with PIB, Raj Bhavan, UREDA, udd.uk.gov.in, myScheme, escholarship portal, Tribune, ThePrint/ANI, Careers360/PTI, Outlook, Garhwal Post, Ramsar, Wikipedia; dropped where the same entry already had another source. `scripts/fetch-news.mjs` now has a COACHING block (feed URL and publisher name), so these do not come back through the news feed.
- Facts that lost their only source and need a fresh non-coaching one: Silkyara tunnel breakthrough Apr 2025 (uttarkashi), Rishikesh-Karnaprayag T-8 breakthrough Apr 2025 (pauri), BIS seismic code 2025 (zone VI) and its March 2026 rollback (himalaya-formation, disasters, digest item c6b02be2ec), Harela 2025 plantation record (sanskriti), GI law/10-year validity and Haldwani GI gallery (arthvyavastha), Sanskrit villages and Bal Vatika (shiksha), Teelu Rauteli award since 2006 and Pritam Bhartwan academy (veshbhusha), Manaskhand Express (exam-facts), Atal Utkrisht board-change proposal 2023 (schemes note), Mahaparinirvan Diwas item in national-ca 2026-12-06. Matsya Sampada and Gyankosh now cite govtschemes.in (tier 4); upgrade to a GO or news report when found.
- Interlinks added: Group C (Advt 87) page → Kanishth Sahayak answer key and its PYQ page; exams hub and homepage cards → answer key.

## 2026-12-21: Spelling and spacing pass
- Scanned built text, titles and descriptions for Hindi misspellings (list of common wrong forms), space/punctuation errors, repeated words, broken characters, escaped HTML, and English spelling. The site was largely clean.
- Fixed: raw `<a href>` showing as text in the FSI row on /gk/uttarakhand-shiksha/ (table cell now uses set:html); श्रृंखला → शृंखला (7 places); space before comma (3); site-written digest strings मुफ्त/कुमाऊं/परीक्षाएं → मुफ़्त/कुमाऊँ/परीक्षाएँ (10, source headlines left as published); samas "बीच का ‘का’" quoting.
- Left on purpose: exam questions quoted verbatim (PYQ, answer key, Upper PCS analysis), news/notice headlines, deliberate wrong forms in spelling quizzes, abbreviations (डॉ., प्रो., ले. जन.), place names (कोटी कॉलोनी, कोटी बनाल). Style still mixed: ज़िला/जिला (~470 vs ~420) and क्विज़/क्विज; both forms are correct, so not normalised.

## 22 Dec 2026: daily CA fix + weekly CA 14–20 Dec
- digest.json: removed 2 weak points (the vague "₹1 lakh crore investment" claim and the Governor's Tehri adventure-hub remark, whose "18 countries" contradicted 14), added पर्यावरण मित्र ₹600/day (21 Dec) and the national canoe slalom championship at Phoolchatti (7–9 Jan 2027), and added the ₹10,000 women street-vendor incentive to the Baini-Bhuli point.
- national-ca/2026-12-20.json: 9 items + 12 quiz questions + PDF. The 12-13 w01 item now records the President's assent (12 Dec) to the 107th Amendment Act.
- Next week: add the Water Awards ceremony (28 Dec) and the Parliament winter session (21–30 Dec).

## 2026-12-22 (evening): official answer keys + site/SEO audit fixes
- **Official keys.** UKSSSC (Advt 78, sets A–D) and UKPSC Upper PCS 2026 published PROVISIONAL keys on 22 Dec. `kanishth-sahayak-2026.ts` follows Set B (our 20 Dec answers matched 135/140; Q7, 12, 34, 53, 80 changed) and `upper-pcs-2026.ts` follows Series C (54/56 matched; Q76 changed, Q108 deleted). `c: 'd'` = we differed. Objections: JA 23–27 Dec 5 PM, Upper PCS 23–29 Dec. **When the final keys come:** update `KEY_INFO`, `ans`/`a`, `data/pyq/uksssc-kanishth-sahayak-2026.json`, `pyq-hindi.json`, and the word औपबंधिक on both pages and in pyq/series.
- Q12 (first Khel Ratna): the key says Jaspal Rana, The Pioneer (10 Nov 2016) says Gurmeet Singh. The explanation says so; the culture chapter keeps the sourced fact.
- PYQ series: `official` now comes from each paper (`p.official`); before, unofficial JA answers carried the "आधिकारिक कुंजी" badge.
- **Paid PYQ PDF:** only 9 papers (2023–26) use the commission's key; the older ones are our verified answers. Site copy and `scripts/store/pyq_book.py` say this now. TODO (owner): rebuild and re-upload the PDF and combo, and fix the Instamojo listing if it says "official key". Provisional-key papers are skipped by the book script, so the 571 count holds.
- Hindi buy box: जनसंचार और कंप्यूटर is not in the kit, so its box says so (`inKit` in HindiChapter.astro).
- About, disclaimer and privacy pages now mention the paid PDF store, Instamojo and the score calculator.
- `src/data/counts.ts` = single source for chapter/quiz/PYQ counts. Homepage "आगे क्या है" pulls every open application's last date by itself.
- Notices: an admit card whose title has "(dd/mm/yyyy – dd/mm/yyyy)" expires after the second date.
- The URL psc.uk.gov.in/candidate-corner/admitcards returns HTTP 500 when opened directly (it works only from inside the site). Link to pscuk.net.in (Lower PCS admit card) or the UKPSC homepage.
- **SEO:** sitemap `lastmod` = the page's own dateModified (pages without a real date get none); all weekly CA pages noindex and out of the sitemap (monthly ones rank); web stories: og tags, one h1, titles ≤65 chars, linked from each day on /current-affairs/; automatic BreadcrumbList in Base.astro; homepage title in `SITE.homeTitle`; FAQ schema questions are visible on their pages; `localize-images.mjs` serves WebP in <img> (og:image and JSON-LD keep JPEG/PNG).
- PYQ series pages show 30 questions at a time (all stay in the HTML; #hash links still open).
- Not done: replacing Wikipedia / census2011.co.in / GKToday citations (about 45 pages, needs source research) and Google News links (decoding them is not allowed; use the publisher's link when adding by hand).

## 2026-12-22 (night): store refresh (PR #24)
- PYQ book rebuilt: 553 qs, 28 papers, 73 pages (book skips provisional-key papers, e.g. High Court ARO 2025 until its final key). Counts live in `PYQ_BOOK` (src/data/store.ts) — update it after every rebuild. New PDF and combo ZIP uploaded to Instamojo; titles/descriptions there say 553 and "8 recent papers from the final key, older answers checked by us"; refund line matches the FAQ. Product URL slugs still contain "571" (cannot change without breaking links).
- New covers: PYQ = ChatGPT "all UKPSC/UKSSSC exams" cover with post tags (PCS, RO/ARO, VDO/VPDO, पटवारी/लेखपाल, पुलिस SI/कांस्टेबल) + site logo; combo cover patched 571→553. Do NOT put the Uttarakhand/national emblem on covers (State Emblem of India Act).
- /store/ redesigned (Base layout): hero, exam picker cards, product cards, comparison table, steps, FAQ; ItemList/Product/Offer + FAQPage schema, no ratings. "PDF Store" added to main nav. Buy boxes now on all exam pages + JA answer key; BuyPdf's footer link goes to /store/#kaun-si. Quiz/mock results show a PDF offer (kit on police pages, PYQ elsewhere), GA store_click placement=result.

## 2026-12-24: Police constable papers (2025, 2022) + first full 100-question mock
- **Papers.** 2025 = UKSSSC (3 Aug 2025), key = REVISED key of 29 Dec 2025 (last page of the 51-page result PDF; the 5 Aug 2025 key was provisional, and other sites still show it). Series A: 22, 43, 72, 94 deleted, 65 changed A to D, 89 accepts B and C. 2022 = UKPSC, not UKSSSC (exam code PC-21, held 18 Dec 2022), final key 389244101.pdf: 61 and 74 dropped. Question text was read from a third-party transcription; answers are the commissions' final keys only.
- `scripts/pyq-constable-build.py` writes the two timed tests (92 and 95 questions), two PYQ pages (39 and 38 Uttarakhand questions) and 37 Hindi questions in `pyq-hindi.json`. Left out: figure questions (2025 Q32, Q35; 2022 Q51, Q55, Q57), 2025 Q31 (powers unreadable in the transcription) and Q89.
- `scripts/full-mock-1-build.py`: `/mock-test/uksssc-full-mock-1/`, 100 new questions, 20 Hindi / 28 GS + 12 reasoning / 40 Uttarakhand. It stops if a question already exists in a quiz, mock or PYQ file. National GS and reasoning are allowed inside mocks only (owner, 24 Dec); there are still no GS chapters.
- `ExamMock.astro`: new unit `tark` (तर्कशक्ति और गणित). `MockSet` got optional `date` and `origin` (text for self-made tests that are not from chapters).
- The paid PYQ book will pick up both papers at its next rebuild. Until then the store counts (553, 28 papers) stay correct for the PDF on sale.
- Next: SI paper of 12 Jan 2025 and the older constable papers, then full mocks 2 and 3.
- **Pause (24 Dec):** both test players (`ExamMock.astro`, `LpcsMock.astro`) have a रोकें button. It stores the remaining ms as `left` in the saved state, covers the questions and moves `end` forward on resume; time used excludes the pause. A paused test never expires on reload. Same code in both files: change them together.

## 2026-12-24: Police SI paper (held 12 Jan 2025)
- `scripts/pyq-si-build.py` + `si2025_part1.py` / `si2025_part2.py` write `/mock-test/uttarakhand-si-2025-paper-1/` (Hindi 100 + GS 71, 103 min), `/mock-test/uttarakhand-si-2025-paper-2/` (maths 75 + reasoning 43, 71 min), `/pyq/uttarakhand-si-2025/` (28 Uttarakhand questions) and 100 rows in `pyq-hindi.json`.
- Key: UKPSC Amended Answer Key, 28 Feb 2025, series D (4 deleted: 117, 122, 157, 160). It changed 131 to C and 271 to A from the provisional key. The marks list of 29 Aug 2025 shows 5 discarded questions. No later key names the fifth.
- 7 figure questions left out: 269, 271, 273, 276, 277, 278, 291. Fractions and signs were checked against the commission's own paper (series A PDF); the TheExamPillar copy has errors (Q197, 203, 211, 238, 248, 250, 261, 286, 290).
- New unit `ganit` in `ExamMock.astro`. SI page has the official cut-off table (UKPSC, 29 Aug 2025, out of 300).

## 2026-12-24: UKSSSC full mocks 2 and 3
- `scripts/full-mocks-build.py` + `full_mock_2.py` / `full_mock_3.py` write `/mock-test/uksssc-full-mock-2/` and `-3/`: 100 new questions each, 20 Hindi / 28 GS + 12 reasoning / 40 Uttarakhand, 6-7 with matching or statements. The build stops on an exact repeat and prints near-repeats from quizzes, mocks, PYQ and ca-practice.

## 2026-12-24: Site organisation + one Hindi spelling
- Menu order (`NAV` in site.ts): Home, Exams, Mock Tests, Past Papers, GK, Current Affairs, Notices, PDF Store, Search. Quiz left the menu; it is in the footer and in the three-way switch `PracticeTabs.astro` on /mock-test/, /pyq/ and /quiz/. Home is hidden from the phone menu (the logo links home).
- /mock-test/ groups tests by the exam page set in `mock-sets.ts` (`page`). The build stops if a new test has no group. Lower PCS moves below the other exams by itself once the exam is over. /pyq/ lists papers by year (`ISO` dates in pyq-series.ts). /exams/ uses compact link lists.
- Spelling follows the Central Hindi Directorate standard (2024 edition, chd.education.gov.in): absorbed Urdu words have no dot (जिला, फसल, खर्च, कानून). `astro.config.mjs` (`standardSpelling`) strips the dot from क ख ग ज फ in the built files, so source files may use either form. The Hindi chapters, Hindi PYQ and the dialect page keep it. Also: महत्त्व, तत्त्व, शृंखला, चिह्न; Ramsay = रैमज़े in the source.
- Checked 24 Dec against the GNU/LibreOffice Hindi dictionary and a word-frequency list. Verbatim papers and news headlines keep their published spelling.

## 2026-12-24 (evening): content gaps from GSC (checked against the whole site first)
- SI page: new `#physical` (height, chest, events) and `#dastavez`, read from Adv 85 (scanned PDF: p1, p5, p12, annexures 1(क) and 1(ख) on p17-18). PET is qualifying only. **Corrected:** Sub Excise Inspector needs 12th, not graduation; ex-servicemen need 12th for the police posts.
- Constable page: `#dastavez` from Adv 84 p1. Salary was already there.
- New `/exams/ukpsc-ro-aro-2026/`: date from the UKPSC calendar, 2023 pattern and cut-off from Careers360 (UKPSC's syllabus page returned a 500 error). When the 2026 advertisement comes, replace the 2023 pattern and add posts, eligibility, pay, fee and dates.
- Samas list 124 → 135 words, taken from GSC searches. Left out because the answer is disputed or unverified: सपरिवार, कुपुत्र, योगदान, सरासर, मुक्कनयवा.
- Not built: Tax and Revenue Inspector (25 Apr 2027), no searches in GSC yet.

## 2026-12-24 (night): site audit, unfinished chapters, links
- **Wrong answers fixed** in `pyq/lower-pcs-2021-pre.json`: Q61 SC seats 5 → 13, Q63 State Finance Commission मुख्यमंत्री → राज्यपाल; explanations of Q28 and Q73 corrected. Checked against the site's own polity facts, not the commission's key (UKPSC's page was not reachable). The paid PYQ PDF still has the old text: rebuild and re-upload.
- Consistency check over all PYQ, archive, quiz, mock and CA questions (answer option vs explanation): no other mismatch.
- New: `/geography/exam-guide/` (question counts from src/data/pyq at build time), `/geography/map-practice/`, `/polity/revision/` (facts read from the chapter files by `src/lib/chapter-facts.ts`; keep the `const facts = [` one-row-per-line format), and three subject tests from real questions (`scripts/subject-tests-build.py`). Geography 15 and Polity 17 point to those tests through `href`. No "जल्द उपलब्ध" left.
- Links: exam pages, answer keys, calendar, CA archive and chapters in `related.ts`; RO papers link to the RO/ARO page; home page has RO/ARO.
- District titles, descriptions and FAQ answer "कब बना" (GSC searches).
- GSC "Not found": /hi/en and /960px- are strings Google guessed, not links on the site.
- PageSpeed (mobile, 24 Dec, 9 page types): 99–100 performance, 100 for the rest. Store covers now have a 640px size (make it with every new cover), logo is WebP, geography hub thumbnails are 320px.
- Accessibility: axe run over all 295 indexable pages, contrast and ARIA issues fixed. Text on white needs #64748b or darker (not #94a3b8), green text #15803d (not #16a34a), white text on orange needs #b45309.

### 24 Dec 2026: exam page hero photos
SI, constable, snatak-star and RO/ARO heroes use `src/components/HeroPhoto.astro` + `public/images/exam-hero/` (built by `scripts/exam-hero/build.py <folder>`). Photos are AI-generated (Canva design DAHepTlm_II), fictional people, no emblems; keep the AI label on the hero. Built from the 1920x1080 JPG export (files named si, constable, group-c, ro-aro).

### 24 Dec 2026: official-source cross-check
All exam pages compared with sssc.uk.gov.in, ukssscrecruitment.in and psc.uk.gov.in (PDFs read in the browser). Adverts 84, 85, 87, UKPSC calendar (letter 128) and both answer-key objection windows matched. Added: Advt 79 exam 17 Jan 2027 (notice 2091), Advt 86 corrections 11-13 Jan and exam 2 May 2027, UKSSSC exam table on /exams/ (`SSSC_EXAMS`), `CONFIRMED` dates in calendar.ts (add a UKPSC date there when its admit card is out). Still open at the commission: new date for Advt 80, any date for Advt 81, syllabus for 84 and 85.

### 24 Dec 2026: "उत्तराखंड 2026" free sample
`/current-affairs/uttarakhand-2026/` + `public/pdf/uttarakhand-2026-20-khabar-50-fact.pdf`: 20 topics and 50 facts, free. Built by `scripts/ca200/build.py` from `sample20.py`, page data in `src/data/ca2026-sample.json` (regenerate it when sample20.py changes). The paid 200-topic book (January 2027, same layout) must keep its content OUT of this public repo. 132nd Amendment Bill is law since 12 Dec 2026 as the 107th Amendment Act: polity and varsh pages corrected.

- 2026-12-25: Current affairs 24 Dec reviewed by hand (digest.json). The AI edition had 1 point (18da249331, PMGSY): rewritten with phase IV, cost and length, and unrelated refs removed. Added satpuli24dec26, film24dec26 (first Uttarakhand Film Awards; Amar Ujala and News Nation say Wednesday, but the PTI schedule and Prashant News say Thursday 24 Dec, so 24 is used), juna24dec26 (sources differ on pole height, 52 haath or 52 gaj, so it is left out), swachh24dec26 (ranks from a Jagran report), badoni24dec26, and mandor22dec26 under 22 Dec, the day of the minister's announcement. Skipped: party lists and politics, ₹969.92 cr sanctions (routine), district-level items, UTC mechanic court order.
- 2026-12-27: Current affairs 23-26 Dec reviewed by hand (digest.json). Dropped 6: Mana-Bamani sewer (only a survey instruction), Rs 113.28 cr sanctions, Bairagi thana, Kapkot school, Nainital postal franchise, duplicate Bhojanmata (GO date moved into mand15dec26). Rewrote 4: Haridwar spur trial, World Bank water loan talks (loan is about Rs 1,280 cr, not 1,600), Pragati Dangi, Kumbh wildlife plan. Added 3: census review, Mussoorie Winter Line Carnival, Purnagiri yatra year-round. Skipped until details are found: special UTET, State Youth Festival.
- 2026-12-28: Current affairs 27 Dec reviewed by hand (digest.json). Dropped 5 AI points: Champawat Rs 1,600 cr (duplicate of champawat1640), permit rules (duplicate of pap22dec26), Rishikesh-Karnaprayag trial June 2028 (old target, already known in Sept, and rkrail23dec26 covers the project), junior ice skating medals (AI placed the Dehradun rink in Raipur, Chhattisgarh), private chess event. Rewrote 7fc3484e0e (Kumbh mela area notified, 1938 Act), a6b3b5a1ba (Nainital Winter Carnival) and 630a698b93 (Paithani Rahu temple, moved to 23 Dec, its real date). Added mkb27dec26 (Mann Ki Baat 141), bburban27dec26 (Rs 20,000 for urban SHG women), yuva26dec26 (State Youth Festival).
- 2026-12-29: Current affairs 28 Dec reviewed by hand (digest.json). Dropped 4 AI points: Baini-Bhuli 30 Dec (duplicate of bainibhuli23dec26), Haldwani 51 schemes (duplicate of a6b3b5a1ba, wrong town, and it called the whole Rs 116 cr a lokarpan), Kanalichhina ground (district level), Pithoragarh horticulture hub (Union minister at an election rally, no scheme; AI credited the state). Rewrote bfdfe1431f (Ichari dam, joint 3rd in dam safety, per PIB), 247cee7084 (Gaula plan: approved in principle, not started), 9e9e977ded (Eurasian siskin; AI put Kedarghati in Chamoli) and cabe0740d0 (Haldwani-Nainital ropeway, moved to 27 Dec, its real date, survey stage only). Added champawatjal28dec26 and kcbaba28dec26. For the 29 Dec edition: President opens Rashtrapati Udyan (132 acres), Dehradun.
- 2026-12-30: Current affairs 29 Dec reviewed by hand (digest.json). The AI edition had 1 point (756e9d1206, Rashtrapati Udyan): moved from 28 to 29 Dec, its real date, and rewritten from PIB. The AI missed the whole cabinet meeting (27 proposals). Added 8: neeti29dec26, ganna29dec26, s4c29dec26, upnl29dec26, nyayik29dec26, sheet29dec26, akhada29dec26, teer29dec26. Left out: Niti valley avalanche (no damage), Dehradun athletics meet (one local source), Gairsain Ramganga dam (rally speech), avalanche alerts, transfers. Check on 30 Dec: Baini-Bhuli first instalment.

## 2026-12-25: UKPSC crawl and UKSSSC bot fix
- UKPSC: all six candidate-corner sections, homepage ticker and exam calendar read in the browser. Nothing newer than 24 Dec (Assistant Professor interview), all already on the site. Calendar PDF unchanged (1795763678.pdf).
- UKSSSC bot bug: `SKIP` in `scripts/notice-lib.mjs` had a bare "फोटो", which also matched फोटोग्राफर and silently dropped the 17 Dec notice (Advt 74 document verification on 23 Dec). Now only photo galleries are skipped, and `fetch-notices.mjs` logs every skipped title. The missed notice was added by hand with the bot's own id, so the bot does not post it again.
- Inner UKSSSC pages (recruitment, results, admit card, answer keys) hold nothing that the homepage lists miss. UKSSSC portal: adverts 84 to 87, dates unchanged.

## 2026-12-26: UKPSC and UKSSSC crawl
- Both sites, the UKSSSC portal and all candidate sections read in the browser. No new notice since 24 Dec; adverts 84 to 87, the UKPSC calendar and exam dates match the site.
- Notices page cleaned through `notice-overrides.json`: finished interviews, verifications and typing tests hidden, dates added from the PDFs (Lecturer Hindi verification 29-30 Dec, Assistant Professor interview is only for two Chemistry petitioners). The PA High Court admit card now stays till its exam on 6 Jan (it would have dropped off on 2 Jan).
- `src/lib/notices.ts`: a "(dd/mm/yyyy – dd/mm/yyyy)" window in a title now ends every notice, not only admit cards.
- Rechecked as still not issued: syllabus for 84 and 85, SI physical date, RO/ARO 2026 advertisement.
- When adding a notice by hand, open the PDF and set `until` or `examDate` at the same time.

## 2026-12-27: Lower PCS 2026 prelims answer key, Set C (exam day)
- `/answer-key/lower-pcs-2026/` now has all 150 Set C questions, answers, explanations and tiered sources. Data: `src/data/lower-pcs-2026-key.ts`; UI: `src/components/LpcsPaper.astro` (rendered by `answer-key/[slug].astro`). `KEY_C` feeds the tap-your-answers calculator with `keyStatus: 'expected'`. '?' in a key = no answer yet, never counted.
- Under review: Q17 (Ibbotson incident names, no source has the four names). (Settled 2 Jan 2027: Q37 is D, see the end.) Q37 (ONORC rank) was C: one secondary 2025 compilation says fifth, check the DES Economic Survey 2025-26 PDFs; Q62 (Anasagar lake) is C, disputed. Probable only: Q10, 12, 35, 46, 50, 71, 143.
- Reasoning figures are redrawn as SVG. Never publish the photos: the pages carry the booklet serial number.
- When UKPSC's key comes: fix `a`/`c`, set `keyStatus: 'provisional'` and `keyUrl` in answer-keys.ts, add keys for sets A, B, D, and change the "unofficial" wording on the page, homepage card, /exams/ and the Lower PCS page.
- Coverage box done (`#hamari-taiyari`): `pre: 1` = answer on the site before the exam (checked against commit 86e3b1a), `pre: 2` = solvable by eliminating options. 27/45 Uttarakhand, 5/5 computer, 35/150 overall, 7 by elimination. Never set `pre` for facts added after the exam. The missing facts are now in the chapters (list: `added` in LpcsPaper.astro). Q37 ONORC rank has no source, so nothing was added.
- Not done yet: PYQ JSON for the 45 Uttarakhand questions. 
- Site-wide strip: `src/data/site-notice.ts` (text, link, dates 27 Dec to 10 Jan) shown by `SiteNotice.astro` in Base with both keys (Lower PCS, Kanishth Sahayak); each key is left out on its own pages, and the strip is off on mock tests. When the official key comes, change text, tag and id there. `"done": true` in exam-dates.json switches an exam's pages to after-exam mode the same day.
- `/exams/lower-pcs-2026/` is now an after-exam page: hub (key, score, analysis), what happens next, mains pattern, chapters.
- Analysis page live: `/exams/lower-pcs-2026-prelims-analysis/` (level by section, 2021/2024/2026 comparison of indirect questions, what to expect, next UKPSC dates). Counts are computed from the data; the level is our own opinion and says so. The old template and `src/data/lower-pcs-2026.ts` were deleted. No cut-off estimate until enough scores are in.

### 27 Dec 2026: UKSSSC and UKPSC sections
- New hubs `/exams/uksssc/` and `/exams/ukpsc/` (`src/components/CommissionHub.astro`); `/exams/` shows both. No existing URL, title or description changed. All content sits in `src/data/commissions.ts`; dates come from `lib/calendar.ts`, so past exams drop off at the nightly build. `answers` are written by hand: update them when a physical or exam date is announced.
- Hub headers and exam cards reuse the AI photos of `public/images/exam-hero/`; keep the "चित्र AI से बना है" caption. A card without a photo shows its `tag` in letters.
- Card photos `ja-m`, `lower-pcs-m`, `upper-pcs-m`: made in Gemini on 27 Dec 2026, fictional people, no emblems.
- Exam pages have the commission in the breadcrumb (visible and schema). The full UKSSSC and UKPSC date tables moved from `/exams/` to the hubs (`#tithiyan`); old anchors on `/exams/` still work.
- Advt 79 (17 Jan 2027) has no page on purpose: the paper is commerce and accountancy only (Adv_79.pdf, appendix 1), no Uttarakhand GK.
- One chapter count for the whole site: `COUNTS.chapters`. District pages are counted apart.
- GSC, 28 Nov to 25 Dec: 1,060 clicks, 85.4K impressions, CTR 1.2%, position 7.

## 2026-12-28: card after a free PDF download
- `src/components/DownloadOffer.astro`: a small card slides up about a second after a free PDF download starts and shows one matching paid PDF. It never blocks the download, and closing or clicking it hides it for 7 days on that device (localStorage `pp_dlo_<item>`). Live only on `/mock-test/uksssc-group-c-mock-2027/` (mock pack); it hides when the online test starts.
- GA4: `offer_view`, `offer_close`, and `store_click` with `placement: download_card`. `store_click` now also sends the ₹99 value for the mock pack.
- Review after two weeks (about 11 Jan 2027) before adding it to other downloads.

## 2026-12-29: Keywords for the store and the mock test hub
- "uksssc mock test" (free, take a test) belongs to `/mock-test/`; "uksssc mock test pdf" and "uttarakhand gk pdf" belong to `/store/`. Do not aim both pages at the same keyword. Google already showed /store/ at about position 8 for "uttarakhand gk pdf".
- New titles, descriptions, H1 and H2 on both pages, two new FAQ on the store, one on the hub, links between free tests and the paid pack, return policy in the Offer schema (matches the FAQ: no refund after download).
- Baseline, GSC last 28 days: /store/ 7 queries, 0 clicks; "uksssc mock test in hindi" 1 impression, position 6 (/mock-test/). Check again about 26 Jan 2027. The domain move on 11 Jan 2027 will disturb positions for a while.
- /store/ comparison table: class `keep` stops Base.astro from stacking it on phones. Keep every cell to one short value (`compare` in the page) so all four PDFs fit at 320px. Prices and buy buttons are its last row.

## 2026-12-29: UKPSC and UKSSSC check
- UKPSC (built-in browser on the owner's PC, all candidate-corner sections and the calendar): one new notice, Lower PCS 2026 stage 1 objections on question structure (28 Dec). Series A paper goes online 30 Dec, free objections till 5 Jan 2027 23:59, key comes in stage 2 with a separate notice. Added to notices.json (lss26obj2812), calendar.ts, the Lower PCS page (steps + FAQ) and its answer-key page. TODO after 30 Dec: compare the official series A paper with our Set C text.
- UKSSSC homepage: nothing new since 24 Dec.
- Firecrawl with location IN opens the psc.uk.gov.in homepage (announcement titles and dates), but its inner pages and PDFs fail. In the built-in browser, open the homepage, then `fetch('/candidate-corner/answerkey')` from the page gives the full table with PDF links.

## 2026-12-31: "करेंट अफेयर्स 2026" book (200 topics) on sale

- Instamojo: book ₹79 (`/product/uttarakhand-current-affairs-2026`, product 7773798) and combo with PYQ bank ₹149 (`…-pyq-combo`, 7773797), 3 downloads each. Files are not in the repo.
- Site: `ca` and `cacombo` in `src/data/store.ts`; buy boxes on home, /current-affairs/ (and week/month pages), the free 20-topic page, exam pages; /store/ title and H1 now lead with the book.
- Keywords: "uttarakhand current affairs 2026 book pdf" belongs to /store/; the free sample keeps /current-affairs/uttarakhand-2026/.
- 2027-01-01: Current affairs 30–31 Dec reviewed by hand (digest.json). Dropped: गन्ना मूल्य, जैव ऊर्जा नीति (both already in 29 Dec), ₹20,000 योजना (same as बैणी-भुली), CM-NAMAN (election pledge), बजरंग सेतु (speculation), द्वाराहाट, पाबो, चम्पावत सड़कें (local/political). Rewritten: बैणी-भुली, नारकोटिक्स थाना (moved to 29 Dec cabinet), होमगार्ड, PM-SETU (discussed, not approved), मुख्य न्यायाधीश, कुंभ, गंगा एक्सप्रेसवे, टनल-14 (moved to 27 Nov). Added: नशामुक्त उत्तराखंड अभियान (30 Dec).

## 2027-01-01: UKPSC and UKSSSC check
- UKSSSC homepage (Firecrawl): every PDF listed is already in notices.json.
- UKPSC: two adverts of 31 Dec added (RO/ARO 2026, 74 posts, A-1/E-3/DR(RO/ARO)/2026; State Election Commission RO), both close 20 Jan 2027. RO/ARO page rewritten from the advert (PDF readable by Firecrawl). The SEC advert PDF was not read, only the dates from the recruitment table.
- Fixed: calendar.ts labelled every recruitments.json entry as UKSSSC; it now uses `source`.

- 2027-01-01: RO/ARO syllabus added on /exams/ukpsc-ro-aro-2026/ (no separate page) from advert 818758625.pdf. Marks split of Hindi paper Q3 (correspondence) is unreadable in extraction, so not shown.
- 2027-01-01: RO/ARO page rebuilt like the police pages. Syllabus-to-chapter map lives in src/data/ro-aro-2026.ts (read from the advert PDF pages, 10 prelims units; Hindi Q3 is 15+15+15). Topics with no chapter say so: when a chapter is added, add its link there. Dates come from exam-dates.json entry ROARO.
- 2027-01-01: Himanshu set the scope: **prelims only, nothing for mains, and no national GK.** Mains and skill-test details on exam pages are short reference only, without lessons. Added for RO/ARO prelims: MS Access (office-automation #access), cooperatives (uttarakhand-arthvyavastha #sahkarita), dadwar (land-revenue-system #dadwar, thin sourcing).
- 2027-01-01: two UKPSC RO adverts compared on the RO/ARO page (#nirvachan). channel-scheduled.mjs can now send a photo (`photo`: repo path).

- 2027-01-01: `/computer/cyber-security/` expanded (same URL): 7 fraud patterns (#thagi), what to do after a fraud (#golden), BNS sections (#bns), I4C platforms, Uttarakhand (#uttarakhand: S4C, Hotspot 2.0, ITDA attack), IT/media/space (#prodyogiki), quiz 22. Website count in the 2024 attack differs by source (186 to 192), so the page says "180 से ज़्यादा". Update S4C once the government order is out.
- 2027-01-01: home page: open applications lead the exam chips (gold, automatic from exam-dates.json) and have their own list under नई सूचनाएँ; form-correction dates show after closing; quiz counts are computed, not chapters x 15. New form with its own page: add it to `OWN` and `allPaths` in index.astro.
- 2027-01-01: RO/ARO syllabus depth audit (units 6 to 10 against the English advert text, PDF pages 33-34). New sections: sanskriti #lok-vishwas #riti #smarak #kadam, freedom-struggle #samaj-sudhar, vibhutiyan #sena-yogdan, arthvyavastha #manav #niyojan, panchayati-raj #samudayik, administrative-structure #sevaen (expanded), resources #jadi (expanded), disasters #doorasth, yojanayen #samaj-kalyan. To update: Sainya Dham line (vibhutiyan) after the 3 Jan 2027 inauguration. डडवार stays short: only one reliable source found.

## 1 Jan 2027: past questions woven into chapters
- Done: polity/land-revenue-system (sample, approved by Himanshu). Rules are in scripts/tone/README.md. gk/uttarakhand-arthvyavastha (1 Jan 2027). Himanshu approved doing the whole syllabus this way. Next: veshbhusha-vadya-sahitya.
- 1 Jan 2027: the pass over the remaining chapters is done (Himanshu: "do all chapters"). About 30 chapters changed. Check gaps any time with `python3 scripts/tone/pyq_gaps.py [page path]` after a build. It over-reports: spelling variants and "which is NOT" questions show as gaps.
- Left in the end list on purpose: one-off figures for one old year (arthvyavastha) and old current affairs (varsh-2025-26), and /polity/ hub questions.
- Many of the added facts rest on the commission's final key or our answer note, without a separate source in the page's list. Strengthen first: ट्रेल के 7 बंदोबस्त, जोगामल्ल शाह, मिझारी, गंगोलीहाट-सुजानदेव, पाला बिसाऊ-कठैत, सिरोली अभिलेख, थारू विवाह के शब्द.
- Keys that differ from books, shown in boxes: पगरी/पुंगड़ी, ज़मींदारी 2021, पहली औद्योगिक नीति 2001/2003, जेल जाने वाली पहली महिला (बिशनी देवी/कुंती वर्मा).
- 1 Jan 2027: **answer rule** (also in CLAUDE.md): government source wins over a commission key; if government sources are silent or disagree, the latest final UKPSC or UKSSSC key. Applied so far: first industrial policy 2001, ज़मींदारी Act adopted 2001, बिशनी देवी साह first woman jailed. New question field `gov` in `src/data/pyq`. बिशनी देवी rests on dates: arrested December 1930 (Jagran, Amar Ujala), कुंती वर्मा and her group January 1931 (Kafal Tree). (1 Jan 2027: reasons written for 42 history and culture PYQ answers; 11 still say "इसका अलग स्रोत हमें अभी नहीं मिला", search that line to find them. Economy, schemes, polity, geography and the rest followed the same day, 76 more. The Economic Survey PDFs on des.uk.gov.in use an old Hindi font and OCR returns rubbish, so those figures are marked with their year, not as verified.) Searched PIB on 1 Jan 2027: it honours बिशनी देवी, and no PIB page naming कुंती वर्मा was found. Useful government books: Almora Gazetteer 1911 and Naini Tal Gazetteer 1904 on indica.akshara.ink.
- Still without a government source: जोगामल्ल शाह, गंगोलीहाट-सुजानदेव, पाला बिसाऊ-कठैत, सिरोली अभिलेख, थारू विवाह के शब्द, पगरी (state university book only).
- 9 Jan reel ready, waiting for approval: `social/lists/bahuguna-7.json`.

## 1 Jan 2027: chapter depth
- Made deeper (new sections, 5 more quiz questions each): legislative-assembly, urban-local-bodies, judiciary, elections-parties, panchayati-raj, special-laws.
- Mains-style block removed from `ChapterEnd.astro` (28 chapters). The `analytical` prop is ignored.
- gk pariyojanayen: done (1,000 table words to a full story chapter, 21 quiz questions). Leftover mains mentions removed from chapters.
- Also deepened 1 Jan: gk van-report, pratham-sansthan-niti, districts champawat and bageshwar, population-settlement. That finishes the thin list from the first audit. ISFR 2025 not released as of 1 Jan 2027. Next step: run the depth audit again.
- Checked 1 Jan 2027: Freedom of Religion (Amendment) Bill 2025 returned Dec 2025 and absent from the March and October 2026 bill lists (April session had no legislative work), so the 2022 punishment stands. Dehradun and Clement Town cantonments not merged, boards still issuing bye-laws in Aug and Oct 2026. Recheck both after the next Vidhan Sabha session.

## 1 Jan 2027: full-site audit
- Checked all 346 pages: links, anchors, ids, titles, quiz counts, phone overflow, script errors. Clean.
- Fixed: quiz options are now mixed at build time in `Quiz.astro` (52% of right answers sat at B, 4% at D). Kishau dam 232.6 m everywhere (PIB Sept 2026), Tehri lake 44 sq km (THDC), stale quiz counts, Geography hub text, missing menu entry in parmar-dynasty, new sections linked from the RO/ARO syllabus map.
- Thin against the RO/ARO 2026 syllabus (words in the linked section), fill in this order: Tibet trade 129, tourism 182, minerals 206, dadwar 46 and chakbandi 143, herbs 254, irrigation 275, revenue police 239, state services 290, mandis 337, cooperatives 330, folk belief 118 and folk literature forms 78.

## 1 Jan 2027 (evening): nine thin RO/ARO topics filled
- Tibet trade and cooperatives (`gk/uttarakhand-arthvyavastha`), tourism, minerals, herbs (`geography/resources-industries`), irrigation and mandis (`geography/agriculture-land-use`), dadwar, chakbandi, revenue police (`polity/land-revenue-system`), services (`polity/administrative-structure`), folk beliefs (`gk/uttarakhand-sanskriti-janjatiyan`), folk literature (`gk/uttarakhand-boliyan`). 29 quiz questions added.
- `.asked` links use the question's position on the page (`#q1`..), not the paper's question number. Check after every build.
- Recheck later: remaining 2,440 revenue-police villages (proposal, Sept 2026), Uttarakhand Irrigation and Drainage Bill 2026 (cabinet, Oct 2026), CAP Selaqui renamed PARDI (cabinet, May 2026, one newspaper source).

## 1 Jan 2027: sources for past answers
- 19 past-question answers had no separate source. 14 now have one: field `src: { s, u }` in `src/data/pyq/*.json`, shown under the explanation. All 14 agree with the commission's key.
- Still key only: draftsman 111 (Pant took part in 1940, but "who started it in Kumaon" is unproven), dso 40 (Bhabar trust fund 1906), lower-pcs 65 (samiti at Haldwani), kanishth-sahayak 2026 Q7 (Suman park), constable 2025 Q73 (Gangolihat and Sujandev). Only exam sites repeat them.

## 1 Jan 2027: Chief Ministers chapter deepened
- `polity/chief-minister-council-of-ministers`: new `#parichay` (all ten, one by one), six by-election cases, March 2026 portfolios, quiz 12 to 18.
- Corrected site-wide: Harish Rawat did not take oath three times (the government was restored on 11 May 2016). Tiwari is the only CM to complete five years in one Assembly; Dhami completed five continuous years on 4 July 2026 across two.
- Recheck after the 2027 Assembly election: current CM, ministers, portfolios, "longest" and "only" claims.

## 1 Jan 2027: Governor and Vidhan Sabha chapters checked
- Gurmit Singh's last day is 19 Oct 2026 everywhere (some pages said 18). Sixth State Finance Commission: formed January 2025, report 31 March 2026.
- State universities are 12 now: Uttarakhand State Sports University, Gaulapar (Act 12 of 2025) is the newest. Lok Bhavan's own list still showed 11 when last read.
- Vidhan Sabha page: added deputy speakers and leaders of opposition.
- Justice Sudhir Singh notified as Chief Justice on 31 Dec 2026. **When he takes oath**, update `OFFICE` in `src/data/polity.ts`, `judiciary.astro` and the year-review page.

## 1 Jan 2027: High Court and Elections chapters checked
- High Court: civil judge practice rule (SC, 21 Aug 2026), combined 7 years for district judge (Oct 2025), Lamachaur land identified but no forest clearance, Lokayukta status to Oct 2026.
- Elections: Rajya Sabha notification was 29 Sept 2026 (page said 22). Added Dinesh Arya, the three sitting members, voter totals and candidate spending limits.
- **Update due:** final electoral roll on 4 Jan 2027; election dates when the ECI announces them (no announcement found on 1 Jan 2027); results after that.

## 1 Jan 2027: Panchayati Raj and municipal bodies chapters updated
- Names rule (Himanshu, corrected same day): DO include current officers (State Election Commissioner etc.), firsts, and people who matter in history or did something very important. Skip other names. All seven State Election Commissioners are on the Panchayati Raj page (source sec.uk.gov.in).
- Panchayati Raj: new sections #sanshodhan-2025 (Act 19 of 2025) and #gramg (VB-G RAM G), exact education rule (s. 8), Sixth SFC shares, 16th FC grants. Quiz 20.
- Urban: new section #naye-niyam (Act 06 of 2025, Solid Waste Rules 2026, slum relief till 2027), DPC Act 2007, Sixth SFC shares. Quiz 20.
- Recheck: slum relief ends 2027; local bodies' share for 2027-28 (report says 13%).

## 1 Jan 2027: rest of the polity section checked
- special-laws: #naye-2026 (Devbhoomi Parivar Act, Jan Vishwas Act, UCC amendment Act). October 2026 bills are shown as bills: no confirmed assent found. RECHECK assent.
- constitutional-statutory-bodies: child rights commission chair is Venu Agrahari Dhingra (13 Nov 2026), UDMA (DM Amendment Act 2025, s. 41A).
- contemporary-governance, centre-state-relations: MGNREGA wording updated after VB-G RAM G. legislative-process-budget: 132nd Bill / 107th Amendment Act as the Art. 368(2) example. political-evolution: revenue police count. administrative-structure: first woman DGP.
- land-revenue-system and state-formation: read for dated lines, nothing to change.
- Revision page skips facts rows built from OFFICE on purpose, so names there never go stale. Keep a name in its own facts row.

## 1 Jan 2027: economy section checked
- arthvyavastha: SDG 2023-24 (joint first, 79), #ifi (Investment Friendliness Index 2026), solar 1,027.87 MW (old 861 MW was a different count), Tehri 2,400 MW complete, Char Dham 2026 total, FRBM amendment Bill, 25 new GI candidates. Quiz 30.
- budget: supplementary budget presented 27 October, PASSED 28 October 2026. PRS counts the deficit as 3.7% of GSDP. Salary head excludes DA.
- schemes: Baini-Bhuli launched 30 Dec 2026, Devbhoomi Parivar Act, farm fencing policy card. agriculture: irrigation Bill passed, cane price 2026-27.
- RECHECK: assent to FRBM and irrigation Bills, 21st livestock census state figures, Economic Survey and Budget 2027-28, GSDP on the 2022-23 base, farm fencing subsidy rate.

## 1 Jan 2027: /gk/ hub rebuilt
- Order: district map, five subjects ranked by PYQ count (from pyq-series), facts in tabs with a hide-answers button, three live questions, exam paths (RO/ARO first), districts, maps, revision, latest, FAQ.
- "अभी कौन किस पद पर" is built from OFFICE in polity.ts, so it updates itself. Neighbouring states are Himachal and UP only, never Haryana.

## 1 Jan 2027: geography section checked
- disasters: 1,792 empty villages = 1,034 (Census 2011) + 758 after it. Added Mana avalanche, Tharali/Dehradun/Nandanagar 2025, 2025 and 2026 monsoon toll. Quiz 13. glaciers: Vasudhara Tal early-warning system. Quiz 11.
- biodiversity: leopards 652, wildlife attack deaths, tiger estimate 2026 report due 2027. resources: Bajrang Setu. climate: 2025 rain. soils: ten-year fire count.
- RECHECK: tiger estimate 2026, ISFR 2025, Census 2027 first figures, Bajrang Setu inauguration, Silkyara tunnel, 2026 season rainfall for the state, 21st livestock census.
- Base.astro now sets --hdr on every page (sticky bars and scroll offsets).
- 2027-01-02: Current affairs 1 Jan reviewed by hand (digest.json). Dropped: CM-NAMAN (election pledge, second time), Saryu lift power house, Tanakpur e-rickshaws, Tehri taekwondo (district level; AI put Tehri in Dehradun district), contract staff rules (duplicate of upnl29dec26). Rewrote: Nanda Gaura (Rs 180.18 cr of the Rs 394.22 cr), medical faculty. Added: aayukt31dec26 (both divisional commissioners changed), fencing31dec26, aamkhark1jan27.

## 2 Jan 2027: history and culture section checked
- All 17 pages read for dated and checkable lines. Corrected: P.C. Joshi was CPI general secretary 1935-47, not in 1952. Kirti Shah got CSI in Jan 1899 and KCSI in Jan 1903 (Gazette), not CIE 1898 / KCSI 1901 as in the UOU book. Almora Akhbar had closed before Shakti began on 15 Oct 1918.
- Added: Rampur Tiraha fake-arms verdict (30 June 2026), Kurur Badi Jat 2026 vs Nauti Raj Jat 2027, Ardh Kumbh 2027 (11 baths, 4 Amrit Snan, 15 March added), Koshyari Padma Bhushan 2026, B.C. Khanduri card, Sahitya Bhushan 2025 (Jiten Thakur), Lakshya Sen Asian Games team bronze, Kumaoni speakers 2011 (20,81,057).
- RECHECK: Sainya Dham inauguration after 3 Jan 2027, Raj Jat 2027 dates, 39th National Games dates, Padma awards on 25 Jan 2027.

## 2027-01-02: audit fixes (branch audit-fixes-jan-2027)
- Police mocks: constable 2 and 3, SI 2 and 3 (`scripts/police-mocks-build.py`, 240 unused questions from the chapter quizzes, none repeated from another mock).
- "Checked on" dates for the police syllabus and the graduate form live in `src/data/checked.ts`. Check the official site, then change the date there.
- Google News redirect links no longer appear on any page: `publicRefs()` in `src/lib/digest.ts` shows the publisher's own link, or the publisher's name without a link. 12 points got publisher links by hand. To add one, put the article URL in that point's `refs` in digest.json.
- Homepage line is "सारी पढ़ाई मुफ़्त" (PDFs are paid). Author page rewritten: background, source order, how to report an error.

## 2027-01-02 (evening): competitor sources removed, facts corrected
- Himanshu: no competitor source anywhere on the site; official sources, PIB, ANI/PTI or national press only. All GKToday, AffairsCloud, govtschemes.in, Utkarsh, Samveg, Devbhoomi Darshan, uttarakhandhub, myexamdata, Bharat Notes, Chronicle India, SSBCrack and Manorama Yearbook links are gone. `scripts/check-sources.mjs` (first build step) fails on any new one in pages or data; `COMPETITOR` in `src/lib/digest.ts` hides them from the daily news; `COACHING` in `scripts/fetch-news.mjs` stops them at the feed. Keep the three lists in step.
- Gram panchayats: 7,817 (LGD report opened 2 Jan 2027) everywhere. 7,499 = 2025 pradhan posts in 12 districts. 7,485 (SEC) and 7,950 (state portal) are explained on the panchayati-raj page only.
- Silkyara: about 20 km, Dharasu to Yamunotri (PIB, Cabinet, 20 Feb 2018). 25-26 km in the press = the 25.6 km of old road it replaces.
- Van panchayats: 11,217 and 4,52,644.29 ha (Uttarakhand Forest Department document filed in the NGT). Gomukh: about 3,950 m.
- Full-literacy cabinet decision: 18 June 2026 (PTI), not 19. Bagadtoli: first village in the country (census director, ETV Bharat). Baini-Bhuli announcement: 17 Nov (DD News). Himalaya Diwas: The Hindu reported the declaration on 10 Sep 2014; PIB says 2015; both are on the page.
- District census figures (population, sex ratio, literacy) for all 13 districts were matched with the Census of India PCA table, catalog/6191, which replaced census2011.co.in.
- Still on Wikipedia, needs page-by-page checking: 12 district pages, vibhutiyan, shiksha, a few in exam-facts.ts, lower-pcs-2026-key.ts, schemes.ts (Lakhwar), veshbhusha, biodiversity, chand and parmar pages, national-ca weeks 20 and 27 Dec.
- Lower PCS 2026 series A paper: the commission shows it only after candidate login (pscuk.net.in, roll number and date of birth), so the comparison with our Set C text needs Himanshu. Objections close 5 Jan 2027, 23:59.
- X asked for a phone QR check on the owner's account, so no X feed was read.

### 2 Jan 2027: Economic Survey 2025-26 check
- Read in Chrome with pdf.js. Text is Kruti Dev, so search with its key spellings (वन पंचायत = `ou iapk;r`). Chapters 20-27 are image-only and were not read.
- Lower PCS 2026 Set C Q37 is D (sixth, page 103), not C. Q35 confirmed D (chapter 1). UKPSC lifted both lines from this survey: check it first for state economy questions.
- Van panchayats 11,217 confirmed. vanpanchayat.in hosts a "Panchayati Van Niyamavali, 2026" that replaces the 2005 rules, but it is a draft (no number or date). Do not publish it until it is notified in the gazette.

## 2 Jan 2027: whole-site language and fact clean-up

- Common spellings are fixed at build time by the `WORDS` map in `astro.config.mjs` (for example उत्तराखण्ड to उत्तराखंड). It skips past papers, answer keys, mock tests, exam pages, notices and the Hindi section, which keep the original spelling. Add new pairs there.
- Spelling questions in `src/data/mock` contain wrong spellings on purpose. Never run a find-and-replace over their options.
- Single values now used everywhere: Garhwal division 1969, Almora capital 1563, 968 glaciers (GSI), 1991-2001 growth 20.41%, Act 29 of 2000 assented 25 August 2000, 54 papers and 1,512 questions (34 recent full papers in `/pyq/`).
