/**
 * Idempotent database seed. Safe to run repeatedly: existing records are never overwritten.
 *   npm run seed
 * Seeds: site settings (verified company info), 4 page content records, 3 confirmed services,
 * and the published portfolio projects (client-supplied photos).
 * Does NOT seed users, passwords, or testimonials.
 */
import "dotenv/config";
import { config as loadEnv } from "dotenv";
import mongoose from "mongoose";
import { PageContent, PortfolioProject, Service, SiteSettings } from "../src/models";
import { defaultSections, HOME_DEFAULT_ORDER, PAGE_DEFS } from "../src/config/page-fields";
import { DEFAULT_PRIVACY_POLICY, DEFAULT_PRIVATE_CONTACT, DEFAULT_SERVICES, DEFAULT_SITE, DEFAULT_TERMS, DEMO_PROJECTS } from "../src/config/site";

loadEnv({ path: ".env.local" });

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set (add it to .env.local)");
  await mongoose.connect(uri);
  console.log("Connected. Seeding...");

  // Ensure indexes exist (unique emails, slugs, upload folder+filename, TTLs, etc.)
  await Promise.all(Object.values(mongoose.models).map((m) => m.syncIndexes()));

  const settings = await SiteSettings.updateOne(
    { key: "global" },
    {
      $setOnInsert: {
        key: "global",
        companyName: DEFAULT_SITE.companyName,
        phone: DEFAULT_SITE.phone,
        email: DEFAULT_SITE.email,
        address: DEFAULT_SITE.address,
        serviceArea: DEFAULT_SITE.serviceArea,
        logo: "",
        logoLight: "",
        socialLinks: {},
        privateContact: DEFAULT_PRIVATE_CONTACT,
        headerSettings: DEFAULT_SITE.headerSettings,
        footerSettings: DEFAULT_SITE.footerSettings,
        seoSettings: DEFAULT_SITE.seoSettings,
        policies: { privacy: DEFAULT_PRIVACY_POLICY, terms: DEFAULT_TERMS, reviewed: false },
      },
    },
    { upsert: true },
  );
  console.log(`Site settings: ${settings.upsertedCount ? "created" : "already present"}`);

  for (const def of Object.values(PAGE_DEFS)) {
    const r = await PageContent.updateOne(
      { slug: def.slug },
      {
        $setOnInsert: {
          slug: def.slug,
          title: def.title,
          sections: defaultSections(def.slug),
          sectionOrder: def.slug === "home" ? HOME_DEFAULT_ORDER : [],
          hiddenSections: [],
          seoTitle: def.seoTitle,
          seoDescription: def.seoDescription,
          isPublished: true,
        },
      },
      { upsert: true },
    );
    console.log(`Page "${def.slug}": ${r.upsertedCount ? "created" : "already present"}`);
  }

  for (const [i, s] of DEFAULT_SERVICES.entries()) {
    const r = await Service.updateOne(
      { slug: s.slug },
      {
        $setOnInsert: {
          title: s.title,
          slug: s.slug,
          shortDescription: s.shortDescription,
          description: s.description,
          features: s.features,
          image: s.image,
          icon: s.icon,
          displayOrder: i,
          isActive: true,
        },
      },
      { upsert: true },
    );
    console.log(`Service "${s.title}": ${r.upsertedCount ? "created" : "already present"}`);
  }

  // Remove the earlier stock-image sample records (never published).
  const removed = await PortfolioProject.deleteMany({ isDemo: true, isPublished: false, slug: /^sample-/ });
  if (removed.deletedCount) console.log(`Removed ${removed.deletedCount} old sample project(s).`);

  for (const [i, p] of DEMO_PROJECTS.entries()) {
    const r = await PortfolioProject.updateOne(
      { slug: p.slug },
      {
        $setOnInsert: {
          title: p.title,
          slug: p.slug,
          category: p.category,
          location: p.location,
          description: p.description,
          scope: "",
          coverImage: p.coverImage,
          gallery: p.gallery,
          isFeatured: true,
          isPublished: true, // client-supplied photos of MMD projects
          isDemo: false,
          displayOrder: i,
        },
      },
      { upsert: true },
    );
    console.log(`Project "${p.title}": ${r.upsertedCount ? "created" : "already present"}`);
  }

  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
