import { Editorial } from "../components/sections/Editorial";
import { Final } from "../components/sections/FinalCTA";
import { InnerHero } from "../components/sections/InnerHero";
import { Values } from "../components/sections/Values";
import { go } from "../utils/navigation";
import { Button } from "../components/ui/Button";
import { Heading } from "../components/ui/Heading";

export default function Careers() {
  return (
    <>
      <InnerHero page="careers" />
      <Editorial about />
      <Values />
      <section className="section shell">
        <Heading
          label="OPEN ROLES"
          title={
            <>
              Find your next
              <br />
              <em>engineering challenge.</em>
            </>
          }
        />
        <div className="jobs">
          {[
            "Open application — Engineering & Technical",
            "Open application — Project & Field Services",
          ].map((x) => (
            <article>
              <section>
                <small>FULL TIME · MULTIPLE REGIONS</small>
                <h3>{x}</h3>
                <p>Experience-led hiring · Travel may be required</p>
              </section>
              <Button kind="outline" onClick={() => go("contact")}>
                Submit interest
              </Button>
            </article>
          ))}
        </div>
      </section>
      <Final />
    </>
  );
}
