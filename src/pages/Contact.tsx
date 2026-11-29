import { ContactForm } from "../components/forms/ContactForm";
import { go } from "../utils/navigation";
import { Icon } from "../components/ui/Icon";

export default function Contact() {
  return (
    <>
      <section className="contact-hero">
        <div className="shell">
          <p>
            <button onClick={() => go("home")}>Home</button> / Contact
          </p>
          <small>TECHNICAL ENQUIRIES</small>
          <h1>
            Tell us what your
            <br />
            <em>operation needs.</em>
          </h1>
          <b>
            Share your equipment, service requirement, and project context. We will route your
            enquiry to the appropriate regional engineering specialist.
          </b>
        </div>
      </section>
      <section className="contact shell">
        <ContactForm />
        <aside>
          <small className="label">REGIONAL NETWORK</small>
          <h2>
            Global coordination.
            <br />
            <em>Local response.</em>
          </h2>
          {[
            ["Europe", "United Kingdom"],
            ["Middle East", "Saudi Arabia · UAE"],
            ["Asia", "India"],
            ["Africa", "Uganda"],
          ].map((x) => (
            <div>
              <Icon name="pin" />
              <p>
                <small>{x[0]}</small>
                <b>{x[1]}</b>
                <span>Office information pending verification</span>
              </p>
            </div>
          ))}
          <a href="mailto:info@tesgl.com">
            <Icon name="mail" /> info@tesgl.com
          </a>
        </aside>
      </section>
    </>
  );
}
