export interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  url: string;
  source: string;
  postedAt: string | null;
  description: string;
  score: number;
  matched: string[];
  warnings: string[];
}

type RawJob = Omit<Job, "id" | "score" | "matched" | "warnings" | "postedAt"> & { postedAt: unknown };
type Json = Record<string, any>;

// Phrases backed by resumeData, in the wording job ads use.
const PROFILE_TERMS = [
  "business analyst", "product owner", "project management", "requirements", "user stories", "acceptance criteria",
  "backlog", "agile", "scrum", "kanban", "uat", "stakeholder", "api", "integration", "data mapping", "invoicing",
  "jira", "confluence", "sql", "python", "json", "sdlc", "pmp", "document management", ".net", "ai",
];

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const hasTerm = (text: string, term: string) =>
  new RegExp(`(?<![\\p{L}\\p{N}])${escapeRegExp(term)}s?(?![\\p{L}\\p{N}])`, "iu").test(text);

export function htmlToText(html: string): string {
  return html
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&#0?39;|&rsquo;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

function toIsoDate(value: unknown): string | null {
  if (!value) return null;
  // Sources mix unix seconds and ISO strings.
  const seconds = Number(value);
  const date = new Date(Number.isFinite(seconds) ? seconds * 1000 : String(value));
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

/** Returns null when the job is irrelevant to the query or has an unsafe link. */
export function rankJob(raw: RawJob, query: string, place = ""): Job | null {
  if (!/^https?:\/\//i.test(raw.url)) return null;

  const description = htmlToText(raw.description);
  const title = htmlToText(raw.title);
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const titleMatch = words.filter((word) => hasTerm(title, word)).length / (words.length || 1);
  if (titleMatch < 0.5 && !hasTerm(description, query)) return null;

  const text = `${title} ${description}`;
  const matched = PROFILE_TERMS.filter((term) => hasTerm(text, term));

  const warnings: string[] = [];
  if (/deutschkenntnisse|german (language|speaker|skills)|(fluent|native|business|professional)[^.]{0,30}german|\bdeutsch\b|\((m\/w\/d|w\/m\/d)\)/i.test(text)) {
    warnings.push("German may be required");
  }
  if (/\b(USA|US|United States|Canada)\b/.test(raw.location) && !/europe|\bEU\b|EMEA|worldwide|anywhere|slovakia/i.test(raw.location)) {
    warnings.push("Location may exclude Slovakia");
  }

  const isLocal = place !== "" && raw.location.toLowerCase().includes(place.toLowerCase());
  // ponytail: keyword heuristic (title 60, eight profile terms = full 40, local +30 as local ads often arrive as short
  // snippets), swap for an LLM score if ranking disappoints.
  const score =
    Math.round(titleMatch * 60 + Math.min(matched.length / 8, 1) * 40) + (isLocal ? 30 : 0) - warnings.length * 15;

  return {
    id: raw.url,
    title,
    company: raw.company,
    location: raw.location || "Not stated",
    url: raw.url,
    source: raw.source,
    postedAt: toIsoDate(raw.postedAt),
    description: description.slice(0, 6_000),
    score: Math.min(Math.max(score, 0), 100),
    matched,
    warnings,
  };
}

async function getJson(url: string, init?: RequestInit): Promise<Json> {
  const response = await fetch(url, { ...init, signal: AbortSignal.timeout(12_000) });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

const str = (value: unknown) => (Array.isArray(value) ? value.join(", ") : String(value ?? ""));

type Source = (query: string, location: string) => Promise<RawJob[]>;

const publicSources: Record<string, Source> = {
  Himalayas: async (q) =>
    (await getJson(`https://himalayas.app/jobs/api/search?q=${encodeURIComponent(q)}&country=SK`)).jobs.map((j: Json) => ({
      source: "Himalayas", title: str(j.title), company: str(j.companyName), url: str(j.applicationLink),
      location: j.locationRestrictions?.length ? `Remote: ${str(j.locationRestrictions)}` : "Remote: worldwide",
      description: str(j.description), postedAt: j.pubDate,
    })),
  Jobicy: async (q) =>
    (await getJson(`https://jobicy.com/api/v2/remote-jobs?count=50&geo=europe&tag=${encodeURIComponent(q)}`)).jobs.map((j: Json) => ({
      source: "Jobicy", title: str(j.jobTitle), company: str(j.companyName), url: str(j.url),
      location: `Remote: ${str(j.jobGeo)}`, description: str(j.jobDescription), postedAt: j.pubDate,
    })),
  Remotive: async (q) =>
    (await getJson(`https://remotive.com/api/remote-jobs?search=${encodeURIComponent(q)}`)).jobs.map((j: Json) => ({
      source: "Remotive", title: str(j.title), company: str(j.company_name), url: str(j.url),
      location: `Remote: ${str(j.candidate_required_location)}`, description: str(j.description), postedAt: j.publication_date,
    })),
  // Ignores search parameters, so rankJob does the filtering on its latest page.
  Arbeitnow: async () =>
    (await getJson("https://www.arbeitnow.com/api/job-board-api")).data.map((j: Json) => ({
      source: "Arbeitnow", title: str(j.title), company: str(j.company_name), url: str(j.url),
      location: `${str(j.location)}${j.remote ? " (remote)" : ""}`, description: str(j.description), postedAt: j.created_at,
    })),
};

const joobleSource = (key: string): Source => async (q, location) =>
  // Keys are per country and only work on that country's host.
  (await getJson(`https://sk.jooble.org/api/${encodeURIComponent(key)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ keywords: q, location: location || "Slovakia" }), // location is required
  })).jobs.map((j: Json) => ({
    source: "Jooble", title: str(j.title), company: str(j.company), url: str(j.link),
    location: str(j.location), description: str(j.snippet), postedAt: j.updated,
  }));

export interface JobSearchResult {
  jobs: Job[];
  failedSources: string[];
}

// Remotive asks for at most ~4 requests a day per query.
// ponytail: per-instance cache, move to a shared store if several instances run hot.
const CACHE_MS = 6 * 60 * 60 * 1000;
const cache = new Map<string, { at: number; result: JobSearchResult }>();

export async function searchJobs(query: string, location: string, joobleKey?: string): Promise<JobSearchResult> {
  const cacheKey = `${query}|${location}`.toLowerCase();
  const hit = cache.get(cacheKey);
  if (hit && Date.now() - hit.at < CACHE_MS) return hit.result;

  const sources: Record<string, Source> = joobleKey ? { ...publicSources, Jooble: joobleSource(joobleKey) } : publicSources;
  const names = Object.keys(sources);
  const settled = await Promise.allSettled(names.map((name) => sources[name](query, location)));

  const unique = new Map<string, Job>();
  const failedSources: string[] = [];
  settled.forEach((outcome, i) => {
    if (outcome.status === "rejected") {
      failedSources.push(names[i]);
      return;
    }
    for (const raw of outcome.value) {
      const job = rankJob(raw, query, location);
      if (!job) continue;
      const key = `${job.title}|${job.company}`.toLowerCase();
      if (!unique.has(key)) unique.set(key, job);
    }
  });

  const result = { jobs: [...unique.values()].sort((a, b) => b.score - a.score).slice(0, 60), failedSources };
  if (failedSources.length === 0) {
    if (cache.size >= 50) cache.clear();
    cache.set(cacheKey, { at: Date.now(), result });
  }
  return result;
}
