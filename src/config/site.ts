import type { PublicProject, PublicService, SiteInfo } from "@/types";

/** Verified business information supplied by the client. Used as fallback and seed data. */
export const DEFAULT_SITE: SiteInfo = {
  companyName: "MMD Construction",
  phone: "905-660-1888",
  email: "info@mmdconstruction.ca",
  address: "21-200 Edgeley Blvd., Vaughan, ON L4K 3Y8, Canada",
  serviceArea: "Greater Toronto Area and surrounding areas",
  logo: "",
  logoLight: "",
  socialLinks: {},
  headerSettings: { ctaLabel: "Let's Discuss Your Project", showPortalLink: true },
  footerSettings: {
    intro:
      "MMD Construction is a family-owned and operated general contractor serving the GTA and surrounding areas.",
    tagline: "Proudly serving the GTA and surrounding areas",
  },
  seoSettings: {
    defaultTitle: "MMD Construction | General Contractor in the GTA",
    defaultDescription:
      "Family-owned industrial, commercial, and institutional general contractor serving the Greater Toronto Area and surrounding areas.",
    ogImage: "/images/brand/og-image.webp",
  },
  policies: { privacy: "", terms: "", reviewed: false },
};

/** Kept private unless the client approves public display (Admin > Settings). */
export const DEFAULT_PRIVATE_CONTACT = {
  name: "Mike Fedrigoni",
  email: "mike@mmdconstruction.ca",
  phone: "416-791-6010",
  showPublicly: false,
};

export const DEFAULT_SERVICES: PublicService[] = [
  {
    id: "general-contracting",
    title: "General Contracting",
    slug: "general-contracting",
    icon: "hardhat",
    image: "/images/services/general-contracting.webp",
    shortDescription:
      "Full-service construction delivery for industrial, commercial, and institutional projects, with hands-on coordination and a commitment to quality.",
    description:
      "As your general contractor, MMD Construction takes responsibility for delivering your project from mobilization to completion. We coordinate trades, manage the schedule, and stay directly involved on site so that the work meets your expectations and your investment is protected.",
    features: [
      "Construction coordination",
      "Contractor and trade coordination",
      "Project execution",
      "Construction scheduling",
      "Quality-focused project delivery",
      "Communication throughout construction",
    ],
  },
  {
    id: "project-management",
    title: "Project Management",
    slug: "project-management",
    icon: "clipboard",
    image: "/images/services/project-management.webp",
    shortDescription:
      "Comprehensive project planning, coordination, communication, and oversight focused on project timelines, budgets, and client expectations.",
    description:
      "Our project management service gives you an experienced team focused on planning, coordination, and oversight. We keep stakeholders aligned, monitor progress, and communicate clearly so decisions are made on time and with the full picture.",
    features: [
      "Project planning",
      "Budget coordination",
      "Scheduling",
      "Progress monitoring",
      "Communication and reporting",
      "Stakeholder coordination",
    ],
  },
  {
    id: "design-build",
    title: "Design Build",
    slug: "design-build",
    icon: "building",
    image: "/images/services/design-build.webp",
    shortDescription:
      "An integrated approach that brings design and construction together to improve coordination, efficiency, and overall project value.",
    description:
      "Design build brings design and construction under one coordinated process. By involving construction expertise early, we help shape practical, cost-conscious designs and reduce the gaps that can slow a project down.",
    features: [
      "Integrated design and construction coordination",
      "Collaborative project planning",
      "Practical design considerations",
      "Cost-conscious construction solutions",
      "Efficient project delivery",
    ],
  },
];

/** MMD Construction project types, using photos supplied by the client. Seeded as published portfolio records. */
export const DEMO_PROJECTS: PublicProject[] = [
  {
    id: "td-insurance-auto-centres",
    title: "TD Insurance Auto Centres",
    slug: "td-insurance-auto-centres",
    category: "Commercial",
    location: "GTA, ON",
    description: "Construction of TD Insurance Auto Centre facilities across the GTA, including building exteriors, service bays, storefronts, and site work.",
    scope: "",
    coverImage: "/images/projects/commercial-project.webp",
    gallery: ["/images/projects/project-detail-02.webp", "/images/projects/project-detail-03.webp", "/images/projects/td-insurance-04.webp", "/images/projects/td-insurance-05.webp"],
    completionDate: null,
    isDemo: false,
  },
  {
    id: "churches",
    title: "Churches",
    slug: "churches",
    category: "Institutional",
    location: "GTA, ON",
    description: "Construction of church and place-of-worship facilities for congregations in the GTA and surrounding areas.",
    scope: "",
    coverImage: "/images/projects/institutional-project.webp",
    gallery: ["/images/projects/church-02.webp"],
    completionDate: null,
    isDemo: false,
  },
  {
    id: "daycares",
    title: "Daycares",
    slug: "daycares",
    category: "Institutional",
    location: "GTA, ON",
    description: "Construction of daycare and Montessori school facilities built for safe, functional early-learning environments.",
    scope: "",
    coverImage: "/images/projects/project-detail-01.webp",
    gallery: [],
    completionDate: null,
    isDemo: false,
  },
  {
    id: "animal-hospital",
    title: "Animal Hospital",
    slug: "animal-hospital",
    category: "Commercial",
    location: "GTA, ON",
    description: "Construction of an animal hospital facility, from structural steel through to the finished building.",
    scope: "",
    coverImage: "/images/projects/industrial-project.webp",
    gallery: ["/images/about/steel-structure.webp"],
    completionDate: null,
    isDemo: false,
  },
];

export const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/services", label: "Services" },
  { href: "/contact", label: "Contact" },
] as const;

export const PROJECT_TYPES = ["Industrial", "Commercial", "Institutional", "Other"] as const;
export const REQUIRED_SERVICES = ["General Contracting", "Project Management", "Design Build", "General Inquiry"] as const;
export const INQUIRY_STATUSES = ["New", "Contacted", "In Progress", "Quoted", "Closed"] as const;
/** Tender lifecycle. "Draft" tenders are never visible to trades. */
export const PROJECT_STATUSES = ["Draft", "Open for Bids", "Closed", "Awarded", "Cancelled"] as const;
export const BID_STATUSES = ["Submitted", "Under Review", "Shortlisted", "Awarded", "Not Selected"] as const;
export const TRADE_CATEGORIES = [
  "Site Work & Excavation", "Concrete", "Masonry", "Structural Steel", "Framing & Drywall", "Roofing", "Doors, Frames & Hardware",
  "Windows & Glazing", "Flooring", "Painting", "Millwork", "Mechanical / HVAC", "Plumbing", "Electrical", "Fire Protection",
  "Paving & Landscaping", "Demolition", "Other",
] as const;
export const MILESTONE_STATUSES = ["Upcoming", "In Progress", "Completed"] as const;
export const DOC_CATEGORIES = ["Drawings", "Specifications", "Scope of Work", "Addenda", "Bid Forms", "Other Documents"] as const;
export const PORTFOLIO_CATEGORIES = ["Industrial", "Commercial", "Institutional"] as const;

export const DEFAULT_PRIVACY_POLICY = `DRAFT - FOR CLIENT REVIEW BEFORE PUBLISHING

This Privacy Policy explains how MMD Construction collects, uses, and protects personal information submitted through this website.

Information We Collect
When you submit a quote request or contact form, we collect the information you provide, such as your name, company, email address, phone number, and project details. Trade Portal users also provide account and company information needed to view tenders and submit bids.

How We Use Information
We use this information to respond to inquiries, prepare quotations, communicate about projects, and provide access to the Trade Portal. We do not sell personal information.

Storage and Security
Information is stored using secure, access-controlled systems. Access is limited to authorized MMD Construction personnel.

Your Choices
You may request access to, correction of, or deletion of your personal information by contacting info@mmdconstruction.ca.

Contact
Questions about this policy can be sent to info@mmdconstruction.ca.`;

export const DEFAULT_TERMS = `DRAFT - FOR CLIENT REVIEW BEFORE PUBLISHING

By using this website, you agree to these Terms of Use.

Website Content
Content on this website is provided for general information about MMD Construction and its services. It does not constitute a quotation, offer, or contract. All projects require an individual quotation.

Imagery
Some imagery on this website may be representative and used for illustration purposes.

Trade Portal
Portal accounts are issued by MMD Construction to approved trades and subcontractors. Bids submitted through the portal are confidential. You are responsible for keeping your login credentials confidential.

Limitation of Liability
MMD Construction is not liable for any loss arising from use of this website or reliance on its general content.

Contact
Questions about these terms can be sent to info@mmdconstruction.ca.`;
