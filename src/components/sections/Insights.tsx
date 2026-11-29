import { imgs } from "../../data/siteContent";
import { go } from "../../utils/navigation";
import { Heading } from "../ui/Heading";
import { Icon } from "../ui/Icon";

export function Insights() {
  const a = [
    "Reframing rotating-equipment reliability through lifecycle thinking",
    "Precision is a process: inside modern component manufacturing",
    "What condition intelligence means for critical plant teams",
  ];
  return (
    <section className="section shell">
      <Heading
        label="INSIGHTS & UPDATES"
        title={
          <>
            Engineering intelligence.
            <br />
            <em>Shared.</em>
          </>
        }
      />
      <div className="posts">
        {a.map((x, i) => (
          <article onClick={() => go("insights")}>
            <img src={[imgs.people, imgs.cnc, imgs.balance][i]} />
            <small>ENGINEERING · {12 - i}.06.2025</small>
            <h3>{x}</h3>
            <button>
              Read insight <Icon />
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}
