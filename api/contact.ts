import type { IncomingMessage, ServerResponse } from "node:http";
import { Resend } from "resend";
import { solutions } from "../src/data/solutions.ts";
import { confirmationEmail } from "../src/server/confirmationEmail.ts";
import { adminDatabase } from "../src/server/adminAuth.ts";
import { saveEnquiry, type NewEnquiry } from "../src/server/enquiries.ts";

type ContactRequest = IncomingMessage & { body?: unknown };

function respond(
  res: ServerResponse,
  status: number,
  message: string,
  confirmationAccepted?: boolean,
) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(
    JSON.stringify({
      message,
      ...(confirmationAccepted === undefined ? {} : { confirmationAccepted }),
    }),
  );
}

export default async function handler(req: ContactRequest, res: ServerResponse) {
  return handleContact(req, res, process.env.RESEND_API_KEY);
}

async function storeEnquiry(enquiry: NewEnquiry) {
  await saveEnquiry(adminDatabase(), enquiry);
}

export async function handleContact(
  req: ContactRequest,
  res: ServerResponse,
  apiKey: string | undefined,
  store: (enquiry: NewEnquiry) => Promise<void> = storeEnquiry,
) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    respond(res, 405, "Method not allowed.");
    return;
  }

  if (!req.headers["content-type"]?.toLowerCase().startsWith("application/json")) {
    respond(res, 415, "Content type must be application/json.");
    return;
  }

  if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
    respond(res, 400, "Please check your enquiry and try again.");
    return;
  }

  const body = req.body as Record<string, unknown>;
  const fields = ["name", "company", "email", "phone", "service", "message"] as const;
  if (fields.some((field) => typeof body[field] !== "string")) {
    respond(res, 400, "Please check your enquiry and try again.");
    return;
  }
  const [name, company, email, phone, service, message] = fields.map((field) =>
    (body[field] as string).trim(),
  );
  if (
    !name ||
    name.length > 100 ||
    company.length > 150 ||
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    phone.length > 40 ||
    !solutions.some((solution) => solution.title === service) ||
    !message ||
    message.length > 3000
  ) {
    respond(res, 400, "Please check your enquiry and try again.");
    return;
  }

  if (!apiKey) {
    console.error("Contact form is missing RESEND_API_KEY.");
    respond(res, 500, "The enquiry service is unavailable.");
    return;
  }

  const resend = new Resend(apiKey);
  try {
    const { error } = await resend.emails.send({
      from: "GULF NET <info@send.gulf-net.com>",
      to: "info@gulf-net.com",
      replyTo: email,
      subject: `GULF NET enquiry: ${service}`,
      text: [
        `Name: ${name}`,
        `Company: ${company || "Not provided"}`,
        `Email: ${email}`,
        `Phone: ${phone || "Not provided"}`,
        `Service of interest: ${service}`,
        "",
        message,
      ].join("\n"),
    });

    if (error) {
      let detail = error.message.replace(/[\r\n\x00-\x1f\x7f]/g, " ");
      for (const value of [apiKey, name, company, email, phone, message]) {
        if (value.length >= 3) detail = detail.split(value).join("[redacted]");
      }
      detail = detail.replace(/[^\s@]+@[^\s@]+\.[^\s@]+/g, "[email redacted]");
      console.error(
        "Resend rejected a contact enquiry:",
        error.name,
        `(HTTP ${error.statusCode ?? "unknown"})`,
        detail.slice(0, 500),
      );
      respond(res, 502, "The enquiry service could not accept your message.");
      return;
    }
  } catch {
    console.error("Failed to reach Resend for a contact enquiry.");
    respond(res, 502, "The enquiry service could not confirm your message.");
    return;
  }

  // The admin inbox is best effort so a database outage never loses or fails an enquiry that was emailed.
  try {
    await store({ name, company, email, phone, service, message });
  } catch {
    console.error("A contact enquiry could not be stored for the admin inbox.");
  }

  let confirmationAccepted = false;
  try {
    const { error } = await resend.emails.send(
      {
        from: "GULF NET <info@send.gulf-net.com>",
        to: email,
        replyTo: "info@gulf-net.com",
        subject: "We received your enquiry | GULF NET",
        ...confirmationEmail({ name, company, email, phone, service, message }),
      },
      { signal: AbortSignal.timeout(5000) },
    );
    if (error) {
      console.error("Resend rejected an enquiry confirmation:", error.name);
    } else {
      confirmationAccepted = true;
    }
  } catch {
    console.error("Failed to send an enquiry confirmation through Resend.");
  }
  respond(res, 200, "Enquiry submitted.", confirmationAccepted);
}
