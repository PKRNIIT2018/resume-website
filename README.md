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

- **Find jobs** searches Himalayas, Jobicy, Remotive, Arbeitnow, and optionally Jooble. It ranks results against the profile and flags roles that may need German or exclude Slovakia. It also links to the same search on LinkedIn, Profesia.sk, EURES, and Indeed.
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
| `GMAIL_APP_PASSWORD` | Sending applications from your Gmail. A [Google app password](https://myaccount.google.com/apppasswords), not your normal password |
| `GEMINI_API_KEY`, optional `GEMINI_MODEL` | AI drafts |
| `JOOBLE_API_KEY` (optional) | Jooble results. Request the key from sk.jooble.org, since keys are per country |

Read secrets with `getSecret()` from `astro:env/server`. Astro inlines `import.meta.env` values into the build output.

## Checks

```bash
npm run check
npm test
npm run build
```

CI runs all three on pull requests and pushes to `main`.
