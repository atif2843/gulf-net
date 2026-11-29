import { Final } from "../components/sections/FinalCTA";
import { InnerHero } from "../components/sections/InnerHero";
import { facilities, imgs } from "../data/siteContent";
import { go } from "../utils/navigation";
import { Heading } from "../components/ui/Heading";
import { Icon } from "../components/ui/Icon";

export default function Facilities() {
  return (
    <>
      <InnerHero page="facilities" />
      <section className="section shell">
        <Heading
          label="FACILITY NETWORK"
          title={
            <>
              The infrastructure behind
              <br />
              <em>dependable delivery.</em>
            </>
          }
        />
        <div className="facility-list">
          {facilities.map((x, i) => (
            <article>
              <img src={imgs[x[1] as keyof typeof imgs]} />
              <section>
                <small>FAC / 0{i + 1}</small>
                <h2>{x[0]}</h2>
                <p>
                  Purpose-built capability combining specialist teams, calibrated equipment,
                  documented processes, and rigorous quality controls.
                </p>
                {[
                  "Specialist engineering teams",
                  "Controlled technical processes",
                  "Inspection and verification",
                ].map((y) => (
                  <b>
                    <Icon name="check" />
                    {y}
                  </b>
                ))}
                <button onClick={() => go("contact")}>
                  Discuss your requirement <Icon />
                </button>
              </section>
            </article>
          ))}
        </div>
      </section>
      <Final />
    </>
  );
}
