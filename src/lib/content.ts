import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { connectDB } from "./db";
import { hasDatabase } from "./env";
import { PageContent, PortfolioProject, Service, SiteSettings } from "@/models";
import { defaultSections, HOME_DEFAULT_ORDER, PAGE_DEFS, type PageSlug } from "@/config/page-fields";
import { DEFAULT_PRIVACY_POLICY, DEFAULT_SERVICES, DEFAULT_SITE, DEFAULT_TERMS } from "@/config/site";
import type { PageData, PublicProject, PublicService, SiteInfo } from "@/types";

/** Cache tags for public content. Admin mutations invalidate only the relevant tag. */
export const TAGS = {
  settings: "site-settings",
  page: (slug: string) => `page:${slug}`,
  services: "services",
  projects: "portfolio",
} as const;

/* eslint-disable @typescript-eslint/no-explicit-any */

export async function getSiteInfo(): Promise<SiteInfo> {
  "use cache";
  cacheTag(TAGS.settings);
  const fallback: SiteInfo = {
    ...DEFAULT_SITE,
    policies: { privacy: DEFAULT_PRIVACY_POLICY, terms: DEFAULT_TERMS, reviewed: false },
  };
  if (!hasDatabase()) {
    cacheLife("hours");
    return fallback;
  }
  try {
    await connectDB();
    const s: any = await SiteSettings.findOne({ key: "global" }).lean();
    cacheLife("days");
    if (!s) return fallback;
    const pc = s.privateContact ?? {};
    return {
      companyName: s.companyName || fallback.companyName,
      phone: s.phone || fallback.phone,
      email: s.email || fallback.email,
      address: s.address || fallback.address,
      serviceArea: s.serviceArea || fallback.serviceArea,
      logo: s.logo || "",
      logoLight: s.logoLight || "",
      socialLinks: s.socialLinks ?? {},
      headerSettings: { ...fallback.headerSettings, ...(s.headerSettings ?? {}) },
      footerSettings: { ...fallback.footerSettings, ...(s.footerSettings ?? {}) },
      seoSettings: { ...fallback.seoSettings, ...(s.seoSettings ?? {}) },
      policies: {
        privacy: s.policies?.privacy || fallback.policies.privacy,
        terms: s.policies?.terms || fallback.policies.terms,
        reviewed: Boolean(s.policies?.reviewed),
      },
      // Private contact is only exposed when the client explicitly approves it in Settings.
      publicContact: pc.showPublicly ? { name: pc.name ?? "", email: pc.email ?? "", phone: pc.phone ?? "" } : null,
    };
  } catch (err) {
    console.error("[content] getSiteInfo failed", err);
    cacheLife("minutes");
    return fallback;
  }
}

export async function getPage(slug: PageSlug): Promise<PageData> {
  "use cache";
  cacheTag(TAGS.page(slug));
  const def = PAGE_DEFS[slug];
  const base: PageData = {
    slug,
    title: def.title,
    sections: defaultSections(slug),
    sectionOrder: slug === "home" ? HOME_DEFAULT_ORDER : [],
    hiddenSections: [],
    seoTitle: def.seoTitle,
    seoDescription: def.seoDescription,
  };
  if (!hasDatabase()) {
    cacheLife("hours");
    return base;
  }
  try {
    await connectDB();
    const doc: any = await PageContent.findOne({ slug }).lean();
    cacheLife("days");
    if (!doc) return base;
    const sections = { ...base.sections };
    for (const key of Object.keys(sections)) {
      const stored = doc.sections?.[key] ?? {};
      sections[key] = { ...sections[key] };
      for (const [k, v] of Object.entries(stored)) {
        if (typeof v === "string" && v.trim() !== "") sections[key][k] = v;
      }
    }
    const order: string[] = Array.isArray(doc.sectionOrder) && doc.sectionOrder.length ? doc.sectionOrder : base.sectionOrder;
    // Ensure any newly added sections still appear.
    const fullOrder = [...order.filter((k) => base.sectionOrder.includes(k)), ...base.sectionOrder.filter((k) => !order.includes(k))];
    return {
      ...base,
      sections,
      sectionOrder: fullOrder,
      hiddenSections: doc.hiddenSections ?? [],
      seoTitle: doc.seoTitle || base.seoTitle,
      seoDescription: doc.seoDescription || base.seoDescription,
    };
  } catch (err) {
    console.error(`[content] getPage(${slug}) failed`, err);
    cacheLife("minutes");
    return base;
  }
}

export async function getServices(): Promise<PublicService[]> {
  "use cache";
  cacheTag(TAGS.services);
  if (!hasDatabase()) {
    cacheLife("hours");
    return DEFAULT_SERVICES;
  }
  try {
    await connectDB();
    const docs: any[] = await Service.find({ isActive: true })
      .sort({ displayOrder: 1, createdAt: 1 })
      .select("title slug shortDescription description features image icon")
      .lean();
    cacheLife("days");
    if (!docs.length) return DEFAULT_SERVICES;
    return docs.map((d) => ({
      id: String(d._id),
      title: d.title,
      slug: d.slug,
      shortDescription: d.shortDescription ?? "",
      description: d.description ?? "",
      features: d.features ?? [],
      image: d.image ?? "",
      icon: d.icon ?? "hardhat",
    }));
  } catch (err) {
    console.error("[content] getServices failed", err);
    cacheLife("minutes");
    return DEFAULT_SERVICES;
  }
}

/** Published portfolio projects only. Returns [] when none are published. */
export async function getPublishedProjects(): Promise<PublicProject[]> {
  "use cache";
  cacheTag(TAGS.projects);
  if (!hasDatabase()) {
    cacheLife("hours");
    return [];
  }
  try {
    await connectDB();
    const docs: any[] = await PortfolioProject.find({ isPublished: true })
      .sort({ isFeatured: -1, displayOrder: 1, createdAt: -1 })
      .select("title slug category location description scope coverImage gallery completionDate isDemo")
      .limit(60)
      .lean();
    cacheLife("days");
    return docs.map((d) => ({
      id: String(d._id),
      title: d.title,
      slug: d.slug,
      category: d.category,
      location: d.location ?? "",
      description: d.description ?? "",
      scope: d.scope ?? "",
      coverImage: d.coverImage ?? "",
      gallery: d.gallery ?? [],
      completionDate: d.completionDate ? new Date(d.completionDate).toISOString() : null,
      isDemo: Boolean(d.isDemo),
    }));
  } catch (err) {
    console.error("[content] getPublishedProjects failed", err);
    cacheLife("minutes");
    return [];
  }
}
