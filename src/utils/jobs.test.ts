import assert from "node:assert/strict";
import { test } from "node:test";
import { htmlToText, rankJob } from "./jobs.ts";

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

test("flags German and US-only roles and ranks them lower", () => {
  const german = rankJob({ ...raw, title: "Business Analyst (m/w/d)" }, "business analyst");
  const us = rankJob({ ...raw, location: "Remote: USA" }, "business analyst");
  assert.deepEqual(german?.warnings, ["German may be required"]);
  assert.deepEqual(us?.warnings, ["Location may exclude Slovakia"]);
  assert.ok(us!.score < rankJob(raw, "business analyst")!.score);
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
  assert.deepEqual(czech?.warnings, ["Czech may be required"]);
  assert.equal(rankJob({ ...raw, postedAt: 1794625998740 }, "business analyst")?.postedAt?.slice(0, 4), "2026");
});

test("strips scripts from HTML", () => {
  assert.equal(htmlToText("<script>x()</script><b>A &amp; B</b>"), "A & B");
});
