import { imgs } from "../../data/siteContent";
import { go } from "../../utils/navigation";
import { Icon } from "../ui/Icon";

export function FacilityCard({ x, i }: { x: string[]; i: number }) {
  return (
    <article className="facility-card">
      <img src={imgs[x[1] as keyof typeof imgs]} />
      <section>
        <small>FAC / {String(i + 1).padStart(2, "0")}</small>
        <h3>{x[0]}</h3>
        <p>Specialist teams · controlled processes · technical verification</p>
        <button onClick={() => go("facilities")}>
          Explore facility <Icon />
        </button>
      </section>
    </article>
  );
}
