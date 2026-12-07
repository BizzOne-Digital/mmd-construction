import mongoose, { Schema, type Model } from "mongoose";

const { ObjectId } = Schema.Types;
const opts = { timestamps: true } as const;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function model(name: string, schema: Schema<any>): Model<any> {
  return mongoose.models[name] || mongoose.model(name, schema);
}

/* ---------- User ---------- */
const UserSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, lowercase: true, trim: true, maxlength: 200 },
    passwordHash: { type: String, default: null, select: false },
    role: { type: String, enum: ["admin", "customer"], required: true },
    companyName: { type: String, default: "", maxlength: 160 },
    trade: { type: String, default: "", maxlength: 80 }, // trade category for Trade Portal accounts
    phone: { type: String, default: "", maxlength: 40 },
    contactPreference: { type: String, enum: ["email", "phone"], default: "email" },
    isActive: { type: Boolean, default: true },
    lastLoginAt: { type: Date, default: null },
  },
  opts,
);
UserSchema.index({ email: 1 }, { unique: true });
UserSchema.index({ role: 1, createdAt: -1 });
export const User = model("User", UserSchema);

/* ---------- Session ---------- */
const SessionSchema = new Schema(
  {
    userId: { type: ObjectId, ref: "User", required: true },
    tokenHash: { type: String, required: true },
    expiresAt: { type: Date, required: true },
    userAgent: { type: String, default: "" },
  },
  opts,
);
SessionSchema.index({ tokenHash: 1 }, { unique: true });
SessionSchema.index({ userId: 1 });
SessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
export const Session = model("Session", SessionSchema);

/* ---------- AuthToken (account invitations + password resets) ---------- */
const AuthTokenSchema = new Schema(
  {
    userId: { type: ObjectId, ref: "User", required: true },
    tokenHash: { type: String, required: true },
    type: { type: String, enum: ["invite", "reset"], required: true },
    expiresAt: { type: Date, required: true },
    usedAt: { type: Date, default: null },
  },
  opts,
);
AuthTokenSchema.index({ tokenHash: 1 }, { unique: true });
AuthTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
export const AuthToken = model("AuthToken", AuthTokenSchema);

/* ---------- RateLimit (shared across serverless instances) ---------- */
const RateLimitSchema = new Schema({
  key: { type: String, required: true },
  count: { type: Number, default: 0 },
  expiresAt: { type: Date, required: true },
});
RateLimitSchema.index({ key: 1 }, { unique: true });
RateLimitSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
export const RateLimit = model("RateLimit", RateLimitSchema);

/* ---------- ActivityLog (audit trail) ---------- */
const ActivityLogSchema = new Schema(
  {
    actorId: { type: ObjectId, ref: "User", default: null },
    actorName: { type: String, default: "" },
    action: { type: String, required: true },
    entity: { type: String, required: true },
    entityId: { type: String, default: "" },
    summary: { type: String, default: "" },
  },
  opts,
);
ActivityLogSchema.index({ createdAt: -1 });
export const ActivityLog = model("ActivityLog", ActivityLogSchema);

/* ---------- PageContent ---------- */
const PageContentSchema = new Schema(
  {
    slug: { type: String, required: true, enum: ["home", "about", "services", "contact"] },
    title: { type: String, required: true },
    sections: { type: Schema.Types.Mixed, default: {} },
    sectionOrder: { type: [String], default: [] },
    hiddenSections: { type: [String], default: [] },
    seoTitle: { type: String, default: "" },
    seoDescription: { type: String, default: "" },
    isPublished: { type: Boolean, default: true },
  },
  { ...opts, minimize: false },
);
PageContentSchema.index({ slug: 1 }, { unique: true });
export const PageContent = model("PageContent", PageContentSchema);

/* ---------- Service ---------- */
const ServiceSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true },
    shortDescription: { type: String, default: "" },
    description: { type: String, default: "" },
    features: { type: [String], default: [] },
    image: { type: String, default: "" },
    icon: { type: String, default: "hardhat" },
    displayOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  opts,
);
ServiceSchema.index({ slug: 1 }, { unique: true });
ServiceSchema.index({ isActive: 1, displayOrder: 1 });
export const Service = model("Service", ServiceSchema);

/* ---------- PortfolioProject ---------- */
const PortfolioProjectSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true },
    category: { type: String, enum: ["Industrial", "Commercial", "Institutional"], required: true },
    location: { type: String, default: "" },
    description: { type: String, default: "" },
    scope: { type: String, default: "" },
    coverImage: { type: String, default: "" },
    gallery: { type: [String], default: [] },
    completionDate: { type: Date, default: null },
    isFeatured: { type: Boolean, default: false },
    isPublished: { type: Boolean, default: false },
    isDemo: { type: Boolean, default: false },
    displayOrder: { type: Number, default: 0 },
  },
  opts,
);
PortfolioProjectSchema.index({ slug: 1 }, { unique: true });
PortfolioProjectSchema.index({ isPublished: 1, displayOrder: 1 });
export const PortfolioProject = model("PortfolioProject", PortfolioProjectSchema);

/* ---------- Inquiry ---------- */
const InquirySchema = new Schema(
  {
    fullName: { type: String, required: true },
    companyName: { type: String, default: "" },
    email: { type: String, required: true, lowercase: true },
    phone: { type: String, required: true },
    projectType: { type: String, required: true },
    requiredService: { type: String, required: true },
    projectLocation: { type: String, required: true },
    estimatedBudget: { type: String, default: "" },
    expectedStartDate: { type: Date, default: null },
    description: { type: String, required: true },
    status: { type: String, enum: ["New", "Contacted", "In Progress", "Quoted", "Closed"], default: "New" },
    followUpDate: { type: Date, default: null },
    internalNotes: {
      type: [{ body: String, authorName: String, createdAt: { type: Date, default: Date.now } }],
      default: [],
    },
    fingerprint: { type: String, required: true },
    ip: { type: String, default: "", select: false },
  },
  opts,
);
InquirySchema.index({ status: 1, createdAt: -1 });
InquirySchema.index({ fingerprint: 1, createdAt: -1 });
export const Inquiry = model("Inquiry", InquirySchema);

/* ---------- CustomerProject ---------- */
const MilestoneSchema = new Schema({
  title: { type: String, required: true },
  description: { type: String, default: "" },
  dueDate: { type: Date, default: null },
  status: { type: String, enum: ["Upcoming", "In Progress", "Completed"], default: "Upcoming" },
});
const CustomerProjectSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    customerIds: { type: [{ type: ObjectId, ref: "User" }], default: [] },
    location: { type: String, default: "" },
    description: { type: String, default: "" },
    status: {
      type: String,
      enum: ["Draft", "Open for Bids", "Closed", "Awarded", "Cancelled"],
      default: "Open for Bids",
    },
    tradesRequired: { type: [String], default: [] },
    bidDueDate: { type: Date, default: null },
    siteVisit: { type: String, default: "" },
    /** true: every active trade account can see the tender; false: only invited trades (customerIds). */
    openToAllTrades: { type: Boolean, default: true },
    progress: { type: Number, min: 0, max: 100, default: 0 },
    startDate: { type: Date, default: null },
    estimatedCompletionDate: { type: Date, default: null },
    milestones: { type: [MilestoneSchema], default: [] },
    announcement: { type: String, default: "" },
    internalNotes: { type: String, default: "", select: false },
    isArchived: { type: Boolean, default: false },
  },
  opts,
);
CustomerProjectSchema.index({ customerIds: 1, isArchived: 1 });
CustomerProjectSchema.index({ isArchived: 1, updatedAt: -1 });
export const CustomerProject = model("CustomerProject", CustomerProjectSchema);

/* ---------- ProjectUpdate ---------- */
const ProjectUpdateSchema = new Schema(
  {
    projectId: { type: ObjectId, ref: "CustomerProject", required: true },
    title: { type: String, required: true },
    description: { type: String, default: "" },
    images: { type: [{ type: ObjectId, ref: "PrivateFile" }], default: [] },
    publishedAt: { type: Date, default: Date.now },
    isCustomerVisible: { type: Boolean, default: true },
    createdBy: { type: ObjectId, ref: "User" },
  },
  opts,
);
ProjectUpdateSchema.index({ projectId: 1, publishedAt: -1 });
export const ProjectUpdate = model("ProjectUpdate", ProjectUpdateSchema);

/* ---------- PrivateFile + FileChunk (chunked private storage for project photos & documents) ---------- */
const PrivateFileSchema = new Schema(
  {
    projectId: { type: ObjectId, ref: "CustomerProject", required: true },
    kind: { type: String, enum: ["image", "document"], required: true },
    filename: { type: String, required: true },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true },
    chunkCount: { type: Number, required: true },
    receivedChunks: { type: Number, default: 0 },
    complete: { type: Boolean, default: false },
    uploadedBy: { type: ObjectId, ref: "User" },
    /** Bid attachments are visible only to admins and the trade that uploaded them. */
    isBidFile: { type: Boolean, default: false },
  },
  opts,
);
PrivateFileSchema.index({ projectId: 1, kind: 1 });
PrivateFileSchema.index({ complete: 1, createdAt: 1 });
export const PrivateFile = model("PrivateFile", PrivateFileSchema);

const FileChunkSchema = new Schema({
  fileId: { type: ObjectId, ref: "PrivateFile", required: true },
  n: { type: Number, required: true },
  data: { type: Buffer, required: true },
});
FileChunkSchema.index({ fileId: 1, n: 1 }, { unique: true });
export const FileChunk = model("FileChunk", FileChunkSchema);

/* ---------- ProjectDocument ---------- */
export const DOCUMENT_CATEGORIES = [
  "Drawings",
  "Specifications",
  "Scope of Work",
  "Addenda",
  "Bid Forms",
  "Other Documents",
] as const;
const ProjectDocumentSchema = new Schema(
  {
    projectId: { type: ObjectId, ref: "CustomerProject", required: true },
    title: { type: String, required: true },
    category: { type: String, enum: DOCUMENT_CATEGORIES, default: "Other Documents" },
    storageId: { type: ObjectId, ref: "PrivateFile", required: true },
    filename: { type: String, required: true },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true },
    uploadedBy: { type: ObjectId, ref: "User" },
  },
  opts,
);
ProjectDocumentSchema.index({ projectId: 1, createdAt: -1 });
export const ProjectDocument = model("ProjectDocument", ProjectDocumentSchema);

/* ---------- Message ---------- */
const MessageSchema = new Schema(
  {
    projectId: { type: ObjectId, ref: "CustomerProject", required: true },
    senderId: { type: ObjectId, ref: "User", required: true },
    recipientId: { type: ObjectId, ref: "User", default: null },
    fromAdmin: { type: Boolean, required: true },
    body: { type: String, required: true, maxlength: 5000 },
    readAt: { type: Date, default: null },
  },
  opts,
);
MessageSchema.index({ projectId: 1, createdAt: 1 });
MessageSchema.index({ fromAdmin: 1, readAt: 1 });
export const Message = model("Message", MessageSchema);

/* ---------- Bid (trade submission on a tender) ---------- */
const BidSchema = new Schema(
  {
    projectId: { type: ObjectId, ref: "CustomerProject", required: true },
    tradeId: { type: ObjectId, ref: "User", required: true },
    trade: { type: String, default: "" },
    amount: { type: Number, required: true, min: 0 },
    notes: { type: String, default: "", maxlength: 5000 },
    fileId: { type: ObjectId, ref: "PrivateFile", default: null },
    filename: { type: String, default: "" },
    status: { type: String, enum: ["Submitted", "Under Review", "Shortlisted", "Awarded", "Not Selected"], default: "Submitted" },
    submittedAt: { type: Date, default: Date.now },
  },
  opts,
);
BidSchema.index({ projectId: 1, tradeId: 1 }, { unique: true });
BidSchema.index({ tradeId: 1, updatedAt: -1 });
export const Bid = model("Bid", BidSchema);

/* ---------- SiteSettings ---------- */
const SiteSettingsSchema = new Schema(
  {
    key: { type: String, default: "global" },
    companyName: { type: String, default: "MMD Construction" },
    logo: { type: String, default: "" },
    logoLight: { type: String, default: "" },
    phone: { type: String, default: "" },
    email: { type: String, default: "" },
    address: { type: String, default: "" },
    serviceArea: { type: String, default: "" },
    socialLinks: { type: Schema.Types.Mixed, default: {} },
    privateContact: { type: Schema.Types.Mixed, default: {} },
    headerSettings: { type: Schema.Types.Mixed, default: {} },
    footerSettings: { type: Schema.Types.Mixed, default: {} },
    seoSettings: { type: Schema.Types.Mixed, default: {} },
    policies: { type: Schema.Types.Mixed, default: {} },
  },
  { ...opts, minimize: false },
);
SiteSettingsSchema.index({ key: 1 }, { unique: true });
export const SiteSettings = model("SiteSettings", SiteSettingsSchema);

/* ---------- StoredUpload (public images stored in MongoDB for serverless hosting) ---------- */
export const UPLOAD_FOLDERS = ["products", "gallery", "pages", "misc", "projects"] as const;
const StoredUploadSchema = new Schema(
  {
    folder: { type: String, required: true, enum: UPLOAD_FOLDERS },
    filename: { type: String, required: true },
    originalName: { type: String, default: "" },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true },
    data: { type: Buffer, required: true, select: false },
    visibility: { type: String, enum: ["public", "private"], default: "public" },
    projectId: { type: ObjectId, default: null },
    uploadedBy: { type: ObjectId, ref: "User" },
  },
  opts,
);
StoredUploadSchema.index({ folder: 1, filename: 1 }, { unique: true });
StoredUploadSchema.index({ createdAt: -1 });
export const StoredUpload = model("StoredUpload", StoredUploadSchema);
