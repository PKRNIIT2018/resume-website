import assert from "node:assert/strict";
import { test } from "node:test";
import { htmlToText, rankJob, withDeadline } from "./jobs.ts";

const raw = {
  title: "Senior Business Analyst", company: "Acme", location: "Remote: Europe", url: "https://example.com/1",
  source: "Test", postedAt: "1795107655", description: "<p>Agile, Jira &amp; user stories. UAT with stakeholders.</p>",
};

test("ranks a matching job and parses unix dates", () => {
  const job = rankJob(raw, "business analyst");
  assert.ok(job && job.score > 60);
  assert.deepEqual(job.warnings, []);
  assert.ok(job.matched.includes("uat") && job.matched.includes("stakeholder"));
  assert.equal(job.postedAt?.slice(0, 4), "2026");
});

test("drops irrelevant jobs and unsafe links", () => {
  assert.equal(rankJob({ ...raw, title: "Truck Driver", description: "" }, "business analyst"), null);
  assert.equal(rankJob({ ...raw, url: "javascript:alert(1)" }, "business analyst"), null);
});

test("does not match terms inside other words", () => {
  const job = rankJob({ ...raw, description: "Maintain capital plans" }, "business analyst");
  assert.ok(job && !job.matched.includes("ai") && !job.matched.includes("api"));
});

const skipFor = (description: string, title = raw.title) => rankJob({ ...raw, title, description }, "business analyst")?.skip;

test("skips jobs that require a language the profile lacks", () => {
  for (const text of [
    "Fluency in German (C1+).", "Verhandlungssichere Deutsch- und Englischkenntnisse", "Deutsch mindestens B2",
    "Candidate must be able to speak German & English proficiently", "Do you have professional proficiency in both German and English?",
    "Solid communication skills in English, German. Any other languages would be an asset",
    "nemecký jazyk na úrovni B2",
  ]) assert.equal(skipFor(text), "German required", text);
  assert.equal(skipFor("Fluency in Czech is a must(!) and English at least B2"), "Czech required");
  assert.equal(skipFor("English at C1. Polish at B2/C1 Nice to have Very good German"), "Polish required");
  assert.equal(skipFor("Fluent Russian and advanced English (C1 preferred)"), "Russian required");
  for (const title of ["Business Analyst - German speaker", "Business Analyst with German (Shared Services)"]) assert.equal(skipFor("", title), "German required", title);
  assert.equal(skipFor("", "Business Analyst - English/Spanish - Full Remote"), "Spanish required");
});

test("keeps jobs where the language is optional or about the market", () => {
  for (const text of [
    "Excellent English skills; German is an advantage.", "Fluent English is required; German is not mandatory",
    "Deutschkenntnisse sind von Vorteil", "Nice to Have Additional European languages — German, French, Spanish, or Dutch are a real asset",
    "Fluent English. Czech or Slovak is a plus.", "Sie kommunizieren sicher in Deutsch oder Englisch",
    "a broader portfolio of German-speaking lenders", "Knowledge of the German market", "Part of the Deutsche Telekom Group",
    "Based in the Czech Republic or Slovakia, fluent English", "nemecký jazyk výhodou",
  ]) assert.equal(skipFor(text), undefined, text);
});

test("skips other requirements that cannot be met", () => {
  assert.equal(rankJob({ ...raw, location: "Remote: USA" }, "business analyst")?.skip, "Not open to Slovakia");
  assert.equal(skipFor("", "Business Analyst Internship"), "Student or trainee role");
  assert.equal(skipFor("", "Junior Business Analyst (part-time for students)"), "Student or trainee role");
  assert.equal(skipFor("Work with a business analyst. Agile, Jira, SQL, API.", "Full Stack Engineer"), "Different kind of role");
  assert.equal(skipFor("EU citizenship is required"), "Citizenship or security clearance required");
  assert.equal(skipFor("We hire regardless of citizenship status"), undefined);
  assert.equal(skipFor("Sell things", "Business Development Manager"), "Different kind of role");
  assert.deepEqual(rankJob({ ...raw, title: "Business Analyst (m/w/d)" }, "business analyst")?.warnings, ["German may be required"]);
});

test("tolerates query regex characters and bad dates", () => {
  assert.ok(rankJob({ ...raw, title: "C++ (senior)", postedAt: "nope" }, "c++ (senior)"));
});

test("boosts local jobs, capped at 100", () => {
  const short = { ...raw, description: "" };
  assert.ok(rankJob({ ...short, local: true }, "business analyst")!.score > rankJob(short, "business analyst")!.score);
  assert.ok(rankJob({ ...raw, local: true }, "business analyst")!.score <= 100);
});

test("flags work permits only for on-site jobs outside Slovakia, without lowering the score", () => {
  const local = { ...raw, local: true };
  assert.deepEqual(rankJob(local, "business analyst", "SK")?.warnings, []);
  assert.deepEqual(rankJob(raw, "business analyst", "AT")?.warnings, []);
  const abroad = rankJob(local, "business analyst", "AT")!;
  assert.deepEqual(abroad.warnings, ["May need a work permit"]);
  assert.equal(abroad.score, rankJob(local, "business analyst", "SK")!.score);
});

test("includes related roles only when asked", () => {
  const related = { ...raw, title: "Program Manager (Delivery Lead)", description: "" };
  assert.equal(rankJob(related, "business analyst", "CZ"), null);
  assert.ok(rankJob(related, "business analyst", "CZ", true));
});

test("detects the ad language and millisecond dates", () => {
  const czech = rankJob({ ...raw, description: "Děláme řešení průběžně, měříme a zlepšujeme výběr, péče o klienty, příběh měsíce." }, "business analyst", "CZ");
  assert.equal(czech?.skip, "Written in Czech");
  assert.equal(rankJob({ ...raw, postedAt: 1794625998740 }, "business analyst")?.postedAt?.slice(0, 4), "2026");
});

test("strips scripts from HTML", () => {
  assert.equal(htmlToText("<script>x()</script><b>A &amp; B</b>"), "A & B");
});

test("gives up on a stalled source", async () => {
  await assert.rejects(withDeadline(new Promise(() => {}), 10), /Timed out/);
  assert.equal(await withDeadline(Promise.resolve(1), 1_000), 1);
});
