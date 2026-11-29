import { useState } from "react";
import { FacilityCard } from "../components/cards/FacilityCard";
import { ServiceCard } from "../components/cards/ServiceCard";
import { Final } from "../components/sections/FinalCTA";
import { Group } from "../components/sections/Group";
import { Hero } from "../components/sections/Hero";
import { Insights } from "../components/sections/Insights";
import { Process } from "../components/sections/Process";
import { equipment, facilities, imgs, industries, services } from "../data/siteContent";
import { go } from "../utils/navigation";
import { Button } from "../components/ui/Button";
import { Heading } from "../components/ui/Heading";
import { Icon } from "../components/ui/Icon";

export default function Home() {
  const [region, setRegion] = useState("United Kingdom");
  return (
    <>
      <Hero />
      <section className="section shell intro">
        <Heading
          label="WHO WE ARE"
          title={
            <>
              Your trusted partner for <em>critical rotating equipment.</em>
            </>
          }
          copy="TESGL delivers integrated services covering inspection, repair, refurbishment, manufacturing, maintenance, and lifecycle optimisation."
        />
        <div className="metrics">
          {[
            "Years of engineering experience",
            "Global clients",
            "Countries served",
            "Technical professionals",
            "Engineering facilities",
          ].map((x, i) => (
            <div>
              <small>0{i + 1}</small>
              <b>—</b>
              <span>
                {x}
                <i>Verified figure pending</i>
              </span>
            </div>
          ))}
        </div>
      </section>
      <section className="section shell">
        <Heading
          label="OUR EXPERTISE"
          title={
            <>
              Engineering depth at <em>every lifecycle stage.</em>
            </>
          }
          copy="From urgent field intervention to long-term asset strategy, our specialists bring practical engineering intelligence to critical rotating equipment."
        />
        <div className="services">
          {services.slice(0, 6).map((x, i) => (
            <ServiceCard name={x} i={i} key={x} />
          ))}
        </div>
        <div className="center">
          <Button kind="outline" onClick={() => go("services")}>
            View all services
          </Button>
        </div>
      </section>
      <section className="section equipment">
        <div className="shell">
          <Heading
            label="EQUIPMENT EXPERTISE"
            title={
              <>
                Built around assets that <em>keep industry moving.</em>
              </>
            }
          />
        </div>
        <div className="scroller">
          {equipment.map((x, i) => (
            <article onClick={() => go("services")}>
              <img src={i % 2 ? imgs.balance : imgs.hero} />
              <small>EQ / {String(i + 1).padStart(2, "0")}</small>
              <h3>{x}</h3>
              <Icon />
            </article>
          ))}
        </div>
      </section>
      <section className="section facility">
        <div className="shell">
          <Heading
            dark
            label="INTEGRATED FACILITIES"
            title={
              <>
                World-class capability.
                <br />
                <em>Under one roof.</em>
              </>
            }
            copy="Our integrated facilities unite experienced people, advanced machinery, and controlled processes to deliver dependable outcomes."
          />
          <div className="facility-grid">
            {facilities.map((x, i) => (
              <FacilityCard x={x} i={i} />
            ))}
          </div>
        </div>
      </section>
      <section className="section shell">
        <Heading
          label="INDUSTRIES WE SERVE"
          title={
            <>
              Engineered for demanding <em>operating environments.</em>
            </>
          }
        />
        <div className="industry-list">
          {industries.map((x, i) => (
            <button onClick={() => go("industries")}>
              <small>0{i + 1}</small>
              <b>{x}</b>
              <Icon />
            </button>
          ))}
        </div>
      </section>
      <Process />
      <section className="section global">
        <div className="shell global-grid">
          <section>
            <small className="label">GLOBAL PRESENCE</small>
            <h2>
              International reach.
              <br />
              <em>Regional response.</em>
            </h2>
            <p>
              Connected engineering capability across four regions, aligned around local
              requirements and global standards.
            </p>
            <div className="region">
              <small>SELECTED LOCATION</small>
              <h3>{region}</h3>
              <p>Regional engineering support, technical coordination, and project response.</p>
              <a href="mailto:info@tesgl.com">info@tesgl.com</a>
            </div>
          </section>
          <div className="map">
            <svg viewBox="0 0 800 410">
              <path d="M77 94 146 53l75 18 37 61-22 66-49 21-8 76-42 48-27-67-40-61 29-56Zm201 5 72-58 96 18 28 55 76 4 84 44 90-7 50 53-38 45-91 0-57 53-73-7-31-53-57 5-45-55-74-28Z" />
            </svg>
            {[
              ["United Kingdom", "35%", "27%"],
              ["Saudi Arabia", "51%", "53%"],
              ["UAE", "57%", "56%"],
              ["India", "66%", "56%"],
              ["Uganda", "51%", "71%"],
            ].map((x) => (
              <button
                className={region === x[0] ? "active" : ""}
                style={{ left: x[1], top: x[2] }}
                onClick={() => setRegion(x[0])}
              >
                <i />
                <span>{x[0]}</span>
              </button>
            ))}
          </div>
        </div>
      </section>
      <Group />
      <Insights />
      <Final />
    </>
  );
}
