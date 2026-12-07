import { z } from "zod";
import {
  DOC_CATEGORIES,
  INQUIRY_STATUSES,
  MILESTONE_STATUSES,
  PORTFOLIO_CATEGORIES,
  PROJECT_STATUSES,
  BID_STATUSES,
  PROJECT_TYPES,
  REQUIRED_SERVICES,
} from "@/config/site";

const str = (max: number) => z.string().trim().max(max);
const imageUrl = z
  .string()
  .trim()
  .max(300)
  .refine((v) => v === "" || v.startsWith("/images/") || v.startsWith("/api/uploads/"), "Invalid image URL");
const optionalDate = z
  .union([z.string(), z.null()])
  .optional()
  .transform((v) => (v ? new Date(v) : null))
  .refine((d) => d === null || !Number.isNaN(d.getTime()), "Invalid date");
const objectId = z.string().regex(/^[a-f0-9]{24}$/i, "Invalid id");
const phone = z
  .string()
  .trim()
  .min(7, "Please enter a valid phone number")
  .max(30)
  .regex(/^[+()\d\s.-]+$/, "Please enter a valid phone number");

/* ---------- Public inquiry ---------- */
export const inquirySchema = z.object({
  fullName: str(120).min(2, "Please enter your full name"),
  companyName: str(160).optional().default(""),
  email: z.string().trim().toLowerCase().email("Please enter a valid email address").max(200),
  phone,
  projectType: z.enum(PROJECT_TYPES, { message: "Please select a project type" }),
  requiredService: z.enum(REQUIRED_SERVICES, { message: "Please select a service" }),
  projectLocation: str(200).min(2, "Please enter the project location"),
  estimatedBudget: str(80).optional().default(""),
  expectedStartDate: z.string().trim().max(20).optional().default(""),
  description: str(5000).min(20, "Please describe your project (at least 20 characters)"),
  // Spam protection
  website: z.string().max(0, "Spam detected").optional().default(""),
  startedAt: z.number().optional(),
});
export type InquiryInput = z.input<typeof inquirySchema>;

/* ---------- Auth ---------- */
export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email").max(200),
  password: z.string().min(1, "Enter your password").max(200),
  portal: z.enum(["admin", "customer"]),
});
export const passwordRule = z
  .string()
  .min(10, "Use at least 10 characters")
  .max(200)
  .regex(/[A-Za-z]/, "Include at least one letter")
  .regex(/\d/, "Include at least one number");
export const forgotSchema = z.object({ email: z.string().trim().toLowerCase().email().max(200) });
export const resetSchema = z.object({ token: z.string().regex(/^[a-f0-9]{64}$/), password: passwordRule });

/* ---------- Admin: content ---------- */
export const pageUpdateSchema = z.object({
  sections: z.record(z.string().max(40), z.record(z.string().max(40), z.string().max(8000))),
  sectionOrder: z.array(z.string().max(40)).max(20).optional(),
  hiddenSections: z.array(z.string().max(40)).max(20).optional(),
  seoTitle: str(160).optional().default(""),
  seoDescription: str(320).optional().default(""),
});

export const serviceSchema = z.object({
  title: str(120).min(2),
  slug: str(80).optional().default(""),
  shortDescription: str(400).default(""),
  description: str(4000).default(""),
  features: z.array(str(160)).max(20).default([]),
  image: imageUrl.default(""),
  icon: z.enum(["hardhat", "clipboard", "building", "ruler", "wrench", "factory"]).default("hardhat"),
  displayOrder: z.coerce.number().int().min(0).max(999).default(0),
  isActive: z.boolean().default(true),
});

export const portfolioSchema = z.object({
  title: str(160).min(2),
  slug: str(80).optional().default(""),
  category: z.enum(PORTFOLIO_CATEGORIES),
  location: str(160).default(""),
  description: str(4000).default(""),
  scope: str(2000).default(""),
  coverImage: imageUrl.default(""),
  gallery: z.array(imageUrl).max(30).default([]),
  completionDate: optionalDate,
  isFeatured: z.boolean().default(false),
  isPublished: z.boolean().default(false),
  displayOrder: z.coerce.number().int().min(0).max(999).default(0),
});

export const reorderSchema = z.object({ ids: z.array(objectId).max(200) });

export const inquiryUpdateSchema = z.object({
  status: z.enum(INQUIRY_STATUSES).optional(),
  followUpDate: optionalDate,
  note: str(4000).optional(),
});

export const settingsSchema = z.object({
  companyName: str(120).min(2),
  logo: imageUrl.default(""),
  logoLight: imageUrl.default(""),
  phone: str(40),
  email: z.string().trim().email().max(200),
  address: str(300),
  serviceArea: str(200),
  socialLinks: z.object({
    linkedin: z.union([z.literal(""), z.string().url().max(300)]).default(""),
    facebook: z.union([z.literal(""), z.string().url().max(300)]).default(""),
    instagram: z.union([z.literal(""), z.string().url().max(300)]).default(""),
    youtube: z.union([z.literal(""), z.string().url().max(300)]).default(""),
  }),
  privateContact: z.object({
    name: str(120).default(""),
    email: z.union([z.literal(""), z.string().email().max(200)]).default(""),
    phone: str(40).default(""),
    showPublicly: z.boolean().default(false),
  }),
  headerSettings: z.object({ ctaLabel: str(40).default("Let's Discuss Your Project"), showPortalLink: z.boolean().default(true) }),
  footerSettings: z.object({ intro: str(600).default(""), tagline: str(160).default("") }),
  seoSettings: z.object({ defaultTitle: str(160).default(""), defaultDescription: str(320).default(""), ogImage: imageUrl.default("") }),
  policies: z.object({ privacy: str(20000).default(""), terms: str(20000).default(""), reviewed: z.boolean().default(false) }),
});

/* ---------- Admin: customers & projects ---------- */
export const customerCreateSchema = z.object({
  name: str(120).min(2),
  email: z.string().trim().toLowerCase().email().max(200),
  companyName: str(160).default(""),
  trade: str(80).default(""),
  phone: str(40).default(""),
  projectIds: z.array(objectId).max(50).default([]),
});
export const customerUpdateSchema = z.object({
  name: str(120).min(2).optional(),
  email: z.string().trim().toLowerCase().email().max(200).optional(),
  companyName: str(160).optional(),
  trade: str(80).optional(),
  phone: str(40).optional(),
  isActive: z.boolean().optional(),
});

const milestoneSchema = z.object({
  _id: z.string().optional(),
  title: str(160).min(1),
  description: str(1000).default(""),
  dueDate: optionalDate,
  status: z.enum(MILESTONE_STATUSES).default("Upcoming"),
});
export const customerProjectSchema = z.object({
  title: str(160).min(2),
  customerIds: z.array(objectId).max(50).default([]),
  location: str(200).default(""),
  description: str(4000).default(""),
  status: z.enum(PROJECT_STATUSES).default("Open for Bids"),
  tradesRequired: z.array(str(80)).max(30).default([]),
  bidDueDate: optionalDate,
  siteVisit: str(500).default(""),
  openToAllTrades: z.boolean().default(true),
  progress: z.coerce.number().int().min(0).max(100).default(0),
  startDate: optionalDate,
  estimatedCompletionDate: optionalDate,
  milestones: z.array(milestoneSchema).max(60).default([]),
  announcement: str(2000).default(""),
  internalNotes: str(8000).default(""),
  isArchived: z.boolean().default(false),
});

export const projectUpdateSchema = z.object({
  title: str(160).min(2),
  description: str(5000).default(""),
  images: z.array(objectId).max(30).default([]),
  isCustomerVisible: z.boolean().default(true),
});

export const bidSchema = z.object({
  projectId: objectId,
  amount: z.coerce.number({ message: "Enter your bid amount" }).positive("Enter your bid amount").max(1_000_000_000),
  notes: str(5000).default(""),
  fileId: objectId.nullable().default(null),
});
export const bidStatusSchema = z.object({ status: z.enum(BID_STATUSES) });

export const fileInitSchema = z.object({
  projectId: objectId,
  kind: z.enum(["image", "document"]),
  filename: str(200).min(1),
  mimeType: str(120),
  size: z.number().int().positive(),
});

export const documentSchema = z.object({
  projectId: objectId,
  fileId: objectId,
  title: str(160).min(2),
  category: z.enum(DOC_CATEGORIES),
});

export const messageSchema = z.object({ projectId: objectId, body: str(5000).min(1, "Message cannot be empty") });

export const profileSchema = z.object({
  name: str(120).min(2),
  companyName: str(160).default(""),
  phone: str(40).default(""),
  contactPreference: z.enum(["email", "phone"]).default("email"),
});
export const passwordChangeSchema = z.object({ currentPassword: z.string().min(1).max(200), newPassword: passwordRule });
