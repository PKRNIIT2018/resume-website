import { ImapFlow } from "imapflow";

// Profesia.sk has no public job API, so its jobs come from the alert emails it sends to the site owner's Gmail.
const SENDER = "support@profesia.sk"; // Also sends application confirmations, hence the subject check.
const ALERT_SUBJECT = /\d+\s+(nov\p{L}+ pracovn\p{L}+ pon|new jobs?\b)/iu;
const MAX_AGE_DAYS = 14;
const MAX_EMAILS = 30;

export interface AlertJob {
  title: string;
  company: string;
  location: string;
  /** Redirects to a link that signs in to the owner's Profesia account. Never show, store or send it. */
  trackingUrl: string;
  postedAt?: Date | string;
}

const decode = (text: string) =>
  text
    .replace(/<[^>]+>/g, " ")
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Math.min(Number(code), 0x10ffff)))
    .replace(/&nbsp;/g, " ").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();

/** Each job is a title link followed by a div holding the company and the place on separate lines. */
export function parseAlert(html: string): AlertJob[] {
  return [...html.matchAll(/<a [^>]*href="(https:\/\/[\w.-]+\.profesia\.sk\/[^"]+)"[^>]*>([^<]+)<\/a>\s*<div[^>]*>([\s\S]*?)<\/div>/g)].map(
    ([, trackingUrl, title, details]) => {
      const [company = "", location = ""] = details.split(/<br\s*\/?>/).map(decode).filter(Boolean);
      return { title: decode(title), company, location, trackingUrl: trackingUrl.replace(/&amp;/g, "&") };
    }
  );
}

/** Keeps only the job's public address, which drops the sign-in code. */
export function cleanJobUrl(location: string | null): string | null {
  if (!location || !URL.canParse(location)) return null;
  const url = new URL(location);
  return /(^|\.)profesia\.sk$/.test(url.hostname) && /^\/(en\/)?(praca|work)\/.*O\d+/.test(url.pathname) ? `https://www.profesia.sk${url.pathname}` : null;
}

export async function resolveJobUrl(trackingUrl: string): Promise<string | null> {
  try {
    const response = await fetch(trackingUrl, { redirect: "manual", signal: AbortSignal.timeout(8_000) });
    return cleanJobUrl(response.headers.get("location"));
  } catch {
    return null;
  }
}

type BodyNode = { type: string; part?: string; childNodes?: BodyNode[] };
const htmlPart = (node: BodyNode): string | undefined =>
  node.type === "text/html" ? node.part ?? "1" : node.childNodes?.map(htmlPart).find(Boolean);

/** Reads recent alerts, newest first. The mailbox is opened read-only, so nothing is changed or marked as read. */
export async function fetchAlertJobs(user: string, pass: string): Promise<AlertJob[]> {
  const client = new ImapFlow({
    host: "imap.gmail.com", port: 993, secure: true, logger: false,
    auth: { user, pass }, connectionTimeout: 10_000, greetingTimeout: 10_000, socketTimeout: 15_000,
  });
  client.on("error", () => client.close()); // Without a listener a dropped connection would crash the process.
  try {
    await client.connect();
    await client.mailboxOpen("INBOX", { readOnly: true });
    const found = await client.search({ from: SENDER, since: new Date(Date.now() - MAX_AGE_DAYS * 86_400_000) }, { uid: true });
    if (!found || !found.length) return [];

    const messages = await client.fetchAll(found, { envelope: true, bodyStructure: true, internalDate: true }, { uid: true });
    const alerts = messages
      .filter((m) => ALERT_SUBJECT.test(m.envelope?.subject ?? "") && m.envelope?.from?.[0]?.address?.toLowerCase() === SENDER)
      .slice(-MAX_EMAILS)
      .reverse();

    const jobs: AlertJob[] = [];
    for (const message of alerts) {
      const part = message.bodyStructure && htmlPart(message.bodyStructure as BodyNode);
      if (!part) continue;
      const { content } = await client.download(message.uid, part, { uid: true, maxBytes: 1_000_000 });
      if (!content) continue;
      const chunks: Buffer[] = [];
      for await (const chunk of content) chunks.push(chunk);
      jobs.push(...parseAlert(Buffer.concat(chunks).toString("utf8")).map((job) => ({ ...job, postedAt: message.internalDate })));
    }
    return jobs;
  } finally {
    client.close();
  }
}
