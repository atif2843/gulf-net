import { useEffect, useState } from "react";
import { equipment, services } from "../../data/siteContent";
import { go, nav } from "../../utils/navigation";
import type { Page } from "../../types/navigation";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { Logo } from "../ui/Logo";

export function Header({ page }: { page: Page }) {
  const [open, setOpen] = useState(false);
  const [mega, setMega] = useState(false);
  useEffect(() => {
    setOpen(false);
    document.body.style.overflow = "";
  }, [page]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);
  return (
    <>
      <header>
        <Logo />
        <nav>
          {nav.map(([n, p]) => (
            <button
              className={page === p || (p === "services" && page === "service") ? "active" : ""}
              onMouseEnter={() => p === "services" && setMega(true)}
              onClick={() => go(p)}
              key={p}
            >
              {n}
            </button>
          ))}
        </nav>
        <button className="consult" onClick={() => go("contact")}>
          Request consultation <Icon />
        </button>
        <button className="hamb" onClick={() => setOpen(true)}>
          <Icon name="menu" />
        </button>
        {mega && (
          <div className="mega" onMouseLeave={() => setMega(false)}>
            <div>
              <small>OUR EXPERTISE</small>
              <h3>
                Integrated capability.
                <br />
                One engineering partner.
              </h3>
              <Button onClick={() => go("services")}>Explore all</Button>
            </div>
            <section>
              <b>SERVICES</b>
              {services.slice(0, 5).map((x) => (
                <button onClick={() => go("service")} key={x}>
                  {x}
                </button>
              ))}
            </section>
            <section>
              <b>SPECIALIST</b>
              {services.slice(5).map((x) => (
                <button onClick={() => go("service")} key={x}>
                  {x}
                </button>
              ))}
            </section>
            <section>
              <b>EQUIPMENT</b>
              {equipment.slice(0, 7).map((x) => (
                <button onClick={() => go("services")} key={x}>
                  {x}
                </button>
              ))}
            </section>
          </div>
        )}
      </header>
      <aside className={"drawer " + (open ? "open" : "")}>
        <div>
          <Logo light />
          <button onClick={() => setOpen(false)}>
            <Icon name="close" />
          </button>
        </div>
        {nav.map(([n, p], i) => (
          <button className={page === p ? "active" : ""} onClick={() => go(p)} key={p}>
            <small>{String(i + 1).padStart(2, "0")}</small>
            {n}
            <Icon />
          </button>
        ))}
        <Button onClick={() => go("contact")}>Request consultation</Button>
      </aside>
    </>
  );
}
