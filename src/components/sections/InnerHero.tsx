import { heroData, imgs } from "../../data/siteContent";
import { go } from "../../utils/navigation";
import type { Page } from "../../types/navigation";

export function InnerHero({ page }: { page: Page }) {
  const d = heroData[page]!;
  return (
    <section className="inner">
      <img src={imgs[d[3] as keyof typeof imgs]} />
      <div />
      <section className="shell">
        <p>
          <button onClick={() => go("home")}>Home</button> / {d[0]}
        </p>
        <small>{d[0]}</small>
        <h1>
          {d[1]}
          <br />
          <em>{d[2]}</em>
        </h1>
        <b>
          Integrated specialist capability, globally connected and engineered around critical
          industrial performance.
        </b>
      </section>
    </section>
  );
}
