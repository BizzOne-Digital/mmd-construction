/**
 * One-time content update for the December 2026 client revisions.
 *   npx tsx scripts/apply-client-changes.ts
 * Only replaces text that still matches the previous default wording, so anything
 * already edited in the Admin Portal is left untouched. Safe to run more than once.
 */
import "dotenv/config";
import { config as loadEnv } from "dotenv";
import mongoose from "mongoose";
import { PageContent, SiteSettings } from "../src/models";

loadEnv({ path: ".env.local" });

const EXACT: [string, string][] = [
  ["ICI General Contractor Serving the GTA and Surrounding Areas", "General Contractor Serving the GTA and Surrounding Areas"],
  [
    "A family-owned construction partner delivering practical, cost-effective, and quality-driven construction solutions for industrial, commercial, and institutional clients.",
    "We build for businesses, developers and property owners across the GTA and surrounding areas. Family-owned since 2008, we remain directly involved in every project from planning through completion.",
  ],
  [
    "Get in touch with MMD Construction to discuss your industrial, commercial, or institutional project in the GTA and surrounding areas.",
    "Get in touch with MMD Construction to explore the possibilities for your next project.",
  ],
  ["Request a Quote", "Let's Discuss Your Project"],
  ["ICI General Contractor in the GTA | MMD Construction", "General Contractor in the GTA | MMD Construction"],
  ["MMD Construction | ICI General Contractor in the GTA", "MMD Construction | General Contractor in the GTA"],
  ["Contact & Request a Quote | MMD Construction", "Contact | Let's Discuss Your Project | MMD Construction"],
];
const PARTIAL: [string, string][] = [
  ["Concord, ON", "Vaughan, ON"],
  ["in Concord, Ontario", "in Vaughan, Ontario"],
  ["Request a quote today.", "Let's discuss your project."],
  ["request a quote and we will discuss", "get in touch and we will discuss"],
  ["Customer Portal", "Trade Portal"],
];

let changes = 0;
function fix(value: unknown): unknown {
  if (typeof value === "string") {
    let next = value;
    for (const [a, b] of EXACT) if (next === a) next = b;
    for (const [a, b] of PARTIAL) next = next.split(a).join(b);
    if (next !== value) changes++;
    return next;
  }
  if (Array.isArray(value)) return value.map(fix);
  if (value && typeof value === "object" && !(value instanceof Date) && !(value instanceof mongoose.Types.ObjectId)) {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, fix(v)]));
  }
  return value;
}

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set (add it to .env.local)");
  await mongoose.connect(uri);

  for (const page of await PageContent.find().lean<{ _id: unknown; slug: string; sections: unknown; seoTitle: string; seoDescription: string }[]>()) {
    const before = changes;
    const $set = { sections: fix(page.sections), seoTitle: fix(page.seoTitle), seoDescription: fix(page.seoDescription) };
    if (changes > before) {
      await PageContent.updateOne({ _id: page._id }, { $set });
      console.log(`Page "${page.slug}": ${changes - before} field(s) updated`);
    }
  }

  const s = await SiteSettings.findOne({ key: "global" }).lean<Record<string, unknown>>();
  if (s) {
    const before = changes;
    const keys = ["address", "headerSettings", "footerSettings", "seoSettings", "policies"] as const;
    const $set: Record<string, unknown> = {};
    for (const k of keys) if (k in s) $set[k] = fix(s[k]);
    if (changes > before) {
      await SiteSettings.updateOne({ _id: s._id }, { $set });
      console.log(`Site settings: ${changes - before} field(s) updated`);
    }
  }
  console.log(changes ? "Done." : "Nothing to update (already applied or edited in Admin).");
  await mongoose.disconnect();
}

main().catch(async (e) => {
  console.error(e);
  await mongoose.disconnect();
  process.exit(1);
});
