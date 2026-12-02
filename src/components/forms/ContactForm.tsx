import { useEffect, useRef, useState, type FormEvent } from "react";
import { solutions } from "../../data/solutions";
import { trackAnalyticsEvent } from "../../utils/analytics";

export function ContactForm() {
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<{ title: string; message: string; success: boolean } | null>(
    null,
  );
  const dialogRef = useRef<HTMLDialogElement>(null);
  const invalidFieldRef = useRef<HTMLElement | null>(null);
  const startedRef = useRef(false);

  useEffect(() => {
    if (result && dialogRef.current && !dialogRef.current.open) {
      dialogRef.current.showModal();
    }
  }, [result]);

  async function sendEnquiry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    const form = event.currentTarget;
    const invalid = form.querySelector<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(
      "input:invalid, select:invalid, textarea:invalid",
    );
    if (invalid) {
      invalidFieldRef.current = invalid;
      const messages: Record<string, string> = {
        name: "Please enter your name.",
        email: "Please enter a valid email address.",
        service: "Please select a service area.",
        message: "Please enter a message.",
      };
      setResult({
        title: "Check your details",
        message: messages[invalid.name] ?? invalid.validationMessage,
        success: false,
      });
      return;
    }
    const data = new FormData(form);
    const value = (name: string) => String(data.get(name) ?? "").trim();
    if (!value("name") || !value("message")) {
      const missing = !value("name") ? "name" : "message";
      invalidFieldRef.current = form.querySelector(`[name="${missing}"]`);
      setResult({
        title: "Check your details",
        message: missing === "name" ? "Please enter your name." : "Please enter a message.",
        success: false,
      });
      return;
    }
    setSending(true);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: value("name"),
          company: value("company"),
          email: value("email"),
          phone: value("phone"),
          service: value("service"),
          message: value("message"),
        }),
      });
      const result: unknown = await response.json();
      if (
        !response.ok ||
        typeof result !== "object" ||
        result === null ||
        !("message" in result) ||
        result.message !== "Enquiry submitted."
      ) {
        throw new Error("Enquiry could not be confirmed.");
      }
      trackAnalyticsEvent("generate_lead");
      startedRef.current = false;
      form.reset();
      setResult({
        title: "Enquiry submitted",
        message:
          "confirmationAccepted" in result && result.confirmationAccepted === true
            ? "Thank you. Your enquiry has been submitted to GULF NET, and a confirmation email is on its way."
            : "Your enquiry has been submitted to GULF NET, but we couldn't confirm the email to you. There is no need to resubmit.",
        success: true,
      });
    } catch {
      setResult({
        title: "Enquiry not confirmed",
        message:
          "We couldn't confirm your enquiry. Please email info@gulf-net.com directly before trying again.",
        success: false,
      });
    } finally {
      setSending(false);
    }
  }

  return (
    <form className="enquiry-form" onSubmit={sendEnquiry} aria-busy={sending} noValidate>
      <div>
        <div className="eyebrow hero-eyebrow">
          <span /> PROJECT ENQUIRY
        </div>
        <h3>Tell us what you need.</h3>
        <p>Fields marked * are required.</p>
      </div>
      <fieldset
        className="enquiry-fields"
        disabled={sending}
        onFocus={() => {
          if (!startedRef.current) {
            startedRef.current = trackAnalyticsEvent("contact_form_start");
          }
        }}
      >
        <label>
          Name *<input name="name" autoComplete="name" required maxLength={100} />
        </label>
        <label>
          Company
          <input name="company" autoComplete="organization" maxLength={150} />
        </label>
        <label>
          Email *<input name="email" type="email" autoComplete="email" required maxLength={254} />
        </label>
        <label>
          Phone
          <input name="phone" type="tel" autoComplete="tel" maxLength={40} />
        </label>
        <label className="enquiry-wide">
          Service of interest *
          <select name="service" defaultValue="" required>
            <option value="" disabled>
              Select a service area
            </option>
            {solutions.map((solution) => (
              <option key={solution.slug} value={solution.title}>
                {solution.title}
              </option>
            ))}
          </select>
        </label>
        <label className="enquiry-wide">
          Message *
          <textarea name="message" rows={5} required maxLength={3000} />
        </label>
      </fieldset>
      <p className="enquiry-privacy">
        Your details will be emailed to GULF NET to respond to your enquiry. Please avoid including
        sensitive information.
      </p>
      <button className="button button-primary" type="submit" disabled={sending}>
        {sending ? "Sending…" : "Send enquiry"} <span aria-hidden="true">→</span>
      </button>
      <dialog
        ref={dialogRef}
        className="enquiry-dialog"
        aria-labelledby="enquiry-dialog-title"
        aria-describedby="enquiry-dialog-message"
        onClose={() => {
          setResult(null);
          invalidFieldRef.current?.focus();
          invalidFieldRef.current = null;
        }}
      >
        <div className={result?.success ? "enquiry-dialog-mark success" : "enquiry-dialog-mark"}>
          {result?.success ? "✓" : "!"}
        </div>
        <h2 id="enquiry-dialog-title">{result?.title}</h2>
        <p id="enquiry-dialog-message">{result?.message}</p>
        <button
          className="button button-primary"
          type="button"
          onClick={() => dialogRef.current?.close()}
        >
          Close
        </button>
      </dialog>
    </form>
  );
}
