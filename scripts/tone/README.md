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
8. Never lose a name, date or number. Never add drama or a fact that the page or an official source does not give. Disputed points stay in a मत-भेद or सावधान box.
9. No semicolons, no slashes, no copied NCERT text.

## How
Write the new body with placeholders, then `python3 scripts/tone/apply.py <page> <new.html> <first id> <id after>`, build, and `python3 scripts/tone/check.py <page>`. Read the lost words for names. Push in small batches.

District-style pages (naam to pariksha): write the compact text format explained at the top of `scripts/tone/district.py` and run that instead of `apply.py`.

All other chapters: `python3 scripts/tone/page.py view <page>` shows numbered blocks, then write only the prose that needs it and `page.py apply`. After a build run `verify.py`.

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
- [ ] administrative-structure
- [ ] centre-state-relations
- [ ] chief-minister-council-of-ministers
- [ ] constitutional-statutory-bodies
- [ ] contemporary-governance
- [ ] elections-parties
- [ ] governor
- [ ] judiciary
- [ ] land-revenue-system
- [ ] legislative-assembly
- [ ] legislative-process-budget
- [ ] panchayati-raj
- [ ] political-evolution
- [ ] revision
- [ ] special-laws
- [ ] state-formation-constitutional-process
- [ ] urban-local-bodies

### GK
- [ ] uttarakhand-arthik-sarvekshan-2025-26
- [ ] uttarakhand-arthvyavastha
- [ ] uttarakhand-blank-map
- [ ] uttarakhand-boliyan
- [ ] uttarakhand-budget-2026-27
- [ ] uttarakhand-district-data
- [ ] uttarakhand-districts
- [ ] uttarakhand-gk-pdf
- [ ] uttarakhand-history-timeline
- [ ] uttarakhand-interactive-map
- [ ] uttarakhand-maps
- [ ] uttarakhand-pariksha-tathya
- [ ] uttarakhand-pariyojanayen
- [ ] uttarakhand-pratham-sansthan-niti
- [ ] uttarakhand-river-map
- [ ] uttarakhand-rivers
- [ ] uttarakhand-sanskriti-janjatiyan
- [ ] uttarakhand-shiksha
- [ ] uttarakhand-tulnatmak-talikayen
- [ ] uttarakhand-van-report
- [ ] uttarakhand-varsh-2025-26
- [ ] uttarakhand-veshbhusha-vadya-sahitya
- [ ] uttarakhand-vibhutiyan
- [ ] uttarakhand-yojanayen

### Computer
- [ ] computer-fundamentals
- [ ] computer-networks
- [ ] cyber-security
- [ ] diagrams
- [ ] generative-ai
- [ ] internet-web
- [ ] office-automation
- [ ] operating-system

### Hindi
- [ ] jansanchar-computer
- [ ] muhavare-lokoktiyan
- [ ] patra-lekhan
- [ ] samas
- [ ] sandhi
- [ ] shabd-bhandar
- [ ] shabd-sanrachna
- [ ] vakya-parichay
- [ ] varn-vichar
- [ ] vartani-vakya-shuddhi
