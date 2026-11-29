import { ServiceCard } from "../components/cards/ServiceCard";
import { Band } from "../components/sections/Band";
import { Final } from "../components/sections/FinalCTA";
import { InnerHero } from "../components/sections/InnerHero";
import { services } from "../data/siteContent";
import { Heading } from "../components/ui/Heading";

export default function Services() {
  return (
    <>
      <InnerHero page="services" />
      <section className="section shell">
        <Heading
          label="SERVICE PORTFOLIO"
          title={
            <>
              One partner.
              <br />
              <em>Complete lifecycle coverage.</em>
            </>
          }
        />
        <div className="services all">
          {services.map((x, i) => (
            <ServiceCard name={x} i={i} />
          ))}
        </div>
      </section>
      <Band />
      <Final />
    </>
  );
}
