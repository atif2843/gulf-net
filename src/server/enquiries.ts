import { Resend } from "resend";
import type { SupabaseClient } from "@supabase/supabase-js";

export type NewEnquiry = { name: string; company: string; email: string; phone: string; service: string; message: string };
export type EnquirySummary = { id: string; name: string; company: string; email: string; service: string; status: "new" | "replied"; createdAt: string };
export type EnquiryDetail = EnquirySummary & {
  phone: string;
  message: string;
  replies: { id: string; adminEmail: string; subject: string; body: string; createdAt: string }[];
};

export class EnquiryError extends Error {
  readonly code: "not_found" | "send_failed" | "unavailable";
  constructor(code: "not_found" | "send_failed" | "unavailable") {
    super(code);
    this.code = code;
  }
}

export const replyLimit = 5000;
const supportAddress = "info@gulf-net.com";

export async function saveEnquiry(db: SupabaseClient, enquiry: NewEnquiry) {
  const { error } = await db.from("analytics_enquiries").insert(enquiry);
  if (error) throw new EnquiryError("unavailable");
}

function summary(row: Record<string, unknown>): EnquirySummary {
  return {
    id: String(row.id), name: String(row.name), company: String(row.company ?? ""), email: String(row.email),
    service: String(row.service), status: row.status === "replied" ? "replied" : "new", createdAt: String(row.created_at),
  };
}

export async function listEnquiries(db: SupabaseClient): Promise<EnquirySummary[]> {
  const { data, error } = await db
    .from("analytics_enquiries")
    .select("id, name, company, email, service, status, created_at")
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) throw new EnquiryError("unavailable");
  return (data ?? []).map(summary);
}

export async function getEnquiry(db: SupabaseClient, id: string): Promise<EnquiryDetail> {
  const { data, error } = await db.from("analytics_enquiries").select("*").eq("id", id).maybeSingle();
  if (error) throw new EnquiryError("unavailable");
  if (!data) throw new EnquiryError("not_found");
  const { data: replies, error: replyError } = await db
    .from("analytics_enquiry_replies")
    .select("id, admin_email, subject, body, created_at")
    .eq("enquiry_id", id)
    .order("created_at", { ascending: true });
  if (replyError) throw new EnquiryError("unavailable");
  return {
    ...summary(data),
    phone: String(data.phone ?? ""),
    message: String(data.message),
    replies: (replies ?? []).map((reply) => ({
      id: String(reply.id), adminEmail: String(reply.admin_email), subject: String(reply.subject),
      body: String(reply.body), createdAt: String(reply.created_at),
    })),
  };
}

export type ReplyMailer = (message: { from: string; to: string; replyTo: string; bcc: string; subject: string; text: string }) => Promise<void>;

export function resendMailer(apiKey = process.env.RESEND_API_KEY): ReplyMailer {
  return async (message) => {
    if (!apiKey) throw new EnquiryError("send_failed");
    try {
      const { error } = await new Resend(apiKey).emails.send(message, { signal: AbortSignal.timeout(10000) } as never);
      if (error) throw new EnquiryError("send_failed");
    } catch (error) {
      throw error instanceof EnquiryError ? error : new EnquiryError("send_failed");
    }
  };
}

export function replySubject(service: string) {
  return `Re: GULF NET enquiry: ${service.replace(/[\r\n\x00-\x1f\x7f]/g, " ").slice(0, 150)}`;
}

// Returns whether the reply was recorded; the email itself has already been sent when this resolves.
export async function replyToEnquiry(
  db: SupabaseClient,
  mailer: ReplyMailer,
  enquiry: EnquiryDetail,
  adminEmail: string,
  body: string,
): Promise<{ recorded: boolean }> {
  const subject = replySubject(enquiry.service);
  await mailer({
    from: process.env.ENQUIRY_REPLY_FROM || "GULF NET <info@send.gulf-net.com>",
    to: enquiry.email,
    replyTo: supportAddress,
    bcc: supportAddress,
    subject,
    text: `${body}\n\n--\nGULF NET\n${supportAddress}`,
  });
  const { error } = await db.from("analytics_enquiry_replies").insert({ enquiry_id: enquiry.id, admin_email: adminEmail, subject, body });
  if (error) return { recorded: false };
  const { error: updateError } = await db
    .from("analytics_enquiries")
    .update({ status: "replied", replied_at: new Date().toISOString() })
    .eq("id", enquiry.id);
  return { recorded: !updateError };
}
