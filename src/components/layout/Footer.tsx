import { services } from "../../data/siteContent";
import { go, nav } from "../../utils/navigation";
import { Icon } from "../ui/Icon";
import { Logo } from "../ui/Logo";

export function Footer() {
  return (
    <footer>
      <div className="shell footer">
        <section>
          <Logo light />
          <p>
            Advanced engineering, precision manufacturing, and lifecycle solutions for critical
            rotating equipment.
          </p>
          <a href="mailto:info@tesgl.com">
            <Icon name="mail" />
            info@tesgl.com
          </a>
        </section>
        <section>
          <b>COMPANY</b>
          {nav.slice(1, 6).map((x) => (
            <button onClick={() => go(x[1])}>{x[0]}</button>
          ))}
        </section>
        <section>
          <b>EXPERTISE</b>
          {services.slice(0, 5).map((x) => (
            <button onClick={() => go("service")}>{x}</button>
          ))}
        </section>
        <section>
          <b>CONNECT</b>
          {nav.slice(6).map((x) => (
            <button onClick={() => go(x[1])}>{x[0]}</button>
          ))}
        </section>
      </div>
      <div className="shell legal">
        © {new Date().getFullYear()} TESGL. All rights reserved.{" "}
        <span>Privacy policy &nbsp; Terms & conditions</span>
        <span>Part of the NVSS + TURBO ecosystem</span>
      </div>
    </footer>
  );
}
