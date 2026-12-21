# Prasanth Kunnumal Ramesh: resume website

Public resume site plus a private job search workspace. Built with [Astro](https://astro.build) and hosted on Vercel.

## Pages

| URL | Purpose |
| :-- | :-- |
| `/`, `/about`, `/portfolio`, `/contact`, `/resume` | Public site (prerendered) |
| `/admin` | Job search, applications, recruiter outreach, tracker (password protected) |
| `/admin/resume` | CV download |

All profile content comes from `src/data/resumeData.ts`: pages, the generated CV, and the AI prompts.

## Job search workspace

- **Find jobs** covers Slovakia, Czechia, Austria, Poland and the UAE, with three types:
  - *Jobs*: Himalayas, Remotive, Jobicy, Arbeitnow, EURES, and Jooble where a key is set.
  - *Startups*: the public job boards of a fixed list of companies (`STARTUPS` in `src/utils/jobs.ts`).
  - *Freelance*: contract roles from the remote job sources.

  Results are ranked against the profile. Labels flag roles that may need another language or a work permit.
- **Apply** drafts a cover letter for review. Send it by email with the CV attached, or copy it and open the employer's form.
- **Find recruiters** opens LinkedIn and Google searches and drafts a connection note.
- **Tracker** stores statuses and follow-up dates in the browser's local storage. Export a backup to move devices.

LinkedIn has no public API for people search, connection requests, or job applications, and its terms forbid automating them. Those steps open LinkedIn for you to complete. Nothing is sent without a click and a confirmation.

## Setup

Requires Node.js 24 or later.

```bash
npm install
cp .env.example .env
npm run dev
```

| Variable | Needed for |
| :-- | :-- |
| `ADMIN_RESUME_PASSWORD`, `ADMIN_SESSION_SECRET` (32+ characters) | Signing in to `/admin` |
| `RESEND_API_KEY` | Contact form |
| `GMAIL_APP_PASSWORD` | Sending applications from your Gmail, and reading Profesia.sk job alerts from its inbox (read-only) for the Slovakia search. A [Google app password](https://myaccount.google.com/apppasswords), not your normal password |
| `GEMINI_API_KEY`, optional `GEMINI_MODEL` | AI drafts |
| `JOOBLE_API_KEY`, `JOOBLE_API_KEY_CZ`, `_AT`, `_PL`, `_AE` (optional) | Local jobs from Jooble. One key per country, from that country's Jooble site |

Read secrets with `getSecret()` from `astro:env/server`. Astro inlines `import.meta.env` values into the build output.

## Checks

```bash
npm run check
npm test
npm run build
```

CI runs all three on pull requests and pushes to `main`.
