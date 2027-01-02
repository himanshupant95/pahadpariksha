# Pahad Pariksha: read first

- Start each session with `python3 social/tools/whats_due.py`. If today or the next few days hold an important Uttarakhand day, tell Himanshu: he wants a post about it on all platforms. Rules are in `social/PLAYBOOK.md`, his sheet is https://claude.ai/artifact/7tbHsxjUMRK16CwkDJL6q8
- Nothing is posted or published without his yes to the exact text and picture.
- Sources: government first, then ANI, PTI or national press. Never competitor exam or current-affairs sites (GKToday, AffairsCloud, Drishti, Utkarsh, Manorama Yearbook and the like). Use a competitor page only to find which original source it used, then check and cite that original. `scripts/check-sources.mjs` stops the build if one slips in. Exam answers: government source wins over a commission key. If government sources are silent or disagree, the latest final UKPSC or UKSSSC key wins. Every disputed answer shows everything on the site: right answer, reason, source link, the commission's key, and why they differ (`gov` field plus `e` in `src/data/pyq/*.json`). Paid PDFs stay as they are until Himanshu says so (1 Jan 2027).
- This repository is public. Paid books and PDFs (`store-out/`) are never committed.
- Site notes and history: `HANDOFF.md`.
- Writing style for every page, and the rewrite progress list: `scripts/tone/README.md`. The whole-site rewrite is approved, so finished chapters can go live after the checks.
- From 1 Jan 2027: reels and social posts are paused. Make one only when Himanshu asks. The current job is deeper chapters, prelims only (no mains-style content).
