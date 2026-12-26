/**
 * Trusted operator CLI only. Never expose this as an HTTP endpoint.
 * Resolve a verified local identity in the CURRENT environment before granting access.
 */
import { db, pool, companies, memberships, authUsers } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import { logger } from "./lib/logger";

async function main() {
  const [email, mode, company] = process.argv.slice(2);
  if (!email || !["--company-id", "--new-company"].includes(mode) || !company
      || (mode === "--company-id" && !/^[0-9a-f-]{36}$/i.test(company))
      || (mode === "--new-company" && (company.length < 2 || company.length > 200))) {
    throw new Error("Usage: node dist/company-access.mjs <verified-email> --company-id <uuid> | --new-company <name>");
  }
  const [user] = await db.select().from(authUsers).where(eq(authUsers.email, email.trim().toLowerCase())).limit(2);
  if (!user || !user.emailVerifiedAt) throw new Error("Exactly one existing, email-verified account is required.");
  await db.transaction(async tx => {
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${user.id}))`);
    const [existing] = await tx.select().from(memberships).where(eq(memberships.userId, user.id));
    if (existing) {
      if (mode === "--company-id" && existing.companyId !== company) {
        throw new Error("Already assigned to another company. Reassignment requires separate authorization.");
      }
      logger.info("Account already assigned. No changes made.");
      return;
    }
    let companyId = company;
    if (mode === "--new-company") {
      const [row] = await tx.insert(companies).values({ name: company, verified: false }).returning();
      companyId = row.id;
    } else {
      const [row] = await tx.select().from(companies).where(eq(companies.id, companyId));
      if (!row) throw new Error("Company does not exist.");
    }
    await tx.insert(memberships).values({ userId: user.id, companyId });
    logger.info({ companyId }, "Company access granted; company verification unchanged.");
  });
}
main().catch(err => {
  logger.error({ message: err.message }, "Company access setup failed");
  process.exitCode = 1;
}).finally(() => pool.end());
