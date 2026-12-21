import type { APIRoute } from "astro";
import { getSecret } from "astro:env/server";
import { resumeData } from "../../../data/resumeData";
import { json, rejectAdminRequest } from "../../../utils/adminSession";
import { isCountry, isSearchType, joobleKeyName } from "../../../utils/countries";
import { searchJobs } from "../../../utils/jobs";

export const prerender = false;

export const GET: APIRoute = async (context) => {
  const rejected = rejectAdminRequest(context, "jobs", 30);
  if (rejected) return rejected;

  const params = context.url.searchParams;
  const query = params.get("q")?.trim() ?? "";
  const location = params.get("location")?.trim() ?? "";
  const country = params.get("country") ?? "SK";
  const type = params.get("type") ?? "jobs";
  if (query.length < 2 || query.length > 100 || location.length > 100) return json({ error: "Enter a job title to search." }, 400);
  if (!isCountry(country) || !isSearchType(type)) return json({ error: "Choose a listed country and job type." }, 400);

  const pass = getSecret("GMAIL_APP_PASSWORD")?.replace(/\s/g, "");
  return json(await searchJobs({
    query, location, country, type, joobleKey: getSecret(joobleKeyName(country)),
    mailbox: pass ? { user: resumeData.personalInfo.email, pass } : undefined,
  }));
};
