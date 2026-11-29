import type { SolutionSlug } from "./solutions";

export type GulfService = {
  slug: string;
  solution: SolutionSlug;
  title: string;
  summary: string;
  overview: string;
  focus: [string, string, string];
};

export const gulfServices = [
  {
    slug: "dedicated-internet-access",
    solution: "internet-and-hosting",
    title: "Dedicated Internet Access",
    summary: "Exclusive internet bandwidth for organizations with critical connectivity needs.",
    overview:
      "Dedicated Internet Access allocates a connection's bandwidth to one organization rather than sharing it with other users. It is intended for businesses that depend on a consistent, high-speed connection for critical applications and communications.",
    focus: [
      "Bandwidth allocated to a single organization",
      "Connectivity for business applications and services",
      "Support for voice, video, and online collaboration",
    ],
  },
  {
    slug: "residential-broadband",
    solution: "internet-and-hosting",
    title: "Residential Broadband",
    summary: "Internet connectivity for households and everyday online activities.",
    overview:
      "Residential broadband connects homes to the internet for communication, browsing, and online services. GULF NET's profile lists residential broadband among its internet service offerings; contact the team to discuss coverage and available options.",
    focus: [
      "Internet access for households",
      "Connectivity for everyday online activities",
      "Service options subject to location and requirements",
    ],
  },
  {
    slug: "business-broadband",
    solution: "internet-and-hosting",
    title: "Business Broadband",
    summary: "Broadband connectivity for offices and business operations.",
    overview:
      "Business broadband provides internet access for an organization's people and systems. GULF NET offers business broadband alongside dedicated internet access, allowing customers to discuss the option that best fits their connectivity requirements.",
    focus: [
      "Internet access for business locations",
      "Connectivity for teams and online services",
      "Requirements-based discussion of available access options",
    ],
  },
  {
    slug: "wired-wireless-internet",
    solution: "internet-and-hosting",
    title: "Wired & Wireless Internet Access",
    summary: "Internet connectivity using wired and wireless network technologies.",
    overview:
      "Wired and wireless access connects people and facilities to internet services using different network technologies. The appropriate approach depends on the location, existing infrastructure, and the devices that need to connect.",
    focus: [
      "Wired access for connected facilities",
      "Wireless access where mobility is needed",
      "Connectivity options matched to the site",
    ],
  },
  {
    slug: "narrowband-internet",
    solution: "internet-and-hosting",
    title: "Wired Narrowband Internet",
    summary: "Wired narrowband access for suitable connectivity requirements.",
    overview:
      "Narrowband internet is a lower-bandwidth form of wired internet access listed in GULF NET's company profile. It may be relevant to requirements where the available connection or application does not require broadband capacity.",
    focus: [
      "Wired narrowband connectivity",
      "Consideration of application bandwidth needs",
      "Availability and suitability confirmed with the team",
    ],
  },
  {
    slug: "internet-backbone-carrier",
    solution: "internet-and-hosting",
    title: "Internet Backbone & Carrier Services",
    summary: "Backbone and carrier connectivity for network operators and organizations.",
    overview:
      "Internet backbone and carrier services support connections between networks. GULF NET lists these services as part of its internet portfolio, alongside access solutions for residential and business users.",
    focus: [
      "Internet backbone connectivity",
      "Carrier service requirements",
      "Connectivity discussions for network operators and organizations",
    ],
  },
  {
    slug: "web-hosting",
    solution: "internet-and-hosting",
    title: "Web Hosting",
    summary: "Hosting services for web pages and business presence online.",
    overview:
      "Web hosting provides the infrastructure for making web pages available online. GULF NET lists web page hosting alongside email and domain services, bringing related online presence requirements into one conversation.",
    focus: [
      "Hosting for web pages",
      "Support for an online business presence",
      "Related email and domain requirements",
    ],
  },
  {
    slug: "email-accounts",
    solution: "internet-and-hosting",
    title: "Email Accounts",
    summary: "Email account services for online business communication.",
    overview:
      "Email accounts are part of GULF NET's internet and hosting portfolio. They support communication needs alongside web hosting and domain name services for organizations establishing an online presence.",
    focus: [
      "Email account requirements",
      "Business communication needs",
      "Coordination with hosting and domain services",
    ],
  },
  {
    slug: "domain-name-service",
    solution: "internet-and-hosting",
    title: "Domain Name Service",
    summary: "Domain name services supporting access to online resources.",
    overview:
      "Domain Name Service (DNS) connects domain names to the network addresses used to reach online services. GULF NET lists DNS alongside web hosting and email accounts as part of its internet service offering.",
    focus: [
      "Domain name service requirements",
      "Connections between names and network addresses",
      "Coordination with websites and email",
    ],
  },
  {
    slug: "end-to-end-network-services",
    solution: "end-to-end-networks",
    title: "End-to-End Network Services",
    summary: "Network solutions that bring connectivity and infrastructure together.",
    overview:
      "GULF NET provides end-to-end network services for enterprises, smaller businesses, data centres, and service providers. The company profile describes a multi-vendor approach that considers each customer's requirements, quality, and scalability.",
    focus: [
      "Network solutions for different organizations",
      "Multi-vendor technology selection",
      "Quality and scalability considerations",
    ],
  },
  {
    slug: "network-design-implementation",
    solution: "end-to-end-networks",
    title: "Network Design & Implementation",
    summary: "Network planning and implementation shaped around your sites and systems.",
    overview:
      "Network design and implementation bring together the connections, routers, switches, and wireless technologies a facility needs. GULF NET considers the customer's requirements and selects suitable multi-vendor platforms.",
    focus: [
      "Network and site requirements",
      "Wired and wireless infrastructure",
      "Routers, switches, and scalability",
    ],
  },
  {
    slug: "lan-wlan-networks",
    solution: "end-to-end-networks",
    title: "LAN & WLAN Networks",
    summary: "Wired and wireless local networks for facilities and teams.",
    overview:
      "Local area networks connect devices and systems within a facility. GULF NET offers LAN and WLAN solutions using networking equipment such as routers and switches, with technology selected around the customer's requirements.",
    focus: [
      "Wired LAN and wireless WLAN connectivity",
      "Routers and switches for facility networks",
      "Multi-vendor solutions with quality and scalability in mind",
    ],
  },
  {
    slug: "branch-connectivity",
    solution: "end-to-end-networks",
    title: "Branch Connectivity",
    summary: "Connect separate business locations and the services they share.",
    overview:
      "Branch connectivity brings separate facilities into a shared network. It helps organizations access and connect systems such as accounts, servers, telephone systems, and cameras across locations.",
    focus: [
      "Connectivity between separate branches",
      "Access to shared servers and managed services",
      "Interconnection of communications and camera systems",
    ],
  },
  {
    slug: "network-redundancy",
    solution: "end-to-end-networks",
    title: "Network Redundancy & Failover",
    summary: "Routing, switching, and failover solutions for network continuity.",
    overview:
      "Network redundancy provides alternative paths or resources when a connection or component is unavailable. GULF NET lists static and dynamic routing, switching, load balancing, and network failover among its solutions.",
    focus: [
      "Static and dynamic routing and switching",
      "Load balancing and failover",
      "Network continuity planning for enterprise and provider environments",
    ],
  },
  {
    slug: "wifi-hotspot",
    solution: "wifi-hotspots",
    title: "WiFi Hotspot Systems",
    summary: "Centralized wireless hotspot systems for public and business spaces.",
    overview:
      "A centralized WiFi hotspot system provides wireless access for visitors and users in shared spaces. GULF NET's profile describes hotspot solutions for locations such as restaurants, airports, and parks.",
    focus: [
      "Centralized wireless hotspot access",
      "Social media login options",
      "SMS functionality and features suited to the location",
    ],
  },
  {
    slug: "wireless-radio-links",
    solution: "end-to-end-networks",
    title: "Wireless Radio Links",
    summary: "Short- and long-distance wireless connectivity between locations.",
    overview:
      "Wireless radio links connect locations over short or long distances. GULF NET describes solutions designed for high data rates and low latency, suitable for enterprise and wireless internet service provider requirements.",
    focus: [
      "Short- and long-distance radio connectivity",
      "High-data-rate, low-latency requirements",
      "Solutions for enterprises and wireless service providers",
    ],
  },
  {
    slug: "optical-fiber-management",
    solution: "end-to-end-networks",
    title: "Optical Fiber Services & Management",
    summary: "Optical fiber services and infrastructure management solutions.",
    overview:
      "Optical fiber infrastructure supports network connections across facilities and between locations. GULF NET offers fiber services and management solutions for internet service providers and enterprise customers.",
    focus: [
      "Optical fiber services and solutions",
      "Fiber management requirements",
      "Infrastructure for providers and enterprise networks",
    ],
  },
  {
    slug: "copper-cabling",
    solution: "end-to-end-networks",
    title: "Copper Cabling & Infrastructure",
    summary: "Structured copper cabling for connected facilities.",
    overview:
      "Cabling is the physical foundation that connects network devices throughout a facility. GULF NET's infrastructure services include UTP copper cabling alongside optical fiber solutions.",
    focus: [
      "UTP copper cable infrastructure",
      "Connections for equipment throughout a facility",
      "Cabling planned around site and network requirements",
    ],
  },
  {
    slug: "firewall-security",
    solution: "security-and-protection",
    title: "Network Security & Firewalls",
    summary: "Firewall solutions selected around the needs of your network.",
    overview:
      "A firewall helps control network traffic and protect systems from unwanted access. GULF NET considers customer requirements and multi-vendor platforms when recommending network and endpoint security solutions.",
    focus: [
      "Firewall solutions for different network environments",
      "Protection for network users and data",
      "Vendor selection based on customer requirements",
    ],
  },
  {
    slug: "internet-protection",
    solution: "security-and-protection",
    title: "Internet Protection",
    summary: "Security features that help protect businesses from online threats.",
    overview:
      "Internet protection addresses threats such as malware, viruses, and unauthorized access. GULF NET's profile describes a combination of security features that can help safeguard business information and online activity.",
    focus: [
      "Firewall and antivirus protection",
      "Intrusion detection systems",
      "Protection against malware and other online threats",
    ],
  },
  {
    slug: "physical-it-security",
    solution: "security-and-protection",
    title: "Physical IT Security",
    summary: "Physical security solutions for IT environments and facilities.",
    overview:
      "Physical security complements digital safeguards by addressing protection of the spaces and equipment that support an organization. GULF NET lists physical security and modular physical IT security solutions in its portfolio.",
    focus: [
      "Physical security requirements",
      "Modular physical IT security solutions",
      "Protection considered alongside facility and IT needs",
    ],
  },
  {
    slug: "surveillance-systems",
    solution: "security-and-protection",
    title: "Surveillance Camera Systems",
    summary: "Camera systems supporting security and operational visibility.",
    overview:
      "Surveillance systems help organizations monitor property and facilities. GULF NET offers camera solutions suited to the requirements of a site and its applicable legal and privacy obligations.",
    focus: [
      "Camera systems for property and facilities",
      "Monitoring needs for the site",
      "Security and privacy considerations",
    ],
  },
  {
    slug: "security-policies-configuration",
    solution: "security-and-protection",
    title: "Security Policies & Configuration",
    summary: "Guidance on system security policies and configuration.",
    overview:
      "Security policies and configuration help establish how systems and networks are protected and managed. GULF NET lists systems security, security procedures, and configuration among its IT security services.",
    focus: [
      "Systems security requirements",
      "Security policies and procedures",
      "Network and system configuration",
    ],
  },
  {
    slug: "patch-management",
    solution: "security-and-protection",
    title: "Patch Management",
    summary: "Support for managing software patches and security updates.",
    overview:
      "Patch management helps organizations address software updates across their systems. GULF NET lists patch management solutions and software patch assistance as part of its IT and security offering.",
    focus: [
      "Software patch requirements",
      "Security update management",
      "Consideration of affected systems and operations",
    ],
  },
  {
    slug: "pki-digital-signatures",
    solution: "security-and-protection",
    title: "PKI & Digital Signatures",
    summary: "Public key infrastructure and digital signature solutions.",
    overview:
      "Public key infrastructure (PKI) and digital signatures support digital identity and verification. GULF NET lists these technologies among its security solutions for organizations with relevant requirements.",
    focus: [
      "Public key infrastructure requirements",
      "Digital signature solutions",
      "Security needs for digital communications",
    ],
  },
  {
    slug: "disaster-recovery",
    solution: "security-and-protection",
    title: "Disaster Recovery Solutions",
    summary: "Recovery solutions for business systems and information.",
    overview:
      "Disaster recovery considers how systems and information can be restored after disruption. GULF NET includes disaster recovery solutions in its IT security portfolio, alongside system protection and infrastructure services.",
    focus: [
      "Recovery requirements for business systems",
      "Information and infrastructure considerations",
      "Planning alongside wider security needs",
    ],
  },
  {
    slug: "network-security-training",
    solution: "security-and-protection",
    title: "Network Security Training",
    summary: "Advanced training for network security configuration.",
    overview:
      "Network security training helps teams build awareness of security and configuration requirements. GULF NET's profile lists high-end training for network security configuration as a consultancy service.",
    focus: [
      "Network security configuration",
      "Training for relevant enterprise requirements",
      "Security awareness and technical understanding",
    ],
  },
  {
    slug: "data-center-design",
    solution: "it-and-operations-support",
    title: "Data Center Design & Implementation",
    summary: "Planning and implementation of centralized data center infrastructure.",
    overview:
      "A data center brings an organization's central IT services together. GULF NET offers consultancy, design, and implementation for data centers, considering the systems and infrastructure a facility needs.",
    focus: [
      "Data center consultancy and design",
      "Implementation of central infrastructure",
      "Planning around facility and service requirements",
    ],
  },
  {
    slug: "data-center-monitoring",
    solution: "operations-and-consulting",
    title: "Data Center Monitoring & Maintenance",
    summary: "Monitoring and maintenance of centralized IT services.",
    overview:
      "Centralized services require ongoing attention to remain organized and operational. GULF NET describes monitoring and maintenance services for the central systems within a data center.",
    focus: [
      "Monitoring of central services",
      "Maintenance for data center systems",
      "Support for ongoing facility operations",
    ],
  },
  {
    slug: "server-solutions",
    solution: "it-and-operations-support",
    title: "Server Solutions",
    summary: "Server hardware and software for storage, hosting, and data management.",
    overview:
      "Servers support services such as data management, storage, and hosting. GULF NET describes server solutions with hardware and software specifications suited to facilities of different sizes.",
    focus: [
      "Data management and storage",
      "Hosting and central IT services",
      "Hardware and software requirements for the facility",
    ],
  },
  {
    slug: "cloud-services",
    solution: "it-and-operations-support",
    title: "Cloud Services",
    summary: "Cloud service solutions for business IT requirements.",
    overview:
      "Cloud services provide another way to support business IT systems and resources. GULF NET lists cloud services alongside networking, server infrastructure, and technical consultancy.",
    focus: [
      "Cloud service requirements",
      "Consideration of existing IT infrastructure",
      "Technical consultation on business needs",
    ],
  },
  {
    slug: "virtualization",
    solution: "it-and-operations-support",
    title: "Virtualization",
    summary: "Virtualization solutions for IT infrastructure.",
    overview:
      "Virtualization allows IT resources to be represented and managed in software rather than tied to a single physical system. GULF NET lists virtualization among its IT and security solutions.",
    focus: [
      "Virtualization requirements",
      "Consideration of server and hardware systems",
      "Alignment with the organization's IT environment",
    ],
  },
  {
    slug: "it-hardware",
    solution: "it-and-operations-support",
    title: "IT Hardware Systems & Solutions",
    summary: "Hardware systems to support business IT infrastructure.",
    overview:
      "Hardware underpins networks, servers, and the systems people use every day. GULF NET offers IT hardware systems and solutions as part of its broader technology portfolio.",
    focus: [
      "Business IT hardware requirements",
      "Hardware supporting networks and servers",
      "Consideration of existing systems and infrastructure",
    ],
  },
  {
    slug: "it-outsourcing",
    solution: "it-and-operations-support",
    title: "IT Outsourcing",
    summary: "Outsourced IT support for business technology needs.",
    overview:
      "IT outsourcing allows an organization to obtain external assistance for technology requirements. GULF NET lists IT outsourcing alongside technical consultancy, hardware, and maintenance services.",
    focus: [
      "External IT support requirements",
      "Coordination with existing business systems",
      "Support shaped around the organization's needs",
    ],
  },
  {
    slug: "operations-maintenance",
    solution: "operations-and-consulting",
    title: "Operations & Maintenance",
    summary: "Maintenance support for facilities and their IT systems.",
    overview:
      "Maintenance services help organizations address issues affecting their facilities and IT systems. GULF NET describes support during a maintenance contract so internal teams can stay focused on their work.",
    focus: [
      "Maintenance support during the contract",
      "Assistance with facility and system issues",
      "Support for ongoing business operations",
    ],
  },
  {
    slug: "technical-consulting",
    solution: "operations-and-consulting",
    title: "IT & Technical Consulting",
    summary: "Technical guidance for IT systems and infrastructure decisions.",
    overview:
      "GULF NET offers consulting for information technology systems relevant to an organization, including data center design. The service helps customers discuss their requirements and identify suitable technology solutions.",
    focus: [
      "IT systems and infrastructure advice",
      "Technical consultations for business requirements",
      "Data center design guidance",
    ],
  },
  {
    slug: "telephone-communications",
    solution: "communications-and-collaboration",
    title: "Telephone & Communications",
    summary: "Business telephone and communication systems for connected teams.",
    overview:
      "Communications services help people connect within and across facilities. GULF NET's profile describes telephone-central systems, unified numbers, call management, email, and interactive meeting services.",
    focus: [
      "Telephone systems and unified numbers",
      "Call responses, forwarding, and management",
      "Email and interactive meeting requirements",
    ],
  },
  {
    slug: "custom-application-development",
    solution: "software-design-and-development",
    title: "Custom Application Development",
    summary: "Application design and development for specific business requirements.",
    overview:
      "Custom applications are designed around an organization's particular workflows and requirements. GULF NET lists customized application development as part of its software and IT services.",
    focus: [
      "Application requirements for the organization",
      "Custom software design and development",
      "Solutions aligned with business workflows",
    ],
  },
  {
    slug: "desktop-application-development",
    solution: "software-design-and-development",
    title: "Desktop Application Development",
    summary: "Desktop software development for business use.",
    overview:
      "Desktop applications provide software functionality on users' computers. GULF NET lists desktop app development among its software services for organizations with specific application needs.",
    focus: [
      "Desktop software requirements",
      "Application development for business use",
      "Consideration of users and existing systems",
    ],
  },
  {
    slug: "business-website-development",
    solution: "software-design-and-development",
    title: "Business Website Design & Development",
    summary: "Website design and development for a business presence online.",
    overview:
      "A business website helps an organization present its services and reach customers online. GULF NET offers business website design and development alongside related hosting and e-commerce services.",
    focus: [
      "Business website design",
      "Website development",
      "Coordination with hosting and online presence needs",
    ],
  },
  {
    slug: "ecommerce-solutions",
    solution: "software-design-and-development",
    title: "E-commerce Solutions",
    summary: "E-commerce solutions and services for businesses online.",
    overview:
      "E-commerce solutions support businesses that want to offer products or services online. GULF NET lists e-commerce services alongside website design and custom application development.",
    focus: [
      "Online commerce requirements",
      "E-commerce solutions and services",
      "Alignment with a business website and customer needs",
    ],
  },
  {
    slug: "dynamics-ax-crm-consultancy",
    solution: "software-design-and-development",
    title: "Microsoft Dynamics AX & CRM Consultancy",
    summary: "Consultancy for Microsoft Dynamics AX and CRM requirements.",
    overview:
      "GULF NET lists Microsoft Dynamics AX and CRM consultancy within its software services. This offering is for organizations seeking advice on these business systems and their requirements.",
    focus: ["Microsoft Dynamics AX consultancy", "CRM consultancy", "Business system requirements"],
  },
  {
    slug: "sharepoint-consultancy",
    solution: "software-design-and-development",
    title: "SharePoint Consultancy",
    summary: "Consultancy for SharePoint and business collaboration requirements.",
    overview:
      "SharePoint is used by organizations to support content and collaboration. GULF NET lists SharePoint consultancy alongside its other business software and technical consultation services.",
    focus: [
      "SharePoint consultancy",
      "Business content and collaboration requirements",
      "Consideration of existing systems and users",
    ],
  },
] as const satisfies readonly GulfService[];

export const serviceConsiderations: Record<(typeof gulfServices)[number]["slug"], string> = {
  "dedicated-internet-access":
    "Consider the bandwidth your applications need, the importance of a consistent connection, and how the service will connect to your existing network. Dedicated bandwidth differs from a shared broadband connection; exact service terms should be confirmed for your location.",
  "residential-broadband":
    "The number of people and devices in a home, the activities they use online, and local service availability all affect the choice of connection. Ask the team about the options available at your address.",
  "business-broadband":
    "Consider how many users and locations need access, as well as the applications that depend on the connection. Organizations with more critical bandwidth requirements can also discuss dedicated internet access.",
  "wired-wireless-internet":
    "Wired access is useful for fixed equipment, while wireless access can support devices that move around a facility. Site layout, coverage, and existing infrastructure should be considered when choosing an approach.",
  "narrowband-internet":
    "Narrowband capacity is lower than broadband, so the data requirements of the application matter. Discuss the site, existing equipment, and service availability before selecting this access method.",
  "internet-backbone-carrier":
    "Backbone and carrier requirements depend on the networks and locations being connected and their capacity needs. Discuss the intended service, coverage, and technical requirements with the GULF NET team.",
  "web-hosting":
    "Consider the website's purpose, the domain name it will use, and any related email requirements. The hosting arrangement and available service options should be discussed for the specific site.",
  "email-accounts":
    "Consider who needs an account, the domain associated with those accounts, and how email fits with existing communications. The team can discuss requirements alongside web hosting and DNS.",
  "domain-name-service":
    "DNS is relevant when a domain needs to direct users to services such as a website or email. Discuss the domain and the services it needs to reach so the appropriate requirements can be identified.",
  "end-to-end-network-services":
    "Consider the sites, users, and systems that need to connect, as well as future capacity and security needs. These requirements inform the selection of network technologies across different vendors.",
  "network-design-implementation":
    "The layout of a facility, the number of users and devices, existing equipment, and future growth all influence network design. Discuss how wired, wireless, and branch connections should work together.",
  "lan-wlan-networks":
    "A useful network plan considers the size and layout of the facility, connected devices, wireless coverage, and future expansion. Routers, switches, and wireless technologies can then be considered together rather than in isolation.",
  "branch-connectivity":
    "Identify the branches, users, and services that need to communicate, including servers, telephone systems, and cameras. The connectivity approach should account for the distance between sites and the access each location requires.",
  "network-redundancy":
    "Redundancy planning starts with identifying important connections and the effect of an interruption. Routing, load balancing, and failover can then be considered according to the network's design and continuity requirements.",
  "wifi-hotspot":
    "The layout of the venue, expected users, and how visitors connect are important considerations. GULF NET's profile describes options such as social media login and SMS functionality for centralized hotspots.",
  "wireless-radio-links":
    "Consider the distance between sites, required data rate, latency, and the suitability of the locations for a wireless link. Enterprise and provider requirements can differ, so the link should be assessed for its intended use.",
  "optical-fiber-management":
    "Fiber requirements depend on the locations and equipment being connected and the infrastructure already in place. Fiber management should be considered as part of the wider network and cabling plan.",
  "copper-cabling":
    "Consider where network devices will be located, the facility layout, and how the cabling will connect to existing equipment. Copper and optical fiber can each play a role in the overall infrastructure.",
  "firewall-security":
    "A firewall should be considered in the context of users, applications, and network traffic. GULF NET's multi-vendor approach means the choice of security solution is guided by customer requirements rather than one platform alone.",
  "internet-protection":
    "Online protection benefits from considering multiple types of risk rather than relying on a single tool. Firewalls, antivirus software, and intrusion detection each address different aspects of a security setup.",
  "physical-it-security":
    "Start with the facilities, IT equipment, and physical access risks that matter to the organization. Physical safeguards should complement network and system security rather than replace them.",
  "surveillance-systems":
    "The areas to be monitored, viewing needs, and relevant privacy obligations should inform the system design. Discuss the requirements of the site and the capabilities appropriate to the deployment.",
  "security-policies-configuration":
    "Clear policies help define responsibilities and security expectations, while configuration puts relevant settings into practice. Consider the systems, users, and network environment covered by those policies.",
  "patch-management":
    "Organizations should consider which systems require updates and how patching may affect normal operations. Patch management is part of a broader security approach that also includes configuration and other protective measures.",
  "pki-digital-signatures":
    "Consider which users, systems, and digital transactions require identity or signature verification. PKI and digital signature requirements should be discussed in the context of the organization's security needs.",
  "disaster-recovery":
    "Identify important systems and information, the impact of an interruption, and the recovery needs of the business. Recovery is distinct from day-to-day protection and should be considered alongside it.",
  "network-security-training":
    "Training needs depend on the participants' responsibilities and the network technologies they work with. Discuss the relevant configuration and security topics with the team before arranging training.",
  "data-center-design":
    "A data center plan should consider the central services, equipment, and infrastructure the organization needs. Design and implementation requirements can be discussed together with future monitoring and maintenance needs.",
  "data-center-monitoring":
    "Consider which central services need monitoring, how maintenance fits the facility's operations, and who is responsible for addressing issues. These requirements should reflect the actual data center environment.",
  "server-solutions":
    "The right server requirements depend on the services it will support, such as storage, hosting, or data management. Hardware and software specifications should be considered in relation to the size and needs of the facility.",
  "cloud-services":
    "Cloud requirements depend on the business services involved and how they need to work with existing infrastructure. Discuss the intended use and current environment to identify appropriate options.",
  virtualization:
    "Virtualization should be considered alongside the existing hardware, servers, and applications. The right approach depends on how the organization intends to use and manage its IT resources.",
  "it-hardware":
    "Hardware selection should reflect the systems it needs to support and the equipment already in use. Discuss network, server, and facility requirements together to identify suitable specifications.",
  "it-outsourcing":
    "Define the areas where external assistance is needed and how that assistance should work with the organization's own team. The scope of outsourced support can then be discussed against business requirements.",
  "operations-maintenance":
    "The systems covered, the issues to be addressed, and the duration of support should be agreed as part of a maintenance arrangement. Requirements vary according to the facility and its operations.",
  "technical-consulting":
    "A consultation can begin with the organization's current systems, the challenge it is trying to solve, and any infrastructure constraints. Data center planning is one of the areas described in the company profile.",
  "telephone-communications":
    "Consider the number of users and locations, call handling needs, and how telephone services should work with email or meetings. The profile includes options such as unified numbers, forwarding, and automatic responses.",
  "custom-application-development":
    "Define the users, business processes, and functions the application needs to support. Existing systems and the way people will use the software are important inputs to its design.",
  "desktop-application-development":
    "Consider who will use the application, the tasks it must support, and the computers or existing systems it needs to work with. These requirements help shape the desktop software discussion.",
  "business-website-development":
    "The website's audience, content, and goals should guide its design. Hosting, domain names, and e-commerce may also be relevant depending on how the business wants to use its online presence.",
  "ecommerce-solutions":
    "Consider what the business wants to offer online, the customer experience, and how e-commerce fits with its website. Requirements should be discussed before selecting or developing a solution.",
  "dynamics-ax-crm-consultancy":
    "Identify the business processes and users involved, along with the role of Dynamics AX or CRM in the existing environment. Consultancy can then focus on the organization's specific questions and requirements.",
  "sharepoint-consultancy":
    "Consider the teams, content, and collaboration needs involved, as well as the organization's current systems. These details help define the scope of a SharePoint consultation.",
};
