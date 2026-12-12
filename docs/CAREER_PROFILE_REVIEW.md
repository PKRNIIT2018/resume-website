# Career profile editorial decisions and verification

## Target positioning
Senior Technical Business Analyst | Product Owner | PMP® | Enterprise Applications & Systems Integration

## Scope of this branch
- Consolidated enterprise business-analysis and delivery positioning across shared data, homepage, About, Portfolio, metadata and PDF source data.
- Replaced unsupported percentage-based AI impact claims and absolute SME/onboarding claims with cautious, reviewable statements.
- Corrected the misleading EU-wide work authorization claim to Slovakia-specific wording.
- Allowed legitimate personal email addresses to contact the owner (browser and server validation).
- Removed unverified 24–48 hour response guarantees.

## LinkedIn Export Reconciliation (2026-12-12)
1. **IBM employment date & title**: Confirmed against exported LinkedIn PDF (`Senior Technical Business Analyst`, `April 2019 – Present`), resolving the earlier `04/2018` vs `04/2019` discrepancy and eliminating overlap with NVSSoft (`June 2013 – May 2018`).
2. **Early career & education**: Synced `2004–2008` roles (`SYNERGETICS IT Services Ltd.`, `Expert Information Technology (EIT Corp, Licensee of NIIT Ltd)`, `NIIT – Cochin Ravipuram Centre`), education (`BCA` at Madurai Kamaraj University `2001–2003`, `GNIIT` `2002–2004`, `BVB` `1989–2001`), certifications (`PMP®`, `MCT`, `MCTS`, `MCAD`, `Scrum Fundamentals Certified Prep`), and languages (`English`, `Malayalam`, `Hindi`, `Slovak`) to match LinkedIn.
3. **Claims discipline preserved**: Kept evidence-led wording instead of copying LinkedIn's unverifiable absolutes (e.g. `100%` completion/availability claims).
4. **Pending owner confirmation**:
   - Contact email standardized to `prasanth.k.ramesh@gmail.com` across the website, generated CV, and `src/pages/api/contact.ts`.
   - Confirm active status of older Microsoft/Scrum credentials (`Scrum Fundamentals Certified Prep`, `MCTS`, `MCAD`, `MCT`) and Credly badge alignment.
   - Verify whether `indiansinslovakia` / analytics exploration projects remain excluded from `/portfolio` (currently filtered to `id === 1 || id === 2`).

## Acceptance checklist
- Run npm ci, npm run build, and npx astro check (install @astrojs/check if necessary).
- Check homepage, About, Portfolio, Contact, /api/contact and download/PDF routes on desktop/mobile.
- Test contact emails from gmail.com and corporate domains; verify valid requests and spam/rate limiting behavior.
- Inspect generated PDF text extraction and page breaks, and ensure no unverified facts appear.
- Verify OG metadata, Person JSON-LD, accessible navigation, content consistency.
- Never merge into main or deploy production without owner review.
