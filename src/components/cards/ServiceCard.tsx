import { imgs } from "../../data/siteContent";
import { go } from "../../utils/navigation";
import { Icon } from "../ui/Icon";

export function ServiceCard({ name, i }: { name: string; i: number }) {
  const im = i % 4 === 0 ? "cnc" : i % 3 === 0 ? "balance" : i % 2 === 0 ? "hero" : "people";
  return (
    <article className="service-card" onClick={() => go("service")}>
      <img src={imgs[im]} />
      <div />
      <small>SRV / {String(i + 1).padStart(2, "0")}</small>
      <section>
        <h3>{name}</h3>
        <p>
          Integrated specialist capability engineered around asset condition, duty, and operational
          priorities.
        </p>
        <button>
          Learn more <Icon />
        </button>
      </section>
    </article>
  );
}
