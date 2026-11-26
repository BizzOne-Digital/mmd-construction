export type SocialLinks = { linkedin?: string; facebook?: string; instagram?: string; youtube?: string };

export type SiteInfo = {
  companyName: string;
  phone: string;
  email: string;
  address: string;
  serviceArea: string;
  logo: string;
  logoLight: string;
  socialLinks: SocialLinks;
  headerSettings: { ctaLabel?: string; showPortalLink?: boolean };
  footerSettings: { intro?: string; tagline?: string };
  seoSettings: { defaultTitle?: string; defaultDescription?: string; ogImage?: string };
  policies: { privacy?: string; terms?: string; reviewed?: boolean };
  publicContact?: { name: string; email: string; phone: string } | null;
};

export type PublicService = {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  description: string;
  features: string[];
  image: string;
  icon: string;
};

export type PublicProject = {
  id: string;
  title: string;
  slug: string;
  category: "Industrial" | "Commercial" | "Institutional";
  location: string;
  description: string;
  scope: string;
  coverImage: string;
  gallery: string[];
  completionDate: string | null;
  isDemo: boolean;
};

export type PageData = {
  slug: string;
  title: string;
  sections: Record<string, Record<string, string>>;
  sectionOrder: string[];
  hiddenSections: string[];
  seoTitle: string;
  seoDescription: string;
};

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  role: "admin" | "customer";
  companyName: string;
  phone: string;
};
