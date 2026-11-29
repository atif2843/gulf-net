import { Final } from "../components/sections/FinalCTA";
import { InnerHero } from "../components/sections/InnerHero";
import { imgs, industries } from "../data/siteContent";
import { go } from "../utils/navigation";
import { Heading } from "../components/ui/Heading";
import { Icon } from "../components/ui/Icon";

export default function Industries() {
  return (
    <>
      <InnerHero page="industries" />
      <section className="section shell">
        <Heading
          label="SECTOR EXPERTISE"
          title={
            <>
              Reliability where
              <br />
              <em>the stakes are highest.</em>
            </>
          }
        />
        <div className="industry-cards">
          {industries.map((x, i) => (
            <article>
              <img src={[imgs.hero, imgs.people, imgs.balance][i % 3]} />
              <section>
                <small>IND / 0{i + 1}</small>
                <h3>{x}</h3>
                <p>
                  Rotating-equipment engineering aligned with demanding duty cycles, controlled
                  outages, and high-consequence operations.
                </p>
                <button onClick={() => go("contact")}>
                  Explore industry <Icon />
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
