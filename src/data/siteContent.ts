import type { Page } from "../types/navigation";

export const imgs = {
  hero: "/images/tesgl-hero.png",
  cnc: "/images/cnc-manufacturing.png",
  people: "/images/engineers-inspection.png",
  balance: "/images/dynamic-balancing.png",
};

export const services = [
  "Repair & Refurbishment",
  "Operation & Maintenance",
  "Turbine Overhauls",
  "Troubleshooting",
  "Erection & Commissioning",
  "Condition Monitoring",
  "AI-Enabled Engineering",
  "Kiln Maintenance",
  "Reverse Engineering",
  "Manufacturing of Spares",
];

export const equipment = [
  "Gas Turbines",
  "Steam Turbines",
  "Wind Turbines",
  "Compressors",
  "Generators",
  "Pumps",
  "Industrial Fans",
  "Gearboxes",
  "Motors",
  "Extruders",
];

export const industries = [
  "Power Generation",
  "Oil & Gas",
  "Petrochemical & Refining",
  "Fertilizer & Chemical",
  "Mining & Metals",
  "Cement & Heavy Industries",
  "Water & Desalination",
  "Renewable Energy",
];

export const facilities = [
  ["Repair & Refurbishment Facility", "people"],
  ["NDT & Residual Life Laboratory", "people"],
  ["Precision Manufacturing Facility", "cnc"],
  ["Dynamic Balancing Facility", "balance"],
  ["Shaft Rectification & Bend Removal", "balance"],
  ["Field Engineering Support Services", "hero"],
];

export const heroData: Partial<Record<Page, [string, string, string, string]>> = {
  about: ["ABOUT TESGL", "Engineering confidence", "without compromise.", "people"],
  services: ["OUR EXPERTISE", "Engineering capability", "across the asset lifecycle.", "hero"],
  manufacturing: ["PRECISION MANUFACTURING", "Complex components.", "Controlled precision.", "cnc"],
  facilities: [
    "INTEGRATED FACILITIES",
    "Infrastructure built",
    "for engineering certainty.",
    "balance",
  ],
  industries: ["INDUSTRIES", "Sector experience.", "Engineering depth.", "people"],
  projects: ["PROJECTS & CASE STUDIES", "Engineering challenges.", "Resolved.", "hero"],
  insights: ["INSIGHTS", "Ideas shaping", "industrial performance.", "cnc"],
  careers: ["CAREERS AT TESGL", "Build what keeps", "industry moving.", "people"],
};
