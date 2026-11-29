import { Logo } from "../ui/Logo";

export function Group() {
  return (
    <section className="section shell group">
      <section>
        <small className="label">GROUP ECOSYSTEM</small>
        <h2>
          Independent expertise.
          <br />
          <em>Connected strength.</em>
        </h2>
        <p>
          TESGL is the specialist rotating-equipment engineering business within the NVSS + TURBO
          ecosystem, combining a focused global identity with broader industrial capability.
        </p>
        <i>Affiliation wording pending final brand approval.</i>
      </section>
      <div className="brands">
        <b>
          NVSS
          <small>GROUP</small>
        </b>
        <i>+</i>
        <b>
          TURBO
          <small>ENGINEERING</small>
        </b>
        <i>×</i>
        <Logo />
      </div>
    </section>
  );
}
