import { useEffect, useRef, useState } from "react";
import { gulfServices, serviceConsiderations } from "./data/gulfServices";
import { solutions } from "./data/solutions";
import { ContactForm } from "./components/forms/ContactForm";
import { AnalyticsConsent } from "./components/AnalyticsConsent";
import { trackAnalyticsEvent } from "./utils/analytics";

const navigation = [
  ["Home", "#home"],
  ["About", "#about"],
  ["Services", "#solutions"],
  ["Our approach", "#approach"],
  ["Who we serve", "#customers"],
  ["QHSE", "#qhse"],
  ["Contact", "#contact"],
];

const featuredServiceSlugs: string[] = [
  "dedicated-internet-access",
  "network-redundancy",
  "optical-fiber-management",
  "wifi-hotspot",
];

const legacySolutionSlugs: Record<string, string> = {
  "wifi-and-radio-links": "wifi-hotspots",
  "fiber-and-infrastructure": "end-to-end-networks",
};

const customerSegments = [
  [
    "Enterprise & corporate organizations",
    "Networks and IT systems tailored to operational needs.",
  ],
  [
    "Small & medium businesses",
    "Connectivity and support that consider the needs of growing teams.",
  ],
  ["Data centres", "Infrastructure, connectivity, monitoring, and maintenance support."],
  ["ISPs & wireless providers", "Fibre, radio links, and network solutions for service providers."],
  ["Public venues", "Wi-Fi hotspot solutions for spaces such as restaurants, airports, and parks."],
];

const values = [
  {
    number: "01",
    title: "Safety",
    text: "We work toward an incident-free workplace and empower everyone to stop work when something feels unsafe.",
  },
  {
    number: "02",
    title: "Performance",
    text: "We focus on the outcomes clients need, with dependable delivery and a commitment to doing the work well.",
  },
  {
    number: "03",
    title: "Collaboration",
    text: "We work openly with clients, partners, and suppliers to deliver stronger, more considered solutions.",
  },
  {
    number: "04",
    title: "Innovation",
    text: "We bring technology, people, and partnerships together to make solutions smarter and simpler.",
  },
];

function Brand({ inverse = false }: { inverse?: boolean }) {
  return (
    <a
      className={`brand${inverse ? " brand-inverse" : ""}`}
      href="#home"
      aria-label="GULF NET home"
    >
      <span className="brand-copy">
        <strong>GULF NET</strong>
        <small>NETWORKING SOLUTION</small>
      </span>
    </a>
  );
}

function Icon({ name }: { name: string }) {
  const paths: Record<string, React.ReactNode> = {
    arrow: <path d="M5 12h14m-6-6 6 6-6 6" />,
    signal: (
      <>
        <path d="M3 9a14 14 0 0 1 18 0M6 12a9 9 0 0 1 12 0m-9 3a4 4 0 0 1 6 0" />
        <circle cx="12" cy="18" r="1" />
      </>
    ),
    network: (
      <>
        <rect x="3" y="4" width="7" height="6" rx="1" />
        <rect x="14" y="4" width="7" height="6" rx="1" />
        <rect x="8.5" y="15" width="7" height="6" rx="1" />
        <path d="M6.5 10v2h11v-2m-5.5 2v3" />
      </>
    ),
    wifi: (
      <>
        <path d="M3 8a14 14 0 0 1 18 0M6 11a9 9 0 0 1 12 0m-9 3a4 4 0 0 1 6 0" />
        <circle cx="12" cy="18" r="1" />
        <path d="M19 15v6m-3-3h6" />
      </>
    ),
    fiber: (
      <>
        <path d="M12 15V5.5M11 15c0-3.5-2-5.5-5-7M13 15c0-3.5 2-5.5 5-7M12 19v3" />
        <circle cx="12" cy="4" r="1.5" />
        <circle cx="5" cy="8" r="1.5" />
        <circle cx="19" cy="8" r="1.5" />
        <rect x="9" y="15" width="6" height="4" rx="1" />
      </>
    ),
    shield: (
      <>
        <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
        <path d="m9 12 2 2 4-4" />
      </>
    ),
    server: (
      <>
        <rect x="3" y="3" width="18" height="8" rx="2" />
        <rect x="3" y="13" width="18" height="8" rx="2" />
        <path d="M7 7h.01M7 17h.01M11 7h6M11 17h6" />
      </>
    ),
    settings: (
      <>
        <circle cx="12" cy="12" r="3" />
        <path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M19.07 4.93l-1.42 1.42M6.35 17.65l-1.42 1.42" />
        <circle cx="12" cy="12" r="7" />
      </>
    ),
    globe: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3c2.5 2.5 4 5.5 4 9s-1.5 6.5-4 9c-2.5-2.5-4-5.5-4-9s1.5-6.5 4-9Z" />
      </>
    ),
    code: (
      <>
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <path d="m9 9-3 3 3 3m6-6 3 3-3 3m-2-7-2 8" />
      </>
    ),
    pin: (
      <>
        <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
        <circle cx="12" cy="10" r="2.5" />
      </>
    ),
    mail: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m4 7 8 6 8-6" />
      </>
    ),
    phone: (
      <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.4 19.4 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7l.5 2.8a2 2 0 0 1-.6 1.7L7.7 9.5a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 1.7-.6l2.8.5a2 2 0 0 1 1.5 1.8Z" />
    ),
    check: <path d="m5 12 4 4L19 6" />,
    menu: <path d="M4 7h16M4 12h16M4 17h16" />,
    close: <path d="m6 6 12 12M18 6 6 18" />,
  };
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.55"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name] ?? paths.arrow}
    </svg>
  );
}

function SolutionPage({ solution }: { solution: (typeof solutions)[number] }) {
  const services = gulfServices.filter((service) => service.solution === solution.slug);
  return (
    <>
      <section className="solution-hero">
        <div className="hero-grid" aria-hidden="true" />
        <div className="section-shell solution-hero-content">
          <a className="solution-back" href="#solutions">
            <span aria-hidden="true">←</span> All solutions
          </a>
          <div className="solution-hero-grid">
            <div>
              <div className="eyebrow hero-eyebrow">
                <span /> GULF NET SOLUTIONS / {solution.number}
              </div>
              <h1>
                {solution.title}
                <em>.</em>
              </h1>
              <p>{solution.description}</p>
              <a className="button button-primary" href="#contact">
                Discuss your requirements <Icon name="arrow" />
              </a>
            </div>
            <div className="solution-hero-art" aria-hidden="true">
              <div className="solution-art-ring" />
              <div className="solution-art-ring solution-art-ring-inner" />
              <span className="solution-art-icon">
                <Icon name={solution.icon} />
              </span>
              <span className="solution-art-number">
                {solution.number} / {String(solutions.length).padStart(2, "0")}
              </span>
            </div>
          </div>
        </div>
      </section>
      <section className="solution-details">
        <div className="section-shell solution-details-grid">
          <div className="solution-overview">
            <div className="eyebrow">
              <span /> THE OVERVIEW
            </div>
            <h2>
              Built around <em>your needs.</em>
            </h2>
            <p>{solution.overview}</p>
            <div className="solution-tags">
              {solution.tags.map((tag) => (
                <span key={tag}>{tag}</span>
              ))}
            </div>
          </div>
          <div className="solution-capabilities">
            <div className="eyebrow">
              <span /> EXPLORE OUR SERVICES
            </div>
            {services.map((service, index) => (
              <article key={service.slug}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <div>
                  <h3>
                    <a href={`#/services/${service.slug}`}>{service.title}</a>
                  </h3>
                  <p>{service.summary}</p>
                  <a className="service-detail-link" href={`#/services/${service.slug}`}>
                    Explore service <span aria-hidden="true">↗</span>
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="solution-next">
        <div className="section-shell solution-next-content">
          <div>
            <div className="eyebrow">
              <span /> LET&apos;S CONNECT
            </div>
            <h2>Let&apos;s find the right solution together.</h2>
          </div>
          <a
            className="button button-primary"
            href="mailto:info@gulf-net.com?subject=Gulf%20Net%20solution%20enquiry"
          >
            Talk to our team <Icon name="arrow" />
          </a>
        </div>
      </section>
    </>
  );
}

function ServicePage({
  service,
  solution,
}: {
  service: (typeof gulfServices)[number];
  solution: (typeof solutions)[number];
}) {
  const related = gulfServices.filter(
    (item) => item.solution === service.solution && item.slug !== service.slug,
  );
  return (
    <>
      <section className="solution-hero service-hero">
        <div className="hero-grid" aria-hidden="true" />
        <div className="section-shell solution-hero-content">
          <a className="solution-back" href={`#/solutions/${solution.slug}`}>
            <span aria-hidden="true">←</span> {solution.title}
          </a>
          <div className="solution-hero-grid">
            <div>
              <div className="eyebrow hero-eyebrow">
                <span /> GULF NET / {solution.title.toUpperCase()}
              </div>
              <h1>
                {service.title}
                <em>.</em>
              </h1>
              <p>{service.summary}</p>
              <a
                className="button button-primary"
                href={`mailto:info@gulf-net.com?subject=${encodeURIComponent(`Enquiry: ${service.title}`)}`}
              >
                Enquire about this service <Icon name="arrow" />
              </a>
            </div>
            <div className="solution-hero-art" aria-hidden="true">
              <div className="solution-art-ring" />
              <div className="solution-art-ring solution-art-ring-inner" />
              <span className="solution-art-icon">
                <Icon name={solution.icon} />
              </span>
            </div>
          </div>
        </div>
      </section>
      <section className="solution-details">
        <div className="section-shell solution-details-grid">
          <div className="solution-overview">
            <div className="eyebrow">
              <span /> SERVICE OVERVIEW
            </div>
            <h2>
              About <em>the service.</em>
            </h2>
            <p>{service.overview}</p>
            <h3 className="service-considerations-title">What to consider</h3>
            <p>{serviceConsiderations[service.slug]}</p>
          </div>
          <div className="service-focus">
            <div className="eyebrow">
              <span /> AREAS OF FOCUS
            </div>
            <h2>What this service covers</h2>
            <ul>
              {service.focus.map((item) => (
                <li key={item}>
                  <span>
                    <Icon name="check" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
      {related.length > 0 && (
        <section className="related-services">
          <div className="section-shell">
            <div className="related-heading">
              <div>
                <div className="eyebrow">
                  <span /> KEEP EXPLORING
                </div>
                <h2>Related services</h2>
              </div>
              <a className="text-link" href="#service-directory">
                View all services <span>↗</span>
              </a>
            </div>
            <div className="related-grid">
              {related.map((item) => (
                <a key={item.slug} href={`#/services/${item.slug}`}>
                  <strong>{item.title}</strong>
                  <Icon name="arrow" />
                </a>
              ))}
            </div>
          </div>
        </section>
      )}
      <section className="solution-next">
        <div className="section-shell solution-next-content">
          <div>
            <div className="eyebrow">
              <span /> LET&apos;S CONNECT
            </div>
            <h2>Let&apos;s discuss your requirements.</h2>
          </div>
          <a
            className="button button-primary"
            href={`mailto:info@gulf-net.com?subject=${encodeURIComponent(`Enquiry: ${service.title}`)}`}
          >
            Contact our team <Icon name="arrow" />
          </a>
        </div>
      </section>
    </>
  );
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const menuToggleRef = useRef<HTMLButtonElement>(null);
  const servicesToggleRef = useRef<HTMLButtonElement>(null);
  const [hash, setHash] = useState(window.location.hash);
  const trackedServiceRef = useRef<string | null>(null);
  const isSolutionRoute = hash.startsWith("#/solutions/");
  const isServiceRoute = hash.startsWith("#/services/");
  const isDetailRoute = isSolutionRoute || isServiceRoute;
  const solutionSlug = hash.slice("#/solutions/".length);
  const resolvedSolutionSlug = legacySolutionSlugs[solutionSlug] ?? solutionSlug;
  const selectedSolution = isSolutionRoute
    ? solutions.find((solution) => solution.slug === resolvedSolutionSlug)
    : undefined;
  const selectedService =
    isServiceRoute || hash === "#/solutions/dedicated-internet-access"
      ? gulfServices.find((service) =>
          isServiceRoute
            ? hash === `#/services/${service.slug}`
            : service.slug === "dedicated-internet-access",
        )
      : undefined;
  const serviceSolution = selectedService
    ? solutions.find((solution) => solution.slug === selectedService.solution)
    : undefined;

  useEffect(() => {
    const handleHashChange = () => {
      setHash(window.location.hash);
      setMenuOpen(false);
      setServicesOpen(false);
    };
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  useEffect(() => {
    if (!selectedService && !selectedSolution) {
      trackedServiceRef.current = null;
      return;
    }
    const trackView = () => {
      if (trackedServiceRef.current !== hash && trackAnalyticsEvent("view_service")) {
        trackedServiceRef.current = hash;
      }
    };
    trackView();
    window.addEventListener("analytics-consent-change", trackView);
    return () => window.removeEventListener("analytics-consent-change", trackView);
  }, [hash, selectedService, selectedSolution]);

  useEffect(() => {
    if (!menuOpen && !servicesOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !navRef.current?.contains(event.target) &&
        !menuToggleRef.current?.contains(event.target)
      ) {
        setMenuOpen(false);
        setServicesOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (servicesOpen) {
          setServicesOpen(false);
          servicesToggleRef.current?.focus();
        } else {
          setMenuOpen(false);
          menuToggleRef.current?.focus();
        }
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen, servicesOpen]);

  useEffect(() => {
    document.title = selectedService
      ? `${selectedService.title} | GULF NET`
      : selectedSolution
        ? `${selectedSolution.title} | GULF NET`
        : isDetailRoute
          ? "Service not found | GULF NET"
          : "GULF NET | Networking Solution";
    const description =
      selectedService?.summary ??
      selectedSolution?.description ??
      "GULF NET provides networking, internet connectivity, IT infrastructure and security solutions in Saudi Arabia.";
    document.querySelector('meta[name="description"]')?.setAttribute("content", description);
    document.querySelector('meta[property="og:title"]')?.setAttribute("content", document.title);
    document.querySelector('meta[property="og:description"]')?.setAttribute("content", description);
    const frame = requestAnimationFrame(() => {
      if (isDetailRoute) {
        window.scrollTo({ top: 0 });
      } else if (hash.startsWith("#")) {
        document.getElementById(hash.slice(1))?.scrollIntoView();
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [hash, isDetailRoute, selectedService, selectedSolution]);

  const closeMenu = () => {
    setMenuOpen(false);
    setServicesOpen(false);
  };

  return (
    <>
      <header className="site-header">
        <div className="nav-shell">
          <Brand />
          <nav
            ref={navRef}
            className={menuOpen ? "primary-nav nav-open" : "primary-nav"}
            aria-label="Main navigation"
          >
            {navigation.map(([label, href]) =>
              label === "Services" ? (
                <div
                  className="services-nav"
                  key={href}
                  onPointerEnter={(event) => {
                    if (
                      event.pointerType === "mouse" &&
                      window.matchMedia("(min-width: 961px)").matches
                    ) {
                      setServicesOpen(true);
                    }
                  }}
                  onPointerLeave={(event) => {
                    if (
                      event.pointerType === "mouse" &&
                      window.matchMedia("(min-width: 961px)").matches &&
                      !event.currentTarget.contains(document.activeElement)
                    ) {
                      setServicesOpen(false);
                    }
                  }}
                >
                  <button
                    ref={servicesToggleRef}
                    className="services-nav-toggle"
                    type="button"
                    aria-expanded={servicesOpen}
                    aria-controls="services-menu"
                    onClick={() => setServicesOpen(!servicesOpen)}
                  >
                    Services <span aria-hidden="true">{servicesOpen ? "−" : "+"}</span>
                  </button>
                  {servicesOpen && (
                    <div className="services-menu" id="services-menu">
                      <div className="services-menu-heading">
                        <div>
                          <span>EXPLORE OUR EXPERTISE</span>
                          <strong>Services &amp; solutions</strong>
                        </div>
                        <a href="#solutions" onClick={closeMenu}>
                          View all services ↗
                        </a>
                      </div>
                      <div className="services-menu-groups">
                        {solutions.map((solution) => {
                          const services = gulfServices.filter(
                            (service) => service.solution === solution.slug,
                          );
                          return (
                            <details key={solution.slug}>
                              <summary>
                                <span>
                                  <Icon name={solution.icon} /> {solution.title}
                                </span>
                                <span className="services-menu-plus" aria-hidden="true">
                                  +
                                </span>
                              </summary>
                              <div className="services-menu-links">
                                <a href={`#/solutions/${solution.slug}`} onClick={closeMenu}>
                                  {solution.title} overview ↗
                                </a>
                                {services.map((service) => (
                                  <a
                                    key={service.slug}
                                    href={`#/services/${service.slug}`}
                                    onClick={closeMenu}
                                  >
                                    {service.title}
                                  </a>
                                ))}
                              </div>
                            </details>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <a key={href} href={href} onClick={closeMenu}>
                  {label}
                </a>
              ),
            )}
            <a className="nav-cta" href="#contact" onClick={closeMenu}>
              Let&apos;s talk <Icon name="arrow" />
            </a>
          </nav>
          <button
            ref={menuToggleRef}
            className="menu-toggle"
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => {
              if (menuOpen) closeMenu();
              else setMenuOpen(true);
            }}
          >
            <Icon name={menuOpen ? "close" : "menu"} />
          </button>
        </div>
      </header>

      <main>
        {isDetailRoute ? (
          selectedService && serviceSolution ? (
            <ServicePage service={selectedService} solution={serviceSolution} />
          ) : selectedSolution ? (
            <SolutionPage solution={selectedSolution} />
          ) : (
            <section className="solution-not-found section">
              <div className="section-shell">
                <div className="eyebrow">
                  <span /> SERVICE NOT FOUND
                </div>
                <h1>We couldn&apos;t find that service.</h1>
                <a className="button button-primary" href="#contact">
                  Explore all solutions <Icon name="arrow" />
                </a>
              </div>
            </section>
          )
        ) : (
          <>
            <section className="hero" id="home">
              <div className="hero-grid" aria-hidden="true" />
              <div className="hero-shell">
                <div className="hero-copy">
                  <div className="eyebrow hero-eyebrow">
                    <span /> CONNECTED TO WHAT&apos;S NEXT
                  </div>
                  <h1>
                    Connectivity
                    <br />
                    that moves
                    <br />
                    <em>business forward.</em>
                  </h1>
                  <p>
                    Reliable internet, intelligent networks, and IT solutions built around the way
                    your business works.
                  </p>
                  <div className="hero-actions">
                    <a className="button button-primary" href="#solutions">
                      Discuss your project <Icon name="arrow" />
                    </a>
                    <a className="text-link light-link" href="#solutions">
                      Explore our services <span>↘</span>
                    </a>
                  </div>
                  <div className="hero-location">
                    <Icon name="pin" /> JUBAIL, KINGDOM OF SAUDI ARABIA
                  </div>
                </div>

                <div className="network-art" aria-label="GULF NET's connected services">
                  <div className="orbit orbit-one" />
                  <div className="orbit orbit-two" />
                  <div className="orbit orbit-three" />
                  <div className="network-node node-core">
                    <span>GULF NET</span>
                  </div>
                  {solutions.map((solution) => (
                    <div
                      className={`orbit-satellite satellite-${solution.number}`}
                      key={solution.slug}
                    >
                      <div className="network-node satellite-node" title={solution.title}>
                        <Icon name={solution.icon} />
                      </div>
                    </div>
                  ))}
                  <div className="art-label art-label-top">
                    <span className="status-dot" /> NETWORK ONLINE
                  </div>
                  <div className="art-label art-label-bottom">
                    <b>One connected world.</b>
                    <span>Built around your business.</span>
                  </div>
                </div>
              </div>
              <a className="scroll-cue" href="#solutions">
                <span /> SCROLL TO EXPLORE
              </a>
              <div className="hero-index">
                01 <span>/</span> 04
              </div>
            </section>

            <section className="intro-strip" aria-label="Company highlights">
              <div className="intro-shell">
                <p>
                  <span className="intro-mark">6+</span>
                  <span>
                    YEARS OF HANDS-ON, ACCORDING
                    <br />
                    TO OUR COMPANY PROFILE
                  </span>
                </p>
                <i />
                <p>
                  <span className="intro-mark">KSA</span>
                  <span>
                    BASED IN JUBAIL
                    <br />
                    SERVING ACROSS SAUDI ARABIA
                  </span>
                </p>
                <i />
                <p>
                  <span className="intro-mark">360°</span>
                  <span>
                    CONNECTED THINKING
                    <br />
                    FROM DESIGN TO SUPPORT
                  </span>
                </p>
              </div>
            </section>

            <section className="about-section" id="about">
              <div className="about-shell">
                <div className="about-visual">
                  <div className="about-visual-grid" />
                  <div className="about-big-type">
                    GULF <span>NET</span>
                  </div>
                  <div className="about-stamp">
                    <span>
                      CUSTOMER
                      <br />
                      FOCUSED
                    </span>
                    <b>×</b>
                    <span>
                      MULTI-VENDOR
                      <br />
                      SOLUTIONS
                    </span>
                  </div>
                  <span className="about-coordinates">EASTERN REGION · SAUDI ARABIA</span>
                </div>
                <div className="about-copy">
                  <div className="eyebrow">
                    <span /> WHO WE ARE
                  </div>
                  <h2>
                    Your network
                    <br />
                    should work
                    <br />
                    <em>as hard as you do.</em>
                  </h2>
                  <p>
                    GULF NET delivers end-to-end network services and IT solutions for enterprises,
                    small and medium businesses, and data centres. Our company profile describes
                    more than six years of hands-on network services experience.
                  </p>
                  <p>
                    Operating from Saudi Arabia&apos;s Eastern Region and serving the Central and
                    Western regions, we consider each customer&apos;s requirements, quality, and
                    scalability when selecting multi-vendor solutions.
                  </p>
                  <a className="text-link" href="#approach">
                    What guides us <span>↘</span>
                  </a>
                </div>
              </div>
            </section>

            <section className="section solutions-section" id="solutions">
              <div className="section-shell">
                <div className="section-heading">
                  <div>
                    <div className="eyebrow">
                      <span /> PRODUCTS &amp; SERVICES
                    </div>
                    <h2>
                      Built to keep
                      <br />
                      you <em>connected.</em>
                    </h2>
                  </div>
                  <p>
                    Our work spans internet services, professional networking, custom software, and
                    operations and maintenance. Explore our eight service areas below.
                  </p>
                </div>
                <div className="solutions-grid">
                  {solutions.map((solution) => (
                    <article className="solution-card" key={solution.number}>
                      <div className="solution-top">
                        <span className="solution-icon">
                          <Icon name={solution.icon} />
                        </span>
                        <span className="solution-number">{solution.number}</span>
                      </div>
                      <h3>
                        <a href={`#/solutions/${solution.slug}`}>{solution.title}</a>
                      </h3>
                      <p>{solution.description}</p>
                      <div className="solution-tags">
                        {solution.tags.map((tag) => (
                          <span key={tag}>{tag}</span>
                        ))}
                      </div>
                      <a
                        href={`#/solutions/${solution.slug}`}
                        aria-label={`Learn about ${solution.title}`}
                      >
                        <Icon name="arrow" />
                      </a>
                    </article>
                  ))}
                </div>
                <div className="solution-footnote">
                  <span className="status-dot" />
                  <p>
                    <b>One partner. A complete picture.</b> Multi-vendor expertise lets us recommend
                    solutions around your needs.
                  </p>
                  <a className="text-link" href="#contact">
                    Talk to our team <span>↗</span>
                  </a>
                </div>
                <div className="featured-solutions">
                  <div className="directory-heading">
                    <div>
                      <div className="eyebrow">
                        <span /> FEATURED SOLUTIONS
                      </div>
                      <h2>
                        Connections that <em>work harder.</em>
                      </h2>
                    </div>
                    <p>
                      Explore key connectivity and networking services, from dedicated access to
                      fibre and wireless.
                    </p>
                  </div>
                  <div className="featured-grid">
                    {gulfServices
                      .filter((service) => featuredServiceSlugs.includes(service.slug))
                      .map((service) => (
                        <a key={service.slug} href={`#/services/${service.slug}`}>
                          <strong>{service.title}</strong>
                          <span>{service.summary}</span>
                          <span className="featured-link">Explore service ↗</span>
                        </a>
                      ))}
                  </div>
                </div>
                <div className="working-approach">
                  <div className="eyebrow">
                    <span /> OUR APPROACH
                  </div>
                  <h2>
                    Built around <em>your requirements.</em>
                  </h2>
                  <div className="working-steps">
                    <article>
                      <span>01</span>
                      <h3>Understand</h3>
                      <p>We start with your sites, systems, and business needs.</p>
                    </article>
                    <article>
                      <span>02</span>
                      <h3>Select</h3>
                      <p>We consider multi-vendor options, quality, and scalability.</p>
                    </article>
                    <article>
                      <span>03</span>
                      <h3>Support</h3>
                      <p>
                        We discuss implementation, maintenance, and ongoing support requirements.
                      </p>
                    </article>
                  </div>
                </div>
                <div className="service-directory" id="service-directory">
                  <div className="directory-heading">
                    <div>
                      <div className="eyebrow">
                        <span /> SERVICE DIRECTORY
                      </div>
                      <h2>
                        Explore every <em>service.</em>
                      </h2>
                    </div>
                    <p>
                      Discover the details of each offering, from connectivity and security to
                      software and ongoing IT support.
                    </p>
                  </div>
                  <div className="directory-groups">
                    {solutions.map((solution) => {
                      const services = gulfServices.filter(
                        (service) => service.solution === solution.slug,
                      );
                      return (
                        <details key={solution.slug}>
                          <summary>
                            <span className="directory-icon">
                              <Icon name={solution.icon} />
                            </span>
                            <span>
                              <strong>{solution.title}</strong>
                              <small>
                                {services.length} {services.length === 1 ? "service" : "services"}
                              </small>
                            </span>
                            <span className="directory-plus" aria-hidden="true">
                              +
                            </span>
                          </summary>
                          <div className="directory-links">
                            {services.map((service) => (
                              <a key={service.slug} href={`#/services/${service.slug}`}>
                                <span>{service.title}</span>
                                <Icon name="arrow" />
                              </a>
                            ))}
                          </div>
                        </details>
                      );
                    })}
                  </div>
                </div>
              </div>
            </section>

            <section className="customer-section" id="customers">
              <div className="section-shell">
                <div className="section-heading">
                  <div>
                    <div className="eyebrow">
                      <span /> WHO WE SERVE
                    </div>
                    <h2>
                      Solutions for <em>your world.</em>
                    </h2>
                  </div>
                  <p>
                    Our services are designed around the requirements of different organizations and
                    environments.
                  </p>
                </div>
                <div className="customer-grid">
                  {customerSegments.map(([title, description]) => (
                    <article key={title}>
                      <h3>{title}</h3>
                      <p>{description}</p>
                    </article>
                  ))}
                </div>
              </div>
            </section>

            <section className="approach-section" id="approach">
              <div className="section-shell">
                <div className="section-heading approach-heading">
                  <div>
                    <div className="eyebrow">
                      <span /> HOW WE WORK
                    </div>
                    <h2>
                      Good connections
                      <br />
                      start with <em>good values.</em>
                    </h2>
                  </div>
                  <p>
                    Our vision is to establish a standard-setting, world-class internet service
                    provider whose services and brand are accepted in Saudi Arabia and beyond. We
                    value collaboration, problem-solving, learning, and client satisfaction.
                  </p>
                </div>
                <div className="approach-layout">
                  <div className="approach-statement">
                    <span className="statement-mark">“</span>
                    <p>
                      To provide reliable, secure, and fast internet and related services that help
                      businesses, individuals, and non-profit organizations connect, promote their
                      brands, and reach customers around the world.
                    </p>
                    <div className="statement-caption">
                      <span /> OUR MISSION
                    </div>
                    <div className="statement-watermark">GULF NET</div>
                  </div>
                  <div className="values-grid">
                    {values.map((value) => (
                      <article key={value.number}>
                        <span>{value.number}</span>
                        <h3>{value.title}</h3>
                        <p>{value.text}</p>
                      </article>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            <section className="qhse-section" id="qhse">
              <div className="section-shell">
                <div className="section-heading">
                  <div>
                    <div className="eyebrow">
                      <span /> QUALITY · HEALTH · SAFETY · ENVIRONMENT
                    </div>
                    <h2>
                      Responsibility in <em>everything we do.</em>
                    </h2>
                  </div>
                  <p>
                    GULF NET is committed to working towards an incident-free workplace and a safe
                    environment for everyone affected by its activities.
                  </p>
                </div>
                <div className="qhse-grid">
                  <article>
                    <h3>Safety &amp; people</h3>
                    <p>
                      Promoting safe work, training and emergency readiness, with the ability to
                      stop work when it feels unsafe.
                    </p>
                  </article>
                  <article>
                    <h3>Managing risk</h3>
                    <p>
                      Working with clients and partners to identify and manage risks, follow
                      controlled procedures, and comply with applicable laws.
                    </p>
                  </article>
                  <article>
                    <h3>Learning &amp; improvement</h3>
                    <p>
                      Investigating incidents, sharing experience, and improving QHSE measures while
                      considering environmental responsibilities.
                    </p>
                  </article>
                </div>
              </div>
            </section>

            <section className="contact-section" id="contact">
              <div className="contact-grid" aria-hidden="true" />
              <div className="contact-shell">
                <div className="contact-copy">
                  <div className="eyebrow hero-eyebrow">
                    <span /> LET&apos;S CONNECT
                  </div>
                  <h2>
                    Let&apos;s make
                    <br />
                    your next move
                    <br />
                    <em>your best one.</em>
                  </h2>
                  <p>Tell us what you need. We&apos;ll help you find a practical way forward.</p>
                  <a className="button button-primary" href="mailto:info@gulf-net.com">
                    Start a conversation <Icon name="arrow" />
                  </a>
                </div>
                <div className="contact-card">
                  <Brand inverse />
                  <div className="contact-detail">
                    <Icon name="pin" />
                    <div>
                      <small>FIND US</small>
                      <p>
                        P.O. Box 8816, Jubail City 35514
                        <br />
                        Kingdom of Saudi Arabia
                      </p>
                    </div>
                  </div>
                  <div className="contact-detail">
                    <Icon name="phone" />
                    <div>
                      <small>CALL US</small>
                      <a href="tel:+966133627877">+966 13 362 7877</a>
                      <a href="tel:+966539331860">+966 53 933 1860</a>
                    </div>
                  </div>
                  <div className="contact-detail">
                    <Icon name="mail" />
                    <div>
                      <small>EMAIL US</small>
                      <a href="mailto:info@gulf-net.com">info@gulf-net.com</a>
                    </div>
                  </div>
                  <a
                    className="contact-website"
                    href="https://www.gulf-net.com"
                    target="_blank"
                    rel="noreferrer"
                  >
                    WWW.GULF-NET.COM <Icon name="arrow" />
                  </a>
                </div>
              </div>
              <div className="section-shell contact-form-wrap">
                <ContactForm />
              </div>
              <div className="contact-watermark">GULF NET</div>
            </section>
          </>
        )}
      </main>

      <footer className="site-footer">
        <div className="section-shell footer-content">
          <div className="footer-intro">
            <Brand />
            <p>Networking and IT solutions built around your business.</p>
          </div>
          <div>
            <h3>EXPLORE</h3>
            {navigation.map(([label, href]) => (
              <a href={href} key={href}>
                {label}
              </a>
            ))}
          </div>
          <div>
            <h3>SERVICES</h3>
            <a href="#/solutions/internet-and-hosting">Internet &amp; Connectivity</a>
            <a href="#/solutions/end-to-end-networks">Enterprise Networking</a>
            <a href="#/solutions/security-and-protection">Security Solutions</a>
            <a href="#service-directory">All Services</a>
          </div>
          <div>
            <h3>CONTACT</h3>
            <a href="tel:+966133627877">+966 13 362 7877</a>
            <a href="tel:+966539331860">+966 53 933 1860</a>
            <a href="mailto:info@gulf-net.com">info@gulf-net.com</a>
            <p>
              P.O. Box 8816, Jubail City 35514,
              <br />
              Kingdom of Saudi Arabia
            </p>
          </div>
        </div>
        <div className="section-shell footer-bottom">
          <span>© {new Date().getFullYear()} GULF NET. All rights reserved.</span>
          <AnalyticsConsent />
          <a href="#home" className="back-top">
            BACK TO TOP ↑
          </a>
        </div>
      </footer>
    </>
  );
}

export default App;
