import type { Page } from "../types/navigation";

export const paths: Record<Page, string> = {
  home: "/",
  about: "/about",
  services: "/expertise",
  service: "/expertise/repair-refurbishment",
  manufacturing: "/manufacturing",
  facilities: "/facilities",
  industries: "/industries",
  projects: "/projects",
  insights: "/insights",
  careers: "/careers",
  contact: "/contact",
};

export const nav: [string, Page][] = [
  ["Home", "home"],
  ["About", "about"],
  ["Expertise", "services"],
  ["Manufacturing", "manufacturing"],
  ["Facilities", "facilities"],
  ["Industries", "industries"],
  ["Projects", "projects"],
  ["Insights", "insights"],
  ["Careers", "careers"],
  ["Contact", "contact"],
];

export const fromPath = () =>
  window.location.pathname.includes("/expertise/")
    ? "service"
    : (Object.keys(paths).find((key) => paths[key as Page] === window.location.pathname) as Page) ||
      "home";

export function go(page: Page) {
  history.pushState({}, "", paths[page]);
  dispatchEvent(new PopStateEvent("popstate"));
  scrollTo({ top: 0, behavior: "smooth" });
}
