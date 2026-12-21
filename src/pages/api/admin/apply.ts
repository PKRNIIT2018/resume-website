import type { APIRoute } from "astro";
import { getSecret } from "astro:env/server";
import { createHash } from "node:crypto";
import nodemailer from "nodemailer";
import { resumeData } from "../../../data/resumeData";
import { json, rejectAdminRequest } from "../../../utils/adminSession";

export const prerender = false;

const MAX_PDF_BASE64 = 3_000_000;

// ponytail: per-instance duplicate guard, use a shared store if double sends ever slip through.
const DUPLICATE_WINDOW_MS = 24 * 60 * 60 * 1000;
const sent = new Map<string, number>();

export const POST: APIRoute = async (context) => {
  const rejected = rejectAdminRequest(context, "apply", 10);
  if (rejected) return rejected;

  const body = await context.request.json().catch(() => null);
  const { to, subject, message, pdf } = (body ?? {}) as Record<string, unknown>;
  if (typeof to !== "string" || to.length > 254 || !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(to)) {
    return json({ error: "Enter one valid recipient email address." }, 400);
  }
  if (typeof subject !== "string" || !subject.trim() || subject.length > 200 || /[\r\n]/.test(subject)) {
    return json({ error: "Enter a subject of up to 200 characters." }, 400);
  }
  if (typeof message !== "string" || message.trim().length < 50 || message.length > 10_000) {
    return json({ error: "The letter must be between 50 and 10,000 characters." }, 400);
  }
  // "JVBERi0" is base64 for the "%PDF-" signature.
  if (typeof pdf !== "string" || pdf.length > MAX_PDF_BASE64 || !/^JVBERi0[A-Za-z0-9+/]+=*$/.test(pdf)) {
    return json({ error: "The CV attachment is invalid." }, 400);
  }

  // Google shows app passwords in groups of four; the spaces are not part of the password.
  const pass = getSecret("GMAIL_APP_PASSWORD")?.replace(/\s/g, "");
  if (!pass) {
    return json({ error: "Gmail sending is not configured. Use “Open in email app” instead." }, 503);
  }

  const key = createHash("sha256").update(JSON.stringify([to.toLowerCase(), subject, message])).digest("hex");
  if (Date.now() - (sent.get(key) ?? 0) < DUPLICATE_WINDOW_MS) {
    return json({ error: "This exact application was already sent to that address. Nothing was sent again." }, 409);
  }
  sent.set(key, Date.now());

  const { name, email } = resumeData.personalInfo;
  try {
    await nodemailer
      .createTransport({
        service: "gmail",
        auth: { user: email, pass },
        connectionTimeout: 10_000,
        greetingTimeout: 10_000,
        socketTimeout: 30_000,
      })
      .sendMail({
        from: { name, address: email },
        to,
        subject: subject.trim(),
        text: message.trim(),
        attachments: [{ filename: `Resume_${name.replace(/\s+/g, "_")}.pdf`, content: pdf, encoding: "base64", contentType: "application/pdf" }],
      });
  } catch (error) {
    sent.delete(key);
    const code = (error as { code?: string }).code;
    console.error("Application email failed:", code);
    if (code === "EAUTH") return json({ error: "Gmail rejected the sign-in. Check GMAIL_APP_PASSWORD. Nothing was sent." }, 502);
    if (code === "EENVELOPE") return json({ error: "Gmail rejected the recipient address. Nothing was sent." }, 502);
    return json({ error: "Could not confirm the email was sent. Check your Gmail Sent folder before retrying." }, 502);
  }
  return json({ ok: true });
};
