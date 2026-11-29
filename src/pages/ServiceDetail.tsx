import { Editorial } from "../components/sections/Editorial";
import { Final } from "../components/sections/FinalCTA";
import { Band } from "../components/sections/Band";
import { Method } from "../components/sections/Method";
import { imgs } from "../data/siteContent";
import { go } from "../utils/navigation";
import { Button } from "../components/ui/Button";
import { Heading } from "../components/ui/Heading";
import { Icon } from "../components/ui/Icon";

export default function ServiceDetail() {
  return (
    <>
      <section className="detail">
        <img src={imgs.people} />
        <div />
        <section className="shell">
          <p>
            <button onClick={() => go("home")}>Home</button> /{" "}
            <button onClick={() => go("services")}>Expertise</button> / Repair & Refurbishment
          </p>
          <small>SRV / 01</small>
          <h1>
            Repair &<br />
            <em>Refurbishment.</em>
          </h1>
          <b>
            Restoring mechanical integrity, dimensional accuracy, and operational confidence in
            critical rotating equipment.
          </b>
          <Button onClick={() => go("contact")}>Enquire about this service</Button>
        </section>
      </section>
      <Editorial />
      <section className="section capabilities">
        <div className="shell">
          <Heading
            dark
            label="TECHNICAL CAPABILITIES"
            title={
              <>
                Specialist processes.
                <br />
                <em>Controlled outcomes.</em>
              </>
            }
          />
          <div>
            {[
              "Rotor and shaft restoration",
              "Blade and diaphragm repair",
              "Journal and seal-area recovery",
              "Dimensional inspection and metrology",
              "NDT and material verification",
              "Dynamic balancing and runout correction",
              "Reverse engineering of unavailable parts",
              "Final inspection and reporting",
            ].map((x, i) => (
              <p>
                <small>0{i + 1}</small>
                <b>{x}</b>
                <Icon name="check" />
              </p>
            ))}
          </div>
        </div>
      </section>
      <Method />
      <Band />
      <Final />
    </>
  );
}
