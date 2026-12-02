import { useState } from "react";
import { getAnalyticsConsent, setAnalyticsConsent } from "../utils/analytics";

export function AnalyticsConsent() {
  const [open, setOpen] = useState(getAnalyticsConsent() === null);
  const [error, setError] = useState(false);

  function choose(value: "granted" | "denied") {
    if (setAnalyticsConsent(value)) {
      setError(false);
      setOpen(false);
    } else {
      setError(true);
    }
  }

  return (
    <>
      <button className="analytics-preferences" type="button" onClick={() => setOpen(true)}>
        Analytics preferences
      </button>
      {open && (
        <section className="analytics-consent" aria-label="Analytics preferences">
          <div>
            <h2>Analytics preferences</h2>
            <p>
              With your permission, we use Google Analytics to understand how visitors use this site.
              You can change your choice at any time using Analytics preferences.
            </p>
            {error && <p role="alert">Your choice could not be saved. Check your browser settings.</p>}
          </div>
          <div className="analytics-consent-actions">
            <button type="button" onClick={() => choose("denied")}>Decline</button>
            <button type="button" onClick={() => choose("granted")}>Allow analytics</button>
          </div>
        </section>
      )}
    </>
  );
}
