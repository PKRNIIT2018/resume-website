import { COUNTRIES, type Country, type SearchType } from "./countries";
import type { Job } from "./jobs";

interface Entry {
  id: string;
  kind: "job" | "recruiter";
  title: string;
  company: string;
  url: string;
  status: string;
  followUp: string;
  addedAt: string;
  /** Recruiters only: their position and the job they are linked to. */
  position?: string;
  job?: string;
}

const STORAGE_KEY = "job-hub-tracker";
const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const isHttp = (url: string) => /^https?:\/\//i.test(url);
const dateInput = (date: Date) => date.toLocaleDateString("sv-SE"); // YYYY-MM-DD in local time
const inDays = (days: number) => dateInput(new Date(Date.now() + days * 86_400_000));
const field = (form: HTMLFormElement, name: string) =>
  form.elements.namedItem(name) as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
const value = (form: HTMLFormElement, name: string) => field(form, name).value.trim();

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K, props: Partial<HTMLElementTagNameMap[K]> = {}, ...children: (Node | string)[]
): HTMLElementTagNameMap[K] {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}
const link = (text: string, href: string) => el("a", { textContent: text, href, target: "_blank", rel: "noopener noreferrer" });

function say(id: string, message: string, error = false) {
  $(id).textContent = message;
  $(id).classList.toggle("error", error);
}

async function api(path: string, body?: unknown): Promise<any> {
  const response = await fetch(path, body === undefined ? {} : {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Something went wrong. Try again.");
  return data;
}

/** Disables the button while the task runs and shows any failure in the given status line. */
async function run(button: HTMLButtonElement, statusId: string, busyText: string, task: () => Promise<void>) {
  button.disabled = true;
  say(statusId, busyText);
  try {
    await task();
  } catch (error) {
    say(statusId, error instanceof Error ? error.message : "Something went wrong. Try again.", true);
  } finally {
    button.disabled = false;
  }
}

function toEntry(raw: any): Entry | null {
  if (!raw || typeof raw.id !== "string" || typeof raw.title !== "string") return null;
  const text = (v: unknown) => (typeof v === "string" ? v : "");
  return {
    id: raw.id, kind: raw.kind === "recruiter" ? "recruiter" : "job", title: raw.title, company: text(raw.company),
    url: isHttp(text(raw.url)) ? raw.url : "", status: text(raw.status) || "Saved",
    followUp: text(raw.followUp), addedAt: text(raw.addedAt),
    position: text(raw.position), job: text(raw.job),
  };
}

function loadEntries(): Entry[] {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(stored) ? stored.map(toEntry).filter((e) => e !== null) : [];
  } catch {
    return [];
  }
}

function initLogin(form: HTMLFormElement) {
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    say("loginStatus", "Signing in…");
    try {
      const response = await fetch("/api/admin/verify", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: field(form, "password").value }),
      });
      if (response.ok) return location.reload();
      const reasons: Record<number, string> = {
        401: "Incorrect password.", 429: "Too many attempts. Try again in 15 minutes.", 503: "ADMIN_SESSION_SECRET is missing or shorter than 32 characters.",
      };
      say("loginStatus", reasons[response.status] ?? "Sign-in failed. Try again.", true);
    } catch {
      say("loginStatus", "Could not reach the server. Try again.", true);
    }
  });
}

export function initHub() {
  const login = document.getElementById("loginForm") as HTMLFormElement | null;
  if (login) return initLogin(login);
  if (!document.querySelector("[data-hub]")) return;

  const searchForm = $<HTMLFormElement>("searchForm");
  const recruiterForm = $<HTMLFormElement>("recruiterForm");
  const applyForm = $<HTMLFormElement>("applyForm");
  const dialog = $<HTMLDialogElement>("applyDialog");

  // Tracker
  // ponytail: localStorage is one browser only, move to a database when cross-device sync is needed.
  let entries = loadEntries();

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch {
      say("trackerStatus", "This browser blocked saving. Export a backup now.", true);
    }
    renderTracker();
  }

  function track(entry: Omit<Entry, "id" | "addedAt">) {
    const id = entry.url || `${entry.kind}:${entry.title}|${entry.company}`.toLowerCase();
    const existing = entries.find((e) => e.id === id);
    if (existing) {
      if (entry.status !== "Saved") Object.assign(existing, { status: entry.status, followUp: entry.followUp });
      if (entry.position) existing.position = entry.position;
      if (entry.job) existing.job = entry.job;
    } else {
      entries.unshift({ ...entry, id, addedAt: dateInput(new Date()) });
    }
    persist();
  }

  function renderTracker() {
    const today = dateInput(new Date());
    const due = entries.filter((e) => e.followUp && e.followUp <= today && !["Offer", "Rejected"].includes(e.status)).length;
    say("trackerStatus", entries.length ? `${entries.length} tracked, ${due} due for follow-up` : "Nothing tracked yet. Save a job or recruiter to start.");
    $("trackerRows").replaceChildren(...entries.map((entry) => {
      const status = el("select", { ariaLabel: `Status of ${entry.title}` });
      status.append($<HTMLTemplateElement>("statusOptions").content.cloneNode(true));
      status.value = entry.status;
      status.addEventListener("change", () => { entry.status = status.value; persist(); });

      const followUp = el("input", { type: "date", value: entry.followUp, ariaLabel: `Follow-up date for ${entry.title}` });
      followUp.addEventListener("change", () => { entry.followUp = followUp.value; persist(); });

      const remove = el("button", { type: "button", className: "link", textContent: "Remove", ariaLabel: `Remove ${entry.title}` });
      remove.addEventListener("click", () => {
        if (!confirm(`Remove “${entry.title}” from the tracker?`)) return;
        entries = entries.filter((e) => e !== entry);
        persist();
      });

      const name = el("td", {}, entry.url ? link(entry.title, entry.url) : entry.title,
        el("div", { className: "meta", textContent: [entry.kind === "recruiter" ? entry.position || "Recruiter" : "Job", entry.company].filter(Boolean).join(", ") }),
        ...(entry.job ? [el("div", { className: "meta", textContent: `For: ${entry.job}` })] : []));
      return el("tr", {}, name, el("td", {}, status), el("td", {}, followUp), el("td", { textContent: entry.addedAt }), el("td", {}, remove));
    }));
  }

  // Search
  const TYPE_HINTS: Record<SearchType, string> = {
    jobs: "Remote jobs open to the chosen country, plus local jobs where a source covers it.",
    startups: "Openings at 13 established startups, including related roles such as product owner and project manager. Check employee reviews before applying.",
    freelance: "Contract and freelance roles, mostly remote.",
  };
  const LOCAL_PORTALS: Record<Country, (q: string) => [string, string][]> = {
    SK: (q) => [["Profesia.sk", `https://www.profesia.sk/praca/?search_anywhere=${q}`], ["Indeed", `https://sk.indeed.com/jobs?q=${q}`]],
    CZ: (q) => [["Jobs.cz", `https://www.jobs.cz/prace/?q%5B%5D=${q}`], ["Indeed", `https://cz.indeed.com/jobs?q=${q}`]],
    AT: (q) => [["karriere.at", `https://www.karriere.at/jobs?keywords=${q}`], ["Indeed", `https://at.indeed.com/jobs?q=${q}`]],
    PL: (q) => [["Pracuj.pl", `https://www.pracuj.pl/praca/${q};kw`], ["Indeed", `https://pl.indeed.com/jobs?q=${q}`]],
    AE: (q) => [["Bayt", `https://www.bayt.com/en/uae/jobs/?text_search=${q}`], ["Indeed", `https://ae.indeed.com/jobs?q=${q}`]],
  };
  const chosenCountry = () => value(searchForm, "country") as Country;
  const chosenType = () => new FormData(searchForm).get("type") as SearchType;

  function updateLinks() {
    const role = value(searchForm, "q");
    const place = value(searchForm, "location");
    const q = encodeURIComponent;
    const items = (pairs: [string, string][]) => pairs.map(([text, href]) => el("li", {}, link(text, href)));
    const type = chosenType();
    const country = chosenCountry();
    const linkedIn = `https://www.linkedin.com/jobs/search/?keywords=${q(role)}&location=${q(place || COUNTRIES[country].name)}`;
    const portals: Record<SearchType, [string, string][]> = {
      jobs: [
        ["LinkedIn Jobs", linkedIn],
        ...LOCAL_PORTALS[country](q(role)),
        ...(country === "AE" ? [] : [["EURES", `https://europa.eu/eures/portal/jv-se/search?page=1&resultsPerPage=10&keywordsEverywhere=${q(role)}&locationCodes=${country.toLowerCase()}`] as [string, string]]),
      ],
      startups: [
        ["Wellfound", "https://wellfound.com/jobs"],
        ["Y Combinator jobs", "https://www.workatastartup.com/jobs"],
        ["Startup jobs via Google", `https://www.google.com/search?q=${q(`startup "${role}" jobs ${COUNTRIES[country].name}`)}`],
      ],
      freelance: [
        ["LinkedIn contracts", `${linkedIn}&f_JT=C`],
        ["freelancermap", `https://www.freelancermap.com/it-projects.html?query=${q(role)}`],
        ["Upwork", `https://www.upwork.com/nx/search/jobs/?q=${q(role)}`],
        ["Malt", `https://www.malt.com/s?q=${q(role)}`],
      ],
    };
    $("typeHint").textContent = TYPE_HINTS[type];
    $("portalLinks").replaceChildren(...items(portals[type]));
    const recruiters = `(recruiter OR headhunter OR "talent acquisition")`;
    $("recruiterLinks").replaceChildren(...items([
      ["Recruiters on LinkedIn", `https://www.linkedin.com/search/results/people/?keywords=${q(`${recruiters} IT ${place}`)}`],
      ["Recent hiring posts on LinkedIn", `https://www.linkedin.com/search/results/content/?keywords=${q(`hiring "${role}" ${place}`)}&sortBy=%22date_posted%22`],
      ["Recruiter profiles via Google", `https://www.google.com/search?q=${q(`site:linkedin.com/in ${recruiters} IT "${place}"`)}`],
      ["Recruitment agencies via Google", `https://www.google.com/search?q=${q(`IT recruitment agency ${place}`)}`],
    ]));
  }
  field(searchForm, "country").addEventListener("change", () => {
    field(searchForm, "location").value = COUNTRIES[chosenCountry()].city;
    updateLinks();
  });
  searchForm.addEventListener("input", updateLinks);

  const sameCompany = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

  /** LinkedIn has no open API for people or connections, so these open searches in the user's own session. */
  function linkedInPeople(job: Job) {
    if (!job.company || job.company === "Employer not stated") return [];
    const q = encodeURIComponent;
    const people = "https://www.linkedin.com/search/results/people/?keywords=";
    const contacts = entries.filter((e) => e.kind === "recruiter" && sameCompany(e.company, job.company));
    const add = el("button", { type: "button", className: "link", textContent: "Add a contact" });
    add.addEventListener("click", () => {
      recruiterForm.reset();
      countNote();
      field(recruiterForm, "company").value = job.company;
      field(recruiterForm, "job").value = job.title.slice(0, 150);
      $("recruiters").scrollIntoView();
      field(recruiterForm, "title").focus();
    });
    return [
      ...(contacts.length ? [el("p", { className: "meta", textContent: `Your contacts here: ${contacts.map((c) => [c.title, c.position].filter(Boolean).join(", ")).join("; ")}` })] : []),
      el("ul", { className: "links" },
        el("li", {}, link("Job on LinkedIn", `https://www.linkedin.com/jobs/search/?keywords=${q(`${job.title} ${job.company}`)}&location=${q(COUNTRIES[chosenCountry()].name)}`)),
        el("li", {}, link("Recruiters at this company", `${people}${q(`${job.company} recruiter`)}`)),
        el("li", {}, link("People you know here", `${people}${q(job.company)}&network=${q('["F"]')}`)),
        el("li", {}, add)),
    ];
  }

  function jobItem(job: Job) {
    const prepare = el("button", { type: "button", className: "btn btn-primary", textContent: "Prepare application" });
    prepare.addEventListener("click", () => openApplication(job));
    const save = el("button", { type: "button", className: "btn btn-secondary", textContent: "Save" });
    save.addEventListener("click", () => {
      track({ kind: "job", title: job.title, company: job.company, url: job.url, status: "Saved", followUp: "" });
      save.textContent = "Saved";
      save.disabled = true;
    });
    const posted = job.postedAt ? `, posted ${new Date(job.postedAt).toLocaleDateString()}` : "";
    const location = job.location.length > 100 ? `${job.location.slice(0, 100)}…` : job.location;
    return el("li", {},
      el("h3", {}, link(job.title, job.url)),
      el("p", { className: "meta", textContent: `${job.company}. ${location}` }),
      el("p", { className: "meta", textContent: `Match ${job.score}/100. Via ${job.source}${posted}` }),
      ...(job.matched.length ? [el("p", { className: "meta", textContent: `Matches your profile: ${job.matched.join(", ")}` })] : []),
      ...(job.skip ? [el("p", { className: "warn", textContent: `Skipped: ${job.skip}` })] : []),
      ...(job.warnings.length ? [el("p", { className: "warn", textContent: job.warnings.join(". ") })] : []),
      ...linkedInPeople(job),
      el("div", { className: "actions" }, prepare, save));
  }

  searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    run(searchForm.querySelector("button")!, "searchStatus", "Searching…", async () => {
      const params = new URLSearchParams({ q: value(searchForm, "q"), location: value(searchForm, "location"), country: chosenCountry(), type: chosenType() });
      const { jobs, skipped, failedSources, missingKey } = await api(`/api/admin/jobs?${params}`);
      $("results").replaceChildren(...jobs.map(jobItem));
      $("skippedResults").replaceChildren(...skipped.map(jobItem));
      $("skippedBox").hidden = !skipped.length;
      $("skippedCount").textContent = `${skipped.length} skipped because they do not fit your profile`;
      const failed = failedSources.length ? ` Unavailable right now: ${failedSources.join(", ")}.` : "";
      const missing = missingKey ? ` Set ${missingKey} to add local jobs from Jooble.` : "";
      say("searchStatus", `${jobs.length ? `${jobs.length} jobs that fit your profile, best match first.` : "No matching jobs. Try a broader job title."}${failed}${missing}`);
    });
  });

  // Applications
  function openApplication(job?: Job) {
    applyForm.reset();
    say("applyStatus", "");
    if (job) {
      field(applyForm, "title").value = job.title;
      field(applyForm, "company").value = job.company;
      field(applyForm, "url").value = job.url;
      field(applyForm, "description").value = job.description;
      field(applyForm, "subject").value = `Application: ${job.title}`.slice(0, 200);
    }
    dialog.showModal();
  }

  function trackApplication(status: string) {
    if (!applyForm.reportValidity()) return false;
    track({
      kind: "job", title: value(applyForm, "title"), company: value(applyForm, "company"), url: value(applyForm, "url"),
      status, followUp: status === "Applied" ? inDays(7) : "",
    });
    return true;
  }

  async function cv() {
    return (await import("./pdfGenerator")).buildResumePDF();
  }

  $("ownJob").addEventListener("click", () => openApplication());
  $("closeDialog").addEventListener("click", () => dialog.close());
  field(applyForm, "title").addEventListener("change", () => {
    if (!value(applyForm, "subject")) field(applyForm, "subject").value = `Application: ${value(applyForm, "title")}`;
  });
  applyForm.addEventListener("submit", (event) => event.preventDefault());

  const draftLetter = $<HTMLButtonElement>("draftLetter");
  draftLetter.addEventListener("click", () => {
    if (value(applyForm, "message") && !confirm("Replace the current letter?")) return;
    run(draftLetter, "applyStatus", "Drafting…", async () => {
      const description = value(applyForm, "description");
      const heading = `${value(applyForm, "title")} at ${value(applyForm, "company")}`;
      const { text, stockPhrases } = await api("/api/admin/cover-letter", {
        kind: "letter", notes: value(applyForm, "notes"), jobUrl: value(applyForm, "url"), text: description && `${heading}\n${description}`,
      });
      field(applyForm, "message").value = text;
      say("applyStatus", stockPhrases.length ? `Draft ready. Reword these stock phrases: ${stockPhrases.join(", ")}.` : "Draft ready. Review it before using it.");
    });
  });

  const downloadCv = $<HTMLButtonElement>("downloadCv");
  downloadCv.addEventListener("click", () => run(downloadCv, "applyStatus", "Preparing CV…", async () => {
    const { resumeFileName } = await import("./pdfGenerator");
    (await cv()).save(resumeFileName);
    say("applyStatus", "CV downloaded.");
  }));

  $("openJob").addEventListener("click", async () => {
    const url = value(applyForm, "url");
    if (!isHttp(url)) return say("applyStatus", "Add the job URL first.", true);
    if (!trackApplication("Saved")) return;
    const copied = await navigator.clipboard.writeText(value(applyForm, "message")).then(() => true, () => false);
    window.open(url, "_blank", "noopener");
    say("applyStatus", `${copied ? "Letter copied" : "Copying was blocked, so copy the letter by hand"}. Select “Mark as applied” once you submit.`);
  });

  $("mailApp").addEventListener("click", () => {
    if (!value(applyForm, "to")) return say("applyStatus", "Add the recipient email first.", true);
    if (!trackApplication("Saved")) return;
    const params = `subject=${encodeURIComponent(value(applyForm, "subject"))}&body=${encodeURIComponent(value(applyForm, "message"))}`;
    window.location.href = `mailto:${encodeURIComponent(value(applyForm, "to"))}?${params}`;
    say("applyStatus", "Attach the downloaded CV in your email app, then select “Mark as applied”.");
  });

  const send = $<HTMLButtonElement>("sendApplication");
  send.addEventListener("click", () => {
    if (!applyForm.reportValidity()) return;
    const to = value(applyForm, "to");
    if (!to) return say("applyStatus", "Add the recipient email first.", true);
    if (!confirm(`Send this letter and your CV to ${to}?`)) return;
    run(send, "applyStatus", "Sending…", async () => {
      const pdf = (await cv()).output("datauristring").split("base64,")[1];
      await api("/api/admin/apply", { to, subject: value(applyForm, "subject"), message: value(applyForm, "message"), pdf });
      trackApplication("Applied");
      say("applyStatus", `Sent to ${to}. Find it in your Gmail Sent folder. Follow-up set for 7 days.`);
    });
  });

  $("markApplied").addEventListener("click", () => {
    if (trackApplication("Applied")) say("applyStatus", "Marked as applied. Follow-up set for 7 days.");
  });

  // Recruiters
  const note = field(recruiterForm, "note");
  const countNote = () => {
    $("noteCount").textContent = `${note.value.length} characters. LinkedIn allows 300, or 200 on some free accounts.`;
  };
  note.addEventListener("input", countNote);

  const draftNote = $<HTMLButtonElement>("draftNote");
  draftNote.addEventListener("click", () => {
    if (!recruiterForm.reportValidity()) return;
    if (note.value.trim() && !confirm("Replace the current note?")) return;
    run(draftNote, "recruiterStatus", "Drafting…", async () => {
      const text = `Recruiter: ${value(recruiterForm, "title")}\nPosition: ${value(recruiterForm, "position")}\nCompany: ${value(recruiterForm, "company")}\nTarget role: ${value(recruiterForm, "job") || value(searchForm, "q")}\nLocation: ${value(searchForm, "location")}`;
      note.value = (await api("/api/admin/cover-letter", { kind: "recruiter", text })).text;
      countNote();
      say("recruiterStatus", "Draft ready. Review it before sending.");
    });
  });

  recruiterForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const url = value(recruiterForm, "url");
    const copied = await navigator.clipboard.writeText(note.value.trim()).then(() => true, () => false);
    track({ kind: "recruiter", title: value(recruiterForm, "title"), company: value(recruiterForm, "company"), url, status: "Contacted", followUp: inDays(7), position: value(recruiterForm, "position"), job: value(recruiterForm, "job") });
    if (isHttp(url)) window.open(url, "_blank", "noopener");
    say("recruiterStatus", `Recruiter saved with a follow-up in 7 days. ${copied ? "Note copied." : "Copying was blocked, so copy the note by hand."}`);
  });

  // Backup
  $("exportBtn").addEventListener("click", () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(entries, null, 2)], { type: "application/json" }));
    el("a", { href: url, download: `job-tracker-${dateInput(new Date())}.json` }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1_000);
  });
  const importInput = $<HTMLInputElement>("importInput");
  importInput.addEventListener("change", async () => {
    try {
      const parsed = JSON.parse(await importInput.files![0].text());
      if (!Array.isArray(parsed)) throw new Error("not a backup");
      const known = new Set(entries.map((e) => e.id));
      const added = parsed.map(toEntry).filter((e): e is Entry => e !== null && !known.has(e.id));
      entries.push(...added);
      persist();
      say("trackerStatus", `Imported ${added.length} new entries.`);
    } catch {
      say("trackerStatus", "That file is not a tracker backup. Nothing was changed.", true);
    }
    importInput.value = "";
  });

  $("signOut").addEventListener("click", async () => {
    await fetch("/api/admin/verify", { method: "DELETE" });
    location.reload();
  });

  updateLinks();
  renderTracker();
}
