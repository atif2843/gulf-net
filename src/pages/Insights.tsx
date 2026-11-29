import { useState } from "react";
import { Final } from "../components/sections/FinalCTA";
import { InnerHero } from "../components/sections/InnerHero";
import { imgs } from "../data/siteContent";
import { Icon } from "../components/ui/Icon";

export default function InsightsPage() {
  const [q, setQ] = useState("");
  const a = [
    "Reframing rotating-equipment reliability through lifecycle thinking",
    "Precision is a process: inside modern component manufacturing",
    "What condition intelligence means for critical plant teams",
    "Planning a controlled turbine overhaul",
    "Understanding residual life assessment",
    "Field engineering in complex environments",
  ].filter((x) => x.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <InnerHero page="insights" />
      <section className="section shell">
        <div className="search">
          <Icon name="search" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search insights" />
        </div>
        <div className="posts">
          {a.map((x, i) => (
            <article>
              <img src={[imgs.people, imgs.cnc, imgs.balance][i % 3]} />
              <small>ENGINEERING · {12 - i}.06.2025</small>
              <h3>{x}</h3>
              <p>
                Perspectives from TESGL specialists on practices and technologies shaping industrial
                performance.
              </p>
              <button>
                Read article <Icon />
              </button>
            </article>
          ))}
        </div>
      </section>
      <Final />
    </>
  );
}
