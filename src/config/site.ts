import type { PublicProject, PublicService, SiteInfo } from "@/types";

/** Verified business information supplied by the client. Used as fallback and seed data. */
export const DEFAULT_SITE: SiteInfo = {
  companyName: "MMD Construction",
  phone: "905-660-1888",
  email: "info@mmdconstruction.ca",
  address: "21-200 Edgeley Blvd., Concord, ON L4K 3Y8, Canada",
  serviceArea: "Greater Toronto Area and surrounding areas",
  logo: "",
  logoLight: "",
  socialLinks: {},
  headerSettings: { ctaLabel: "Request a Quote", showPortalLink: true },
  footerSettings: {
    intro:
      "MMD Construction is a family-owned and operated industrial, commercial, and institutional (ICI) general contractor serving the GTA and surrounding areas.",
    tagline: "Proudly serving the GTA and surrounding areas",
  },
  seoSettings: {
    defaultTitle: "MMD Construction | ICI General Contractor in the GTA",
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

/**
 * Demonstration portfolio records. Stock imagery only - NOT completed MMD Construction work.
 * Seeded as unpublished; shown publicly only as clearly-labelled sample cards until the client provides real projects.
 */
export const DEMO_PROJECTS: PublicProject[] = [
  {
    id: "demo-industrial",
    title: "Industrial Facility (Sample)",
    slug: "sample-industrial-facility",
    category: "Industrial",
    location: "GTA, ON",
    description: "Sample project card using temporary stock imagery. Replace with an actual MMD Construction project from the Admin Portal.",
    scope: "",
    coverImage: "/images/projects/industrial-project.webp",
    gallery: ["/images/projects/project-detail-01.webp", "/images/projects/project-detail-03.webp"],
    completionDate: null,
    isDemo: true,
  },
  {
    id: "demo-commercial",
    title: "Commercial Building (Sample)",
    slug: "sample-commercial-building",
    category: "Commercial",
    location: "GTA, ON",
    description: "Sample project card using temporary stock imagery. Replace with an actual MMD Construction project from the Admin Portal.",
    scope: "",
    coverImage: "/images/projects/commercial-project.webp",
    gallery: ["/images/projects/project-detail-02.webp"],
    completionDate: null,
    isDemo: true,
  },
  {
    id: "demo-institutional",
    title: "Institutional Facility (Sample)",
    slug: "sample-institutional-facility",
    category: "Institutional",
    location: "GTA, ON",
    description: "Sample project card using temporary stock imagery. Replace with an actual MMD Construction project from the Admin Portal.",
    scope: "",
    coverImage: "/images/projects/institutional-project.webp",
    gallery: [],
    completionDate: null,
    isDemo: true,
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
export const PROJECT_STATUSES = ["Planning", "Pre-Construction", "In Progress", "On Hold", "Nearing Completion", "Completed"] as const;
export const MILESTONE_STATUSES = ["Upcoming", "In Progress", "Completed"] as const;
export const DOC_CATEGORIES = ["Project Plans", "Schedules", "Progress Reports", "Contracts", "Project Drawings", "Other Documents"] as const;
export const PORTFOLIO_CATEGORIES = ["Industrial", "Commercial", "Institutional"] as const;

export const DEFAULT_PRIVACY_POLICY = `DRAFT - FOR CLIENT REVIEW BEFORE PUBLISHING

This Privacy Policy explains how MMD Construction collects, uses, and protects personal information submitted through this website.

Information We Collect
When you submit a quote request or contact form, we collect the information you provide, such as your name, company, email address, phone number, and project details. Customer Portal users also provide account information needed to access project information.

How We Use Information
We use this information to respond to inquiries, prepare quotations, communicate about projects, and provide access to the Customer Portal. We do not sell personal information.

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

Customer Portal
Portal accounts are issued by MMD Construction to authorized clients. You are responsible for keeping your login credentials confidential.

Limitation of Liability
MMD Construction is not liable for any loss arising from use of this website or reliance on its general content.

Contact
Questions about these terms can be sent to info@mmdconstruction.ca.`;
