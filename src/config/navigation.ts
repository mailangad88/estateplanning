/** Main navigation. Icons are lucide-react names, mapped in components/SiteHeader.tsx. */
export interface NavLink {
  href: string;
  label: string;
  desc?: string;
  icon?: string;
}
export interface NavGroup {
  label: string;
  links: NavLink[];
  /** Promo panel on the right of the mega menu. */
  feature?: { title: string; text: string; href: string; cta: string };
  footer?: NavLink;
}

/**
 * Three items (2026-12-24 simplify pass, was four dropdowns plus Pricing): what we do, free help, and the price.
 * Life-stage pages are one link here and listed in full on /estate-planning-for and in the footer; videos,
 * quizzes, checklists, comparisons and the course are reached from the hubs and the footer.
 */
export const NAV: NavGroup[] = [
  {
    label: "Services",
    links: [
      { href: "/wills", label: "Wills", desc: "Who inherits and who raises your kids", icon: "ScrollText" },
      { href: "/living-trusts", label: "Living trusts", desc: "Pass property without probate court", icon: "ShieldCheck" },
      { href: "/power-of-attorney", label: "Power of attorney", desc: "Someone you trust handles money", icon: "Scale" },
      { href: "/healthcare-directives", label: "Healthcare directives", desc: "Your medical wishes in writing", icon: "Stethoscope" },
      { href: "/probate", label: "Probate help", desc: "For executors and heirs", icon: "Landmark" },
      { href: "/trust-administration", label: "Trust administration", desc: "For successor trustees", icon: "ClipboardList" },
      { href: "/estate-planning-for", label: "Plans by life stage", desc: "New parents, retirees, blended families and more", icon: "Users" },
      { href: "/how-it-works", label: "How it works", desc: "From the free call to a signed plan", icon: "CalendarCheck" },
    ],
    feature: {
      title: "Not sure what you need?",
      text: "Answer a few questions and we suggest the documents that fit your family. It takes about two minutes.",
      href: "/plan-finder",
      cta: "Start the plan finder",
    },
  },
  {
    label: "Free help",
    links: [
      { href: "/tools", label: "Calculators", desc: "Will or trust, probate cost and more", icon: "Calculator" },
      { href: "/free", label: "Free downloads", desc: "Worksheets, kits and checklists", icon: "Download" },
      { href: "/my-plan", label: "My family plan", desc: "Your people, assets and documents in one place", icon: "ClipboardList" },
      { href: "/guides", label: "Guides", desc: "Plain-English explainers", icon: "BookOpen" },
      { href: "/learn", label: "Library", desc: "Every topic, organized", icon: "Library" },
      { href: "/estate-planning", label: "Rules by state", desc: "What Illinois law says, and other states", icon: "MapPin" },
      { href: "/glossary", label: "Glossary", desc: "Legal words, explained", icon: "FileText" },
      { href: "/faq", label: "FAQ", desc: "Cost, process and timing", icon: "CircleHelp" },
    ],
    feature: {
      title: "How ready is your plan?",
      text: "Ten questions, a score out of 100 and the next step for your family.",
      href: "/tools/plan-readiness-assessment",
      cta: "Get my score",
    },
    footer: { href: "/resources", label: "Everything in one place" },
  },
];
