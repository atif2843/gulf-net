import { useState } from "react";
import { Final } from "../components/sections/FinalCTA";
import { InnerHero } from "../components/sections/InnerHero";

export default function Projects() {
  const [f, setF] = useState("All sectors");
  return (
    <>
      <InnerHero page="projects" />
      <section className="section shell">
        <div className="filters">
          {["All sectors", "Power generation", "Oil & gas", "Heavy industry"].map((x) => (
            <button className={f === x ? "active" : ""} onClick={() => setF(x)}>
              {x}
            </button>
          ))}
        </div>
        <div className="case">
          <small>CASE STUDY TEMPLATE / 01</small>
          <h2>
            Verified project title
            <br />
            <em>pending approval.</em>
          </h2>
          <p>
            This structure is prepared for approved project imagery, equipment details, scope, and
            validated outcomes. No client or result has been fabricated.
          </p>
          <div>
            <b>
              Industry<small>Editable field</small>
            </b>
            <b>
              Equipment<small>Editable field</small>
            </b>
            <b>
              Services<small>Editable field</small>
            </b>
          </div>
        </div>
        <div className="placeholders">
          {[1, 2, 3].map((x) => (
            <article>
              <div>APPROVED PROJECT IMAGE</div>
              <small>PROJECT / 0{x}</small>
              <h3>Case study awaiting verification</h3>
              <p>Structured placeholder for approved project content.</p>
            </article>
          ))}
        </div>
      </section>
      <Final />
    </>
  );
}
