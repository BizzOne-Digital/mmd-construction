/**
 * Structured content definition for the four public pages.
 * Drives: public page rendering defaults, database seeding, and the Admin "Pages" editor.
 * Field types are intentionally limited (no raw HTML) so content stays on-brand and safe.
 *
 * "lines" fields store one item per line. Items written as "Title | Description" are split into two parts.
 */
export type FieldType = "text" | "textarea" | "image" | "lines";
export type FieldDef = { key: string; label: string; type: FieldType; default: string; help?: string };
export type SectionDef = { key: string; label: string; fields: FieldDef[]; orderable?: boolean };
export type PageDef = { slug: PageSlug; title: string; path: string; seoTitle: string; seoDescription: string; sections: SectionDef[] };
export type PageSlug = "home" | "about" | "services" | "contact";

const ABOUT_BODY = `At MMD Construction, we understand the commitment our clients make when undertaking a construction project. Our mission is to protect that investment by ensuring every project is built to meet our clients' expectations, while maximizing the value of their investment and meeting their required timelines.

As a family-owned and operated general contractor, we remain directly involved throughout every stage of construction. We focus on practical and cost-effective solutions, making informed decisions and managing each project with our clients' best interests in mind, without compromising the quality of our work.`;

const CTA_FIELDS = (heading: string, description: string): FieldDef[] => [
  { key: "heading", label: "Heading", type: "text", default: heading },
  { key: "description", label: "Description", type: "textarea", default: description },
  { key: "button", label: "Button label", type: "text", default: "Let's Discuss Your Project" },
];

export const PAGE_DEFS: Record<PageSlug, PageDef> = {
  home: {
    slug: "home",
    title: "Home",
    path: "/",
    seoTitle: "General Contractor in the GTA | MMD Construction",
    seoDescription:
      "MMD Construction is a family-owned industrial, commercial, and institutional (ICI) general contractor serving the Greater Toronto Area and surrounding areas.",
    sections: [
      {
        key: "hero",
        label: "Hero",
        fields: [
          { key: "eyebrow", label: "Eyebrow", type: "text", default: "Industrial • Commercial • Institutional" },
          { key: "heading", label: "Heading", type: "text", default: "General Contractor Serving the GTA and Surrounding Areas" },
          {
            key: "description",
            label: "Supporting description",
            type: "textarea",
            default:
              "We build for businesses, developers and property owners across the GTA and surrounding areas. Family-owned since 2008, we remain directly involved in every project from planning through completion.",
          },
          { key: "primaryCta", label: "Primary button", type: "text", default: "Let's Discuss Your Project" },
          { key: "secondaryCta", label: "Secondary button", type: "text", default: "Explore Our Services" },
          { key: "image", label: "Hero image (desktop)", type: "image", default: "/images/hero/hero-desktop.webp" },
          { key: "mobileImage", label: "Hero image (mobile)", type: "image", default: "/images/hero/hero-mobile.webp" },
        ],
      },
      {
        key: "sectors",
        label: "Construction Sectors",
        orderable: true,
        fields: [
          {
            key: "items",
            label: "Sectors (Title | Description)",
            type: "lines",
            default:
              "Industrial | Facilities, warehouses, and production spaces\nCommercial | Offices, retail, and commercial buildings\nInstitutional | Public, educational, and community facilities",
          },
        ],
      },
      {
        key: "services",
        label: "Our Services",
        orderable: true,
        fields: [
          { key: "label", label: "Section label", type: "text", default: "Our Services" },
          { key: "heading", label: "Heading", type: "text", default: "Comprehensive Construction Solutions" },
          {
            key: "description",
            label: "Description",
            type: "textarea",
            default:
              "From planning to project completion, we deliver the expertise, leadership, and execution required to bring your construction project to life.",
          },
        ],
      },
      {
        key: "about",
        label: "About MMD Construction",
        orderable: true,
        fields: [
          { key: "label", label: "Section label", type: "text", default: "About MMD Construction" },
          { key: "heading", label: "Heading", type: "text", default: "A Family-Owned Partner Invested in Your Success" },
          { key: "body", label: "Body (blank line between paragraphs)", type: "textarea", default: ABOUT_BODY },
          { key: "cta", label: "Button label", type: "text", default: "Learn More About Us" },
          { key: "image", label: "Image", type: "image", default: "/images/about/about-construction.webp" },
        ],
      },
      {
        key: "why",
        label: "Why Choose MMD",
        orderable: true,
        fields: [
          { key: "label", label: "Section label", type: "text", default: "Why Choose MMD Construction" },
          { key: "heading", label: "Heading", type: "text", default: "A Contractor That Stays Invested From Start to Finish" },
          {
            key: "items",
            label: "Values (Title | Description)",
            type: "lines",
            default: [
              "Family-Owned and Operated | Ownership stays close to the work, so decisions are made by people who care about the outcome.",
              "Direct Project Involvement | We remain directly involved through every stage of construction, not just at kickoff.",
              "Quality-Focused Construction | Every project is managed with a clear focus on workmanship and meeting expectations.",
              "Practical and Cost-Effective Solutions | We look for sensible ways to deliver value without compromising quality.",
              "Commitment to Project Timelines | Planning and coordination are built around your required schedule.",
              "Client-Focused Decision Making | Each decision is made with your investment and best interests in mind.",
            ].join("\n"),
          },
        ],
      },
      {
        key: "projects",
        label: "Featured Projects",
        orderable: true,
        fields: [
          { key: "label", label: "Section label", type: "text", default: "Featured Projects" },
          { key: "heading", label: "Heading", type: "text", default: "Built with Purpose. Delivered with Precision." },
          {
            key: "description",
            label: "Description",
            type: "textarea",
            default: "A selection of industrial, commercial, and institutional work across the GTA and surrounding areas.",
          },
        ],
      },
      {
        key: "process",
        label: "Construction Process",
        orderable: true,
        fields: [
          { key: "label", label: "Section label", type: "text", default: "Our Construction Process" },
          { key: "heading", label: "Heading", type: "text", default: "A Clear, Coordinated Path to Completion" },
          {
            key: "items",
            label: "Steps (Title | Description)",
            type: "lines",
            default: [
              "Initial Consultation | Understand project requirements, client objectives, and expectations.",
              "Planning & Coordination | Develop the appropriate project scope, schedule, and construction approach.",
              "Project Execution | Coordinate construction activities, communication, and project delivery.",
              "Quality Review & Completion | Review completed work and coordinate final project requirements.",
            ].join("\n"),
          },
        ],
      },
      {
        key: "cta",
        label: "Contact CTA",
        orderable: true,
        fields: CTA_FIELDS(
          "Let's Build Your Next Project",
          "Get in touch with MMD Construction to explore the possibilities for your next project.",
        ),
      },
    ],
  },
  about: {
    slug: "about",
    title: "About Us",
    path: "/about",
    seoTitle: "About Us | Family-Owned ICI General Contractor | MMD Construction",
    seoDescription:
      "Learn about MMD Construction, a family-owned and operated general contractor delivering industrial, commercial, and institutional projects across the GTA.",
    sections: [
      {
        key: "hero",
        label: "Page Hero",
        fields: [
          { key: "heading", label: "Heading", type: "text", default: "Built on Commitment. Focused on Quality." },
          {
            key: "subtitle",
            label: "Subtitle",
            type: "textarea",
            default: "A family-owned and operated general contractor serving the GTA and surrounding areas.",
          },
          { key: "image", label: "Banner image", type: "image", default: "/images/banners/about-hero.webp" },
        ],
      },
      {
        key: "overview",
        label: "Company Overview",
        fields: [
          { key: "label", label: "Section label", type: "text", default: "Who We Are" },
          { key: "heading", label: "Heading", type: "text", default: "A Family-Owned Partner Invested in Your Success" },
          { key: "body", label: "Body (blank line between paragraphs)", type: "textarea", default: ABOUT_BODY },
          { key: "image", label: "Image", type: "image", default: "/images/about/construction-team.webp" },
        ],
      },
      {
        key: "mission",
        label: "Our Mission",
        fields: [
          { key: "label", label: "Section label", type: "text", default: "Our Mission" },
          {
            key: "body",
            label: "Mission statement",
            type: "textarea",
            default:
              "Our mission is to protect our clients' investment by delivering construction projects that meet their expectations, maximize value, and respect required timelines without compromising quality.",
          },
        ],
      },
      {
        key: "approach",
        label: "Our Approach",
        fields: [
          { key: "label", label: "Section label", type: "text", default: "Our Approach" },
          { key: "heading", label: "Heading", type: "text", default: "How We Manage Every Project" },
          { key: "image", label: "Image", type: "image", default: "/images/about/steel-structure.webp" },
          {
            key: "items",
            label: "Approach points (Title | Description)",
            type: "lines",
            default: [
              "Direct involvement throughout construction | We stay on top of the work from planning through completion.",
              "Practical decision making | Decisions are grounded in what works on site and what serves the project.",
              "Cost-effective solutions | We look for value at every stage without cutting corners.",
              "Client-first project management | Your goals, budget, and schedule guide how the project is run.",
              "Quality-focused construction | Workmanship and attention to detail are non-negotiable.",
              "Clear communication | You know where your project stands and what comes next.",
            ].join("\n"),
          },
        ],
      },
      {
        key: "industries",
        label: "Industries We Serve",
        fields: [
          { key: "label", label: "Section label", type: "text", default: "Industries We Serve" },
          { key: "heading", label: "Heading", type: "text", default: "Industrial, Commercial, and Institutional Construction" },
          {
            key: "items",
            label: "Industries (Title | Description)",
            type: "lines",
            default: [
              "Industrial Construction | Construction and improvement of industrial facilities, warehouses, and production spaces.",
              "Commercial Construction | Construction for commercial buildings, offices, and business spaces.",
              "Institutional Construction | Construction for public, educational, and community-focused facilities.",
            ].join("\n"),
          },
          { key: "industrialImage", label: "Industrial image", type: "image", default: "/images/projects/industrial-project.webp" },
          { key: "commercialImage", label: "Commercial image", type: "image", default: "/images/projects/commercial-project.webp" },
          { key: "institutionalImage", label: "Institutional image", type: "image", default: "/images/projects/institutional-project.webp" },
        ],
      },
      {
        key: "values",
        label: "Company Values",
        fields: [
          { key: "label", label: "Section label", type: "text", default: "Company Values" },
          { key: "heading", label: "Heading", type: "text", default: "The Principles Behind Our Work" },
          {
            key: "items",
            label: "Values (Title | Description)",
            type: "lines",
            default: [
              "Quality | We build to a standard we are proud to put our name on.",
              "Accountability | We take ownership of our work, our commitments, and our results.",
              "Efficiency | We plan carefully and coordinate closely to make the most of time and budget.",
              "Trust | We earn long-term relationships through honest, consistent communication.",
              "Collaboration | We work alongside owners, architects, engineers, and trades as one team.",
            ].join("\n"),
          },
        ],
      },
      {
        key: "cta",
        label: "Contact CTA",
        fields: CTA_FIELDS(
          "Ready to Discuss Your Project?",
          "Tell us about your industrial, commercial, or institutional project and our team will follow up to discuss next steps.",
        ),
      },
    ],
  },
  services: {
    slug: "services",
    title: "Services",
    path: "/services",
    seoTitle: "General Contracting, Project Management & Design Build | MMD Construction",
    seoDescription:
      "General contracting, project management, and design-build services for industrial, commercial, and institutional projects across the GTA.",
    sections: [
      {
        key: "hero",
        label: "Page Hero",
        fields: [
          { key: "heading", label: "Heading", type: "text", default: "Construction Solutions Built Around Your Project" },
          {
            key: "description",
            label: "Description",
            type: "textarea",
            default:
              "Comprehensive general contracting, project management, and design-build services for industrial, commercial, and institutional projects.",
          },
          { key: "image", label: "Banner image", type: "image", default: "/images/banners/services-hero.webp" },
        ],
      },
      {
        key: "intro",
        label: "Introduction",
        fields: [
          { key: "label", label: "Section label", type: "text", default: "What We Do" },
          { key: "heading", label: "Heading", type: "text", default: "One Accountable Partner for Your ICI Project" },
          {
            key: "description",
            label: "Description",
            type: "textarea",
            default:
              "Every project is quoted individually. Explore our core services below, then get in touch and we will discuss the right approach for your project.",
          },
        ],
      },
      {
        key: "cta",
        label: "Contact CTA",
        fields: CTA_FIELDS(
          "Not Sure Which Service Fits?",
          "Share your project details and we will help you determine the right delivery approach.",
        ),
      },
    ],
  },
  contact: {
    slug: "contact",
    title: "Contact",
    path: "/contact",
    seoTitle: "Contact | Let's Discuss Your Project | MMD Construction",
    seoDescription:
      "Contact MMD Construction in Vaughan, Ontario to discuss your industrial, commercial, or institutional construction project. Let's discuss your project.",
    sections: [
      {
        key: "hero",
        label: "Page Hero",
        fields: [
          { key: "heading", label: "Heading", type: "text", default: "Let's Discuss Your Next Project" },
          {
            key: "subtitle",
            label: "Subtitle",
            type: "textarea",
            default:
              "Contact MMD Construction to discuss your industrial, commercial, or institutional construction requirements.",
          },
          { key: "image", label: "Banner image", type: "image", default: "/images/banners/contact-hero.webp" },
        ],
      },
      {
        key: "form",
        label: "Quote Form",
        fields: [
          { key: "label", label: "Section label", type: "text", default: "Let's Discuss Your Project" },
          { key: "heading", label: "Heading", type: "text", default: "Tell Us About Your Project" },
          {
            key: "description",
            label: "Description",
            type: "textarea",
            default: "Complete the form below and a member of our team will follow up to discuss your project.",
          },
          {
            key: "successMessage",
            label: "Success message",
            type: "textarea",
            default: "Thank you. Your inquiry has been received and our team will be in touch shortly.",
          },
        ],
      },
      {
        key: "map",
        label: "Location Map",
        fields: [{ key: "heading", label: "Heading", type: "text", default: "Visit Our Office" }],
      },
    ],
  },
};

export const HOME_DEFAULT_ORDER = PAGE_DEFS.home.sections.filter((s) => s.orderable).map((s) => s.key);

export function defaultSections(slug: PageSlug) {
  const out: Record<string, Record<string, string>> = {};
  for (const s of PAGE_DEFS[slug].sections) {
    out[s.key] = Object.fromEntries(s.fields.map((f) => [f.key, f.default]));
  }
  return out;
}

/** Parses a "lines" field into items. "Title | Description" splits into two parts. */
export function parseLines(value: string | undefined) {
  return (value ?? "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const [title, ...rest] = l.split("|");
      return { title: title.trim(), description: rest.join("|").trim() };
    });
}

export function paragraphs(value: string | undefined) {
  return (value ?? "").split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
}
