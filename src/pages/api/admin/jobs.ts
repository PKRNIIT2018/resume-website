import type { APIRoute } from "astro";
import { getSecret } from "astro:env/server";
import { json, rejectAdminRequest } from "../../../utils/adminSession";
import { searchJobs } from "../../../utils/jobs";

export const prerender = false;

export const GET: APIRoute = async (context) => {
  const rejected = rejectAdminRequest(context, "jobs", 30);
  if (rejected) return rejected;

  const query = context.url.searchParams.get("q")?.trim() ?? "";
  const location = context.url.searchParams.get("location")?.trim() ?? "";
  if (query.length < 2 || query.length > 100 || location.length > 100) return json({ error: "Enter a job title to search." }, 400);

  return json(await searchJobs(query, location, getSecret("JOOBLE_API_KEY")));
};
