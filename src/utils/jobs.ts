import { COUNTRIES, joobleKeyName, type Country, type SearchType } from "./countries.ts";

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

type RawJob = Omit<Job, "id" | "score" | "matched" | "warnings" | "postedAt"> & {
  postedAt: unknown;
  /** On-site or hybrid in the searched country. */
  local?: boolean;
};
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
  // Sources mix unix seconds, unix milliseconds and ISO strings.
  const number = Number(value);
  const date = new Date(Number.isFinite(number) ? (number > 1e11 ? number : number * 1000) : String(value));
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

// Roles close to the profile that startups rarely title "business analyst".
const RELATED_ROLES =
  /business systems|systems analyst|product (owner|manager)|(project|program(me)?|delivery) manager|implementation (manager|consultant|specialist)|solutions? (analyst|consultant)/i;

function adLanguage(text: string): string | undefined {
  const count = (pattern: RegExp) => text.match(pattern)?.length ?? 0;
  // ponytail: letters unique to each language, enough hits to rule out place and company names.
  if (count(/[řůě]/gi) >= 8) return "Czech";
  if (count(/[łąęś]/gi) >= 8) return "Polish";
  if (count(/[ľĺŕ]/gi) >= 4) return "Slovak";
  if (count(/\b(und|für|mit|wir|sie)\b/gi) >= 8) return "German";
}

/** Returns null when the job is irrelevant to the query or has an unsafe link. */
export function rankJob(raw: RawJob, query: string, country: Country = "SK", includeRelated = false): Job | null {
  if (!/^https?:\/\//i.test(raw.url)) return null;

  const description = htmlToText(raw.description);
  const title = htmlToText(raw.title);
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const wordMatch = words.filter((word) => hasTerm(title, word)).length / (words.length || 1);
  const titleMatch = includeRelated && RELATED_ROLES.test(title) ? Math.max(wordMatch, 0.5) : wordMatch;
  if (titleMatch < 0.5 && !hasTerm(description, query)) return null;

  const text = `${title} ${description}`;
  const matched = PROFILE_TERMS.filter((term) => hasTerm(text, term));

  const warnings: string[] = [];
  if (/deutschkenntnisse|german (language|speaker|skills)|(fluent|native|business|professional)[^.]{0,30}german|\bdeutsch\b|\((m\/w\/d|w\/m\/d)\)/i.test(text)) {
    warnings.push("German may be required");
  } else {
    const language = adLanguage(description);
    if (language) warnings.push(`${language} may be required`);
  }
  if (/\b(USA|US|United States|Canada)\b/.test(raw.location) && !/europe|\bEU\b|EMEA|worldwide|anywhere/i.test(raw.location) && !COUNTRIES[country].places.test(raw.location)) {
    warnings.push(`Location may exclude ${COUNTRIES[country].name}`);
  }

  // ponytail: keyword heuristic (title 60, eight profile terms = full 40, local +30 as local ads often arrive as short
  // snippets), swap for an LLM score if ranking disappoints.
  const score =
    Math.round(titleMatch * 60 + Math.min(matched.length / 8, 1) * 40) + (raw.local ? 30 : 0) - warnings.length * 15;

  // Added after scoring: it applies to every on-site job abroad, so it should inform, not reorder.
  if (raw.local && country !== "SK") warnings.push("May need a work permit");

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

type Source = () => Promise<RawJob[]>;
type Sources = Record<string, Source>;

const himalayas = (q: string, country: Country, contractOnly = false): Source => async () =>
  (await getJson(
    `https://himalayas.app/jobs/api/search?q=${encodeURIComponent(q)}&country=${country}${contractOnly ? "&employment_type=Contractor" : ""}`
  )).jobs.map((j: Json) => ({
    source: "Himalayas", title: str(j.title), company: str(j.companyName), url: str(j.applicationLink),
    location: j.locationRestrictions?.length ? `Remote: ${str(j.locationRestrictions)}` : "Remote: worldwide",
    description: str(j.description), postedAt: j.pubDate,
  }));

const jobicy = (q: string, contractOnly = false): Source => async () =>
  (await getJson(`https://jobicy.com/api/v2/remote-jobs?count=50&geo=europe&tag=${encodeURIComponent(q)}`)).jobs
    .filter((j: Json) => !contractOnly || /contract|freelance/i.test(str(j.jobType)))
    .map((j: Json) => ({
      source: "Jobicy", title: str(j.jobTitle), company: str(j.companyName), url: str(j.url),
      location: `Remote: ${str(j.jobGeo)}`, description: str(j.jobDescription), postedAt: j.pubDate,
    }));

const remotive = (q: string, contractOnly = false): Source => async () =>
  (await getJson(`https://remotive.com/api/remote-jobs?search=${encodeURIComponent(q)}`)).jobs
    .filter((j: Json) => !contractOnly || /contract|freelance/i.test(str(j.job_type)))
    .map((j: Json) => ({
      source: "Remotive", title: str(j.title), company: str(j.company_name), url: str(j.url),
      location: `Remote: ${str(j.candidate_required_location)}`, description: str(j.description), postedAt: j.publication_date,
    }));

// Ignores search parameters, so rankJob does the filtering on its latest page.
const arbeitnow: Source = async () =>
  (await getJson("https://www.arbeitnow.com/api/job-board-api")).data.map((j: Json) => ({
    source: "Arbeitnow", title: str(j.title), company: str(j.company_name), url: str(j.url),
    location: `${str(j.location)}${j.remote ? " (remote)" : ""}`, description: str(j.description), postedAt: j.created_at,
  }));

// Keys are per country and only work on that country's host. Location is required.
const jooble = (q: string, location: string, country: Country, key: string): Source => async () =>
  (await getJson(`https://${country.toLowerCase()}.jooble.org/api/${encodeURIComponent(key)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ keywords: q, location: location || COUNTRIES[country].name }),
  })).jobs.map((j: Json) => ({
    source: "Jooble", title: str(j.title), company: str(j.company), url: str(j.link),
    location: str(j.location), description: str(j.snippet), postedAt: j.updated, local: true,
  }));

// The search behind the public EURES portal. Undocumented, so it may change without notice.
const eures = (q: string, country: Country): Source => async () =>
  (await getJson("https://europa.eu/eures/api/jv-searchengine/public/jv-search/search", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      resultsPerPage: 50, page: 1, sortSearch: "BEST_MATCH",
      keywords: [{ keyword: q, specificSearchCode: "TITLE" }], locationCodes: [country.toLowerCase()],
      publicationPeriod: null, occupationUris: [], skillUris: [], requiredExperienceCodes: [], positionScheduleCodes: [],
      sectorCodes: [], educationAndQualificationLevelCodes: [], positionOfferingCodes: [], euresFlagCodes: [],
      otherBenefitsCodes: [], requiredLanguages: [], minNumberPost: null, sessionId: "search", requestLanguage: "en",
    }),
  })).jvs.map((j: Json) => ({
    source: "EURES", title: str(j.title), company: str(j.employer?.name) || "Employer not stated",
    url: `https://europa.eu/eures/portal/jv-se/jv-details/${encodeURIComponent(str(j.id))}?lang=en`,
    location: COUNTRIES[country].name, description: str(j.description), postedAt: j.creationDate, local: true,
  }));

// Established startups and scale-ups that publish openings through their public job board API.
const STARTUPS: { name: string; board: "greenhouse" | "ashby" | "lever"; slug: string }[] = [
  { name: "Bloomreach", board: "greenhouse", slug: "bloomreach" },
  { name: "Bitpanda", board: "greenhouse", slug: "bitpanda" },
  { name: "JetBrains", board: "greenhouse", slug: "jetbrains" },
  { name: "SumUp", board: "greenhouse", slug: "sumup" },
  { name: "Tamara", board: "greenhouse", slug: "tamara" },
  { name: "Careem", board: "greenhouse", slug: "careem" },
  { name: "Rohlik", board: "ashby", slug: "rohlik" },
  { name: "Apify", board: "ashby", slug: "apify" },
  { name: "GoodData", board: "ashby", slug: "gooddata" },
  { name: "Docplanner", board: "ashby", slug: "docplanner" },
  { name: "Ziina", board: "ashby", slug: "ziina" },
  { name: "Ataccama", board: "lever", slug: "ataccama" },
  { name: "Keboola", board: "lever", slug: "keboola" },
];

const startup = ({ name, board, slug }: (typeof STARTUPS)[number], country: Country): Source => async () => {
  const base = { source: `${name} careers`, company: name };
  let jobs: RawJob[];
  if (board === "greenhouse") {
    jobs = (await getJson(`https://boards-api.greenhouse.io/v1/boards/${slug}/jobs?content=true`)).jobs.map((j: Json) => ({
      ...base, title: str(j.title), url: str(j.absolute_url), location: str(j.location?.name),
      description: htmlToText(str(j.content)), postedAt: j.first_published, // content is HTML-escaped HTML
    }));
  } else if (board === "ashby") {
    jobs = (await getJson(`https://api.ashbyhq.com/posting-api/job-board/${slug}`)).jobs.map((j: Json) => ({
      ...base, title: str(j.title), url: str(j.jobUrl), description: str(j.descriptionPlain), postedAt: j.publishedAt,
      location: [j.location, ...(j.secondaryLocations ?? []).map((l: Json) => l.location)].filter(Boolean).join(", "),
    }));
  } else {
    jobs = ((await getJson(`https://api.lever.co/v0/postings/${slug}?mode=json`)) as Json[]).map((j) => ({
      ...base, title: str(j.text), url: str(j.hostedUrl), description: str(j.descriptionPlain), postedAt: j.createdAt,
      location: str(j.categories?.allLocations ?? j.categories?.location),
    }));
  }
  const remoteRegion = country === "AE" ? /EMEA|middle east/i : /EMEA|europe/i;
  return jobs
    .map((job) => ({ ...job, local: COUNTRIES[country].places.test(job.location) }))
    .filter((job) => job.local || remoteRegion.test(job.location));
};

export interface JobSearch {
  query: string;
  location: string;
  country: Country;
  type: SearchType;
  /** Jooble key for the chosen country, if there is one. */
  joobleKey?: string;
}

export interface JobSearchResult {
  jobs: Job[];
  failedSources: string[];
  /** Name of the variable to set when Jooble has no key for this country. */
  missingKey?: string;
}

function sourcesFor({ query, location, country, type, joobleKey }: JobSearch): Sources {
  if (type === "startups") return Object.fromEntries(STARTUPS.map((s) => [s.name, startup(s, country)]));

  const contractOnly = type === "freelance";
  const sources: Sources = { Himalayas: himalayas(query, country, contractOnly), Remotive: remotive(query, contractOnly) };
  if (country !== "AE") sources.Jobicy = jobicy(query, contractOnly);
  if (contractOnly) return sources;

  if (country !== "AE") sources.Arbeitnow = arbeitnow;
  // EURES does not cover the UAE and lists no matching jobs for Slovakia.
  if (country !== "AE" && country !== "SK") sources.EURES = eures(query, country);
  if (joobleKey) sources.Jooble = jooble(query, location, country, joobleKey);
  return sources;
}

// Remotive asks for at most ~4 requests a day per query. Partial results expire sooner so failed sources get retried.
// ponytail: per-instance cache, move to a shared store if several instances run hot.
const CACHE_MS = 6 * 60 * 60 * 1000;
const PARTIAL_CACHE_MS = 10 * 60 * 1000;
const cache = new Map<string, { expires: number; result: JobSearchResult }>();

export async function searchJobs(search: JobSearch): Promise<JobSearchResult> {
  const { query, location, country, type, joobleKey } = search;
  const cacheKey = JSON.stringify([query, location, country, type, Boolean(joobleKey)]).toLowerCase();
  const hit = cache.get(cacheKey);
  if (hit && Date.now() < hit.expires) return hit.result;

  const sources = sourcesFor(search);
  const names = Object.keys(sources);
  const settled = await Promise.allSettled(names.map((name) => sources[name]()));

  const unique = new Map<string, Job>();
  const failedSources: string[] = [];
  settled.forEach((outcome, i) => {
    if (outcome.status === "rejected") {
      failedSources.push(names[i]);
      return;
    }
    for (const raw of outcome.value) {
      const job = rankJob(raw, query, country, type === "startups");
      if (!job) continue;
      const key = `${job.title}|${job.company}`.toLowerCase();
      if (!unique.has(key)) unique.set(key, job);
    }
  });

  const result: JobSearchResult = {
    jobs: [...unique.values()].sort((a, b) => b.score - a.score).slice(0, 60),
    failedSources,
    ...(type === "jobs" && !joobleKey && { missingKey: joobleKeyName(country) }),
  };
  if (cache.size >= 50) cache.clear();
  cache.set(cacheKey, { expires: Date.now() + (failedSources.length ? PARTIAL_CACHE_MS : CACHE_MS), result });
  return result;
}
