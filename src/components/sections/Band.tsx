import { equipment } from "../../data/siteContent";

export function Band() {
  return (
    <section className="band">
      <div className="shell">
        <small className="label">EQUIPMENT COVERED</small>
        <div>
          {equipment.map((x) => (
            <span>{x}</span>
          ))}
        </div>
      </div>
    </section>
  );
}
