# Career profile editorial decisions and verification

## Target positioning
Senior Technical Business Analyst | Enterprise Applications | Project Management | PMP®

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

## Natural-language and credibility review (2026-12-14)
1. **Positioning**: "Product Owner" removed from the headline, target roles, metadata, JSON-LD, footer and keywords. The employment history shows no formal product ownership (roadmap, prioritization authority), so Senior Technical Business Analyst is the primary role, with project management as a supporting strength.
2. **Wording**: Removed overly polished verbs (orchestrated, engineered, leveraged, utilized, cultivated, streamlined, synchronize) and phrases such as "tier-1", "proactive risk mitigation" and "measurable business value" (no evidence supplied). "Backlog Grooming" is now "Backlog Refinement". Capitalization of "UAT", "2 months (negotiable)" and "IBM Bob" made consistent.
3. **AI tools**: Resume and About page limited to IBM Bob, IBM watsonx Code Assistant and NotebookLM, which are the tools described in the IBM role. Perplexity, Gemini, Claude, Codex, Copilot, Ollama, Watson Orchestrate and AntiGravity were removed from the site, CV and the AI-workflow pipeline graphic. Add back only what can be discussed in an interview.
4. **Certifications**: "Scrum Fundamentals Certified Prep" is now "Scrum Fundamentals – certification preparation" and moved to the end so it is not read as an earned certificate.
5. **Toastmasters** removed from the Aptech Qatar bullet; it remains under certifications.
6. **Pending owner confirmation**:
   - Whether the Expert Information Technology (2004–2006) and NIIT Cochin (2004–2006) roles were held in parallel; add a short clarification if so.
   - Current status of PMP, MCT, MCTS and MCAD (active or historical).
   - Official IBM job title matches "Senior Technical Business Analyst".
   - Add measurable results (volumes, team sizes, time saved) only where they can be verified.

## Acceptance checklist
- Run npm ci, npm run build, and npx astro check (install @astrojs/check if necessary).
- Check homepage, About, Portfolio, Contact, /api/contact and download/PDF routes on desktop/mobile.
- Test contact emails from gmail.com and corporate domains; verify valid requests and spam/rate limiting behavior.
- Inspect generated PDF text extraction and page breaks, and ensure no unverified facts appear.
- Verify OG metadata, Person JSON-LD, accessible navigation, content consistency.
- Never merge into main or deploy production without owner review.
