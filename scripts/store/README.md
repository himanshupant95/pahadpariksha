# Paid PDFs (Instamojo store)

Builds the PDFs sold at https://pahadpariksha.myinstamojo.com (prices and links: `src/data/store.ts`).
Output goes to `store-out/`, which is gitignored. Never commit the PDFs: this repo is public.

1. `npm run build` (the kit reuses the built pages in `dist/`)
2. `python3 scripts/store/pyq_book.py` → Uttarakhand-GK-PYQ-Bank.pdf (from src/data/pyq*, official keys)
3. `python3 scripts/store/si_kit.py` → Uttarakhand-Police-SI-Constable-2027-Revision-Kit.pdf (5 GK + 9 Hindi chapters, 2 practice sets from src/data/quizzes)
4. Combo: `zip -j store-out/Pahad-Pariksha-Combo-SI-Kit-and-PYQ-Bank.zip store-out/*.pdf`
5. Upload to the matching Instamojo product (Products → edit → Upload File). Free Lite plan: one product image only, or Save fails with "feature not available".

Needs google-chrome, pypdf, reportlab, beautifulsoup4, pypdfium2.
