export const solutions = [
  {
    number: "01",
    slug: "internet-and-hosting",
    icon: "globe",
    title: "Internet & Connectivity",
    description:
      "Internet access, dedicated connectivity, and hosting services for businesses and homes.",
    tags: ["Broadband", "Dedicated internet", "Hosting"],
    overview:
      "GULF NET offers internet connectivity for residential and business needs, alongside dedicated access, hosting, email, and domain name services. Discuss your location and requirements with the team to explore the right connection.",
  },
  {
    number: "02",
    slug: "end-to-end-networks",
    icon: "network",
    title: "Enterprise Networking",
    description:
      "Connect sites, people, and systems with networks designed around your requirements.",
    tags: ["LAN / WLAN", "Fibre", "Branch links"],
    overview:
      "GULF NET provides end-to-end network solutions for enterprises, smaller businesses, data centres, and service providers. Multi-vendor platforms are selected around customer requirements, quality, and scalability.",
  },
  {
    number: "03",
    slug: "it-and-operations-support",
    icon: "server",
    title: "IT Infrastructure & Data Centres",
    description: "Data centre, server, cloud, and hardware solutions for your IT environment.",
    tags: ["Data centres", "Servers", "Cloud"],
    overview:
      "GULF NET supports the infrastructure behind business systems, from data centre design and servers to hardware, virtualization, cloud services, and IT outsourcing.",
  },
  {
    number: "04",
    slug: "security-and-protection",
    icon: "shield",
    title: "Cybersecurity & Physical Security",
    description:
      "Security solutions that help protect networks, systems, facilities, and information.",
    tags: ["Firewalls", "Protection", "CCTV"],
    overview:
      "GULF NET offers network, internet, systems, and physical security solutions. The approach considers customer requirements and includes services ranging from firewalls and patch management to surveillance and disaster recovery.",
  },
  {
    number: "05",
    slug: "communications-and-collaboration",
    icon: "phone",
    title: "Communication & Collaboration",
    description:
      "Business telephone, call management, email, and meeting solutions for connected teams.",
    tags: ["Telephone", "Call management", "Meetings"],
    overview:
      "GULF NET supports communications within and between facilities, including telephone systems, unified numbers, call handling, email, and interactive meetings.",
  },
  {
    number: "06",
    slug: "software-design-and-development",
    icon: "code",
    title: "Software & Digital Solutions",
    description: "Custom applications, websites, e-commerce, and business software consultancy.",
    tags: ["Applications", "Websites", "Consultancy"],
    overview:
      "GULF NET provides custom software and digital solutions, from application and website development to e-commerce and business software consultancy.",
  },
  {
    number: "07",
    slug: "wifi-hotspots",
    icon: "wifi",
    title: "Wi-Fi Hotspot Solutions",
    description: "Centralized wireless access for public venues and other shared spaces.",
    tags: ["Public venues", "Wireless access", "Hotspots"],
    overview:
      "GULF NET offers centralized hotspot systems for locations such as restaurants, airports, and parks. Options can include social-media login and SMS functionality, depending on requirements.",
  },
  {
    number: "08",
    slug: "operations-and-consulting",
    icon: "settings",
    title: "Operations, Maintenance & Consulting",
    description:
      "Technical guidance, monitoring, and maintenance support for your facilities and IT systems.",
    tags: ["Maintenance", "Monitoring", "Consulting"],
    overview:
      "GULF NET provides maintenance, technical consultation, and support for IT systems and facilities, including data centre planning and monitoring of central services.",
  },
] as const;

export type SolutionSlug = (typeof solutions)[number]["slug"];
