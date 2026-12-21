import assert from "node:assert/strict";
import { test } from "node:test";
import { cleanJobUrl, parseAlert } from "./profesia.ts";

test("reads jobs from an alert and ignores other links", () => {
  const html = `<a href="https://r.sending1.profesia.sk/tr/cl/logo"><img/></a>
    <td><a style="x" href="https://r.sending1.profesia.sk/tr/cl/abc">Business Analyst &amp; Owner (m/f)</a><div style="y">Acme s.r.o.<br/>Hlavn&#225; 1, Bratislava<br/></div></td>
    <a href="https://evil.example/x">Fake job</a><div>Fake<br/>Nowhere</div>`;
  assert.deepEqual(parseAlert(html), [
    { title: "Business Analyst & Owner (m/f)", company: "Acme s.r.o.", location: "Hlavná 1, Bratislava", trackingUrl: "https://r.sending1.profesia.sk/tr/cl/abc" },
  ]);
});

test("removes the sign-in code and rejects other addresses", () => {
  assert.equal(cleanJobUrl("https://www.profesia.sk/praca/acme/O123?rulogin=secret&eid=1"), "https://www.profesia.sk/praca/acme/O123");
  for (const bad of ["https://evil.example/praca/acme/O123", "https://notprofesia.sk/praca/acme/O1", "https://www.profesia.sk/delete_offer_agent.php?rulogin=x", "nope", null]) {
    assert.equal(cleanJobUrl(bad), null);
  }
});
