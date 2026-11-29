import { Final } from "../components/sections/FinalCTA";
import { InnerHero } from "../components/sections/InnerHero";
import { Method } from "../components/sections/Method";
import { imgs } from "../data/siteContent";
import { go } from "../utils/navigation";
import { Button } from "../components/ui/Button";
import { Heading } from "../components/ui/Heading";
import { Icon } from "../components/ui/Icon";

export default function Manufacturing() {
  const parts = [
    "Turbine & compressor rotors",
    "Moving & stationary blades",
    "Diaphragms & blade carriers",
    "Impellers",
    "Bearings & thrust systems",
    "Seals & glands",
    "Gearbox components",
    "Governing & valve assemblies",
    "Additional precision components",
  ];
  return (
    <>
      <InnerHero page="manufacturing" />
      <section className="section shell split">
        <img src={imgs.cnc} />
        <section>
          <small className="label">MANUFACTURING CAPABILITY</small>
          <h2>
            From definition
            <br />
            <em>to verified component.</em>
          </h2>
          <p>
            A controlled workflow integrating reverse engineering, material selection, precision
            machining, metrology, and final quality verification.
          </p>
          <Button kind="outline" onClick={() => go("contact")}>
            Discuss a component
          </Button>
        </section>
      </section>
      <section className="section shell">
        <Heading
          label="COMPONENT PORTFOLIO"
          title={
            <>
              Precision components for
              <br />
              <em>critical applications.</em>
            </>
          }
        />
        <div className="cards">
          {parts.map((x, i) => (
            <article>
              <img src={i % 2 ? imgs.hero : imgs.cnc} />
              <small>MFG / 0{i + 1}</small>
              <h3>{x}</h3>
              <button onClick={() => go("contact")}>
                Enquire <Icon />
              </button>
            </article>
          ))}
        </div>
      </section>
      <Method />
      <Final />
    </>
  );
}
