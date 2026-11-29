import { imgs } from "../../data/siteContent";
import { go } from "../../utils/navigation";
import { Button } from "../ui/Button";

export function Hero() {
  return (
    <section className="hero">
      <img src={imgs.hero} />
      <div className="shade" />
      <div className="shell">
        <small>
          TURBO ENGINEERING SERVICES GLOBAL
          <br />
          <span>EUROPE &nbsp;|&nbsp; MIDDLE EAST &nbsp;|&nbsp; ASIA &nbsp;|&nbsp; AFRICA</span>
        </small>
        <h1>
          Engineering Reliability.
          <br />
          <em>Powering Performance.</em>
        </h1>
        <p>
          Advanced engineering, precision manufacturing, and lifecycle solutions for critical
          rotating equipment across global industries.
        </p>
        <div className="buttons">
          <Button onClick={() => go("services")}>Explore our capabilities</Button>
          <Button kind="ghost" onClick={() => go("contact")}>
            Request consultation
          </Button>
        </div>
      </div>
    </section>
  );
}
