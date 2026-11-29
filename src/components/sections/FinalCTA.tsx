import { imgs } from "../../data/siteContent";
import { go } from "../../utils/navigation";
import { Button } from "../ui/Button";

export function Final() {
  return (
    <section className="final">
      <img src={imgs.balance} />
      <div className="shell">
        <small>START A CONVERSATION</small>
        <h2>
          Let's keep your critical
          <br />
          operations running.
        </h2>
        <p>
          Partner with TESGL for dependable engineering, repair, manufacturing, and
          rotating-equipment lifecycle solutions.
        </p>
        <div className="buttons">
          <Button onClick={() => go("contact")}>Discuss your requirements</Button>
          <Button kind="ghost" onClick={() => go("contact")}>
            Contact our team
          </Button>
        </div>
      </div>
    </section>
  );
}
