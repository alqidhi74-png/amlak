import { pgTable, text, uuid, timestamp, boolean, integer, jsonb, index, uniqueIndex } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";

export const companies = pgTable("tatwir_companies", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  verified: boolean("verified").notNull().default(false),
});
export const memberships = pgTable("tatwir_memberships", {
  userId: text("user_id").primaryKey(),
  companyId: uuid("company_id").notNull().references(() => companies.id),
});
export const authUsers = pgTable("tatwir_auth_users", {
  id: uuid("id").primaryKey().defaultRandom(),
  commercialRegister: text("commercial_register"),
  email: text("email").notNull(),
  phone: text("phone"),
  passwordHash: text("password_hash").notNull(),
  emailVerifiedAt: timestamp("email_verified_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, t => [
  index("tatwir_auth_users_cr_idx").on(t.commercialRegister),
  uniqueIndex("tatwir_auth_users_email_unique").on(t.email),
]);
export const authSessions = pgTable("tatwir_auth_sessions", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => authUsers.id, { onDelete: "cascade" }),
  tokenHash: text("token_hash").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, t => [
  uniqueIndex("tatwir_auth_sessions_token_unique").on(t.tokenHash),
  index("tatwir_auth_sessions_user_idx").on(t.userId),
]);
export const companySubscriptions = pgTable("tatwir_company_subscriptions", {
  id: uuid("id").primaryKey().defaultRandom(),
  companyId: uuid("company_id").notNull().references(() => companies.id),
  plan: text("plan").notNull().default("institution-annual"),
  status: text("status").notNull().default("inactive"),
  startsAt: timestamp("starts_at", { withTimezone: true }),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
  renewalCount: integer("renewal_count").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
}, t => [uniqueIndex("tatwir_company_subscription_company").on(t.companyId)]);
export const subscriptionInvoices = pgTable("tatwir_subscription_invoices", {
  id: uuid("id").primaryKey().defaultRandom(),
  subscriptionId: uuid("subscription_id").notNull().references(() => companySubscriptions.id),
  companyId: uuid("company_id").notNull().references(() => companies.id),
  invoiceNumber: text("invoice_number").notNull().unique(),
  amountBaisa: integer("amount_baisa").notNull(),
  status: text("status").notNull().default("simulated_paid"),
  paymentMode: text("payment_mode").notNull().default("simulation"),
  periodStart: timestamp("period_start", { withTimezone: true }).notNull(),
  periodEnd: timestamp("period_end", { withTimezone: true }).notNull(),
  isRenewal: boolean("is_renewal").notNull().default(false),
  issuedAt: timestamp("issued_at", { withTimezone: true }).notNull().defaultNow(),
  paidAt: timestamp("paid_at", { withTimezone: true }).notNull().defaultNow(),
  idempotencyKey: uuid("idempotency_key").notNull(),
}, t => [uniqueIndex("tatwir_subscription_invoice_idempotency").on(t.companyId, t.idempotencyKey)]);
export const applications = pgTable("tatwir_applications", {
  id: uuid("id").primaryKey().defaultRandom(),
  reference: text("reference").notNull().unique(),
  companyId: uuid("company_id").notNull().references(() => companies.id),
  userId: text("user_id").notNull(),
  serviceId: text("service_id").notNull(),
  title: text("title").notNull(),
  project: text("project").notNull(),
  status: text("status").notNull().default("تم الاستلام داخل تطوير"),
  submittedAt: timestamp("submitted_at", { withTimezone: true }).notNull().defaultNow(),
  acceptedAt: timestamp("accepted_at", { withTimezone: true }).notNull().defaultNow(),
  termsVersion: text("terms_version").notNull(),
  termsSnapshot: text("terms_snapshot").notNull(),
  termsHash: text("terms_hash").notNull(),
  feeAmountBaisa: integer("fee_amount_baisa").notNull().default(0),
  paymentStatus: text("payment_status").notNull().default("unknown"),
  paymentMode: text("payment_mode").notNull().default("unknown"),
  paymentRecordedAt: timestamp("payment_recorded_at", { withTimezone: true }),
  idempotencyKey: uuid("idempotency_key").notNull(),
}, t => [uniqueIndex("tatwir_application_idempotency").on(t.companyId, t.idempotencyKey)]);
export const documents = pgTable("tatwir_documents", {
  id: uuid("id").primaryKey().defaultRandom(),
  companyId: uuid("company_id").notNull().references(() => companies.id),
  uploadedBy: text("uploaded_by").notNull(),
  serviceId: text("service_id").notNull(),
  requirement: text("requirement").notNull(),
  name: text("name").notNull(),
  size: integer("size").notNull(),
  contentType: text("content_type").notNull(),
  temporaryPath: text("temporary_path").notNull(),
  objectPath: text("object_path"),
  sha256: text("sha256"),
  applicationId: uuid("application_id").references(() => applications.id),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  validatedAt: timestamp("validated_at", { withTimezone: true }),
});
export const insertCompanySchema = createInsertSchema(companies);
export const insertCompanySubscriptionSchema = createInsertSchema(companySubscriptions);
export const insertSubscriptionInvoiceSchema = createInsertSchema(subscriptionInvoices);
export const insertApplicationSchema = createInsertSchema(applications);
export const insertDocumentSchema = createInsertSchema(documents);
export type CompanyRow = typeof companies.$inferSelect;
export type CompanySubscriptionRow = typeof companySubscriptions.$inferSelect;
export type SubscriptionInvoiceRow = typeof subscriptionInvoices.$inferSelect;
export type ApplicationRow = typeof applications.$inferSelect;
export type DocumentRow = typeof documents.$inferSelect;
