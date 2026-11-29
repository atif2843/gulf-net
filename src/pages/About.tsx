import { Editorial } from "../components/sections/Editorial";
import { Final } from "../components/sections/FinalCTA";
import { Group } from "../components/sections/Group";
import { InnerHero } from "../components/sections/InnerHero";
import { Values } from "../components/sections/Values";
import { imgs } from "../data/siteContent";

export default function About() {
  return (
    <>
      <InnerHero page="about" />
      <Editorial about />
      <section className="section shell split">
        <img src={imgs.people} />
        <section>
          <small className="label">PURPOSE & DIRECTION</small>
          <h2>
            Engineered around
            <br />
            <em>your operation.</em>
          </h2>
          <h3>01 &nbsp; Our mission</h3>
          <p>
            To protect industrial performance through precise, dependable, and globally connected
            engineering services.
          </p>
          <h3>02 &nbsp; Our vision</h3>
          <p>
            To be recognised internationally as the trusted engineering partner for critical
            rotating equipment.
          </p>
        </section>
      </section>
      <Values />
      <Group />
      <Final />
    </>
  );
}
