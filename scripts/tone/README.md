# Site tone: textbook flow, teacher's voice

Himanshu approved this on 25 Dec 2026 (model: NCERT Class 12 history, but simpler) and gave the go for the **whole site**. The model pages are `history/gorkha-rule`, `history/british-rule` and `history/freedom-struggle`: read one before rewriting another.

## The rules
1. One connected account. No clipped notes, no fact told twice (story first, then bullets repeating it).
2. Give the reason, not only who and when: क्योंकि, इसलिए, लेकिन, इस तरह.
3. Sentences of about 12 to 16 words, none over 26. Always आप, and देखिए or पढ़िए, never देखें or तुम.
4. `box-soch` (सोचिए): 3 to 6 per chapter, a real question the page helps to answer.
5. `box-shabd` (शब्द समझिए): hard words explained simply. `box-exam`: key dates together at the end of a section.
6. Bold only names, dates and terms an examiner asks.
7. Keep tables, timelines, one-liners, quizzes, tricks, diagrams, FAQ, section ids and URLs. Current affairs, answer keys, PYQ and mock pages stay short: only fix clipped or mixed wording.
8. Never lose a name, date or number. Never add drama or a fact that the page or an official source does not give. Write one checked fact, never a comparison of sources ("कुछ स्रोत ... लिखते हैं"). A मत-भेद box is only for a real historians' debate that exams ask about, in one or two lines.
9. No semicolons, no slashes, no copied NCERT text.

## How
Write the new body with placeholders, then `python3 scripts/tone/apply.py <page> <new.html> <first id> <id after>`, build, and `python3 scripts/tone/check.py <page>`. Read the lost words for names. Push in small batches.

District-style pages (naam to pariksha): write the compact text format explained at the top of `scripts/tone/district.py` and run that instead of `apply.py`.

All other chapters: `python3 scripts/tone/page.py view <page>` shows numbered blocks, then write only the prose that needs it and `page.py apply`. After a build run `verify.py`.

Pages without `<section id>` (gk, computer, hindi): `python3 scripts/tone/leaf.py view <page>`, then `leaf.py apply`.

Whole-site check after any change: `npx astro build && python3 scripts/tone/site_audit.py`. Semicolons and long dashes in Hindi sentences are cleaned at build time in `astro.config.mjs`.

## Progress

### History
- [x] ancient-uttarakhand
- [x] british-rule
- [x] chand-dynasty
- [x] freedom-struggle
- [x] gorkha-rule
- [x] kartikeyapur-katyuri
- [x] parmar-dynasty
- [x] prehistoric-uttarakhand
- [x] statehood-movement
- [x] uttarakhand-since-2000

### Districts
- [x] almora
- [x] bageshwar
- [x] chamoli
- [x] champawat
- [x] dehradun
- [x] haridwar
- [x] nainital
- [x] pauri-garhwal
- [x] pithoragarh
- [x] rudraprayag
- [x] tehri-garhwal
- [x] udham-singh-nagar
- [x] uttarkashi

### Geography
- [x] agriculture-land-use
- [x] biodiversity-protected-areas
- [x] climate
- [x] disasters-environment
- [x] exam-guide
- [x] glaciers
- [x] himalaya-formation-geology
- [x] location-extent-boundaries
- [x] map-practice
- [x] physiographic-divisions
- [x] population-settlement
- [x] resources-industries
- [x] rivers-drainage
- [x] soils-vegetation

### Polity (light polish)
- [x] administrative-structure
- [x] centre-state-relations
- [x] chief-minister-council-of-ministers
- [x] constitutional-statutory-bodies
- [x] contemporary-governance
- [x] elections-parties
- [x] governor
- [x] judiciary
- [x] land-revenue-system
- [x] legislative-assembly
- [x] legislative-process-budget
- [x] panchayati-raj
- [x] political-evolution
- [x] revision
- [x] special-laws
- [x] state-formation-constitutional-process
- [x] urban-local-bodies

### GK
- [x] uttarakhand-arthik-sarvekshan-2025-26
- [x] uttarakhand-arthvyavastha
- [x] uttarakhand-blank-map
- [x] uttarakhand-boliyan
- [x] uttarakhand-budget-2026-27
- [x] uttarakhand-district-data
- [x] uttarakhand-districts
- [x] uttarakhand-gk-pdf
- [x] uttarakhand-history-timeline
- [x] uttarakhand-interactive-map
- [x] uttarakhand-maps
- [x] uttarakhand-pariksha-tathya
- [x] uttarakhand-pariyojanayen
- [x] uttarakhand-pratham-sansthan-niti
- [x] uttarakhand-river-map
- [x] uttarakhand-rivers
- [x] uttarakhand-sanskriti-janjatiyan
- [x] uttarakhand-shiksha
- [x] uttarakhand-tulnatmak-talikayen
- [x] uttarakhand-van-report
- [x] uttarakhand-varsh-2025-26
- [x] uttarakhand-veshbhusha-vadya-sahitya
- [x] uttarakhand-vibhutiyan
- [x] uttarakhand-yojanayen

### Computer
- [x] computer-fundamentals
- [x] computer-networks
- [x] cyber-security
- [x] diagrams
- [x] generative-ai
- [x] internet-web
- [x] office-automation
- [x] operating-system

### Hindi
- [x] jansanchar-computer
- [x] muhavare-lokoktiyan
- [x] patra-lekhan
- [x] samas
- [x] sandhi
- [x] shabd-bhandar
- [x] shabd-sanrachna
- [x] vakya-parichay
- [x] varn-vichar
- [x] vartani-vakya-shuddhi

- `phrasing.py` (after a build): scans `dist` for spacing, punctuation and mixed verb forms in one sentence. `--all` shows everything. Instructions to the reader use -इए, but "ताकि/जो/अगर ... तो" clauses keep -एँ, and lists after a full clause take a colon.

## Past questions in the chapter (approved 1 Jan 2027, sample: polity/land-revenue-system)
- Keep the "आयोग ने इस विषय से क्या पूछा" list at the end as a self-test. Every fact behind a question must also be taught in the story, with its reason.
- A fact asked two or more times gets one small `.asked` pill ("4 बार पूछा गया") that links to a question. At most 6 in a chapter. One-off odd facts stay in the list only.
- **Which answer is right (Himanshu, 1 Jan 2027):** government source first. If government sources are silent or disagree, use the latest final key of UKPSC or UKSSSC. Lead with the right answer, and mention a different key after it.
- Past papers keep the commission's key as a record. Where a government source differs, add `gov: { a, s, u }` to the question in `src/data/pyq/*.json`: it shows first, in green, with the link.
