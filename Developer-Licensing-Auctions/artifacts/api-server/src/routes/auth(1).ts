import { Router, type NextFunction, type Request, type Response } from "express";
import { createClerkClient, getAuth } from "@clerk/express";
import { rateLimit } from "express-rate-limit";
import { and, eq, gt, lt, sql } from "drizzle-orm";
import { z } from "zod";
import { db, authSessions, authUsers } from "@workspace/db";
import {
  createSessionToken,
  hashPassword,
  hashSessionToken,
  normalizeCommercialRegister,
  normalizeEmail,
  verifyPasswordOrDummy,
} from "../lib/auth-security";

const router: Router = Router();
const sessionCookieName = "tatwir_session";
const sessionDurationMs = 30 * 24 * 60 * 60 * 1000;
class AuthConflict extends Error {}
class PasswordChangeConflict extends Error {}
const signInLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 8,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "تعذر تسجيل الدخول. تحقق من البيانات وحاول لاحقًا." },
});
const registrationLimit = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "تعذر إنشاء الحساب الآن. حاول لاحقًا." },
});
const passwordChangeLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  keyGenerator: (_req, res) => res.locals.userId as string,
  message: { error: "محاولات كثيرة لتغيير كلمة المرور. حاول لاحقًا." },
});

const credentialSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(8).max(128),
});
const registerSchema = credentialSchema.extend({
  commercialRegister: z.string().trim().max(32).optional(),
  phone: z.string().trim().max(40).optional(),
  accountType: z.enum(["organization", "individual"]),
  registrationScope: z.enum(["oman", "outside"]).nullable().optional(),
});
const signInSchema = z.object({
  identifier: z.string().trim().min(1).max(254),
  password: z.string().min(1).max(128),
});
const changePasswordSchema = z.object({
  currentPassword: z.string().min(1).max(128),
  newPassword: z.string().min(8).max(128),
});

function setSessionCookie(res: Response, token: string, maxAge = sessionDurationMs) {
  res.cookie(sessionCookieName, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge,
  });
}

function clearSessionCookie(res: Response) {
  res.clearCookie(sessionCookieName, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });
}

function rejectCrossSiteMutation(req: Request, res: Response) {
  if (req.get("sec-fetch-site") === "cross-site" || !req.is("application/json")) {
    res.status(403).json({ error: "الطلب غير مسموح." });
    return true;
  }
  return false;
}

function publicUser(user: Pick<typeof authUsers.$inferSelect, "id" | "email" | "commercialRegister" | "phone">) {
  return {
    id: user.id,
    email: user.email,
    commercialRegister: user.commercialRegister,
    phone: user.phone,
  };
}

async function issueSession(userId: string) {
  const token = createSessionToken();
  const now = new Date();
  await db.transaction(async tx => {
    await tx.delete(authSessions).where(and(eq(authSessions.userId, userId), lt(authSessions.expiresAt, now)));
    await tx.insert(authSessions).values({
      userId,
      tokenHash: hashSessionToken(token),
      expiresAt: new Date(now.getTime() + sessionDurationMs),
    });
  });
  return token;
}

export async function requireAuthSession(req: Request, res: Response, next: NextFunction) {
  try {
    const token = req.cookies?.[sessionCookieName];
    if (typeof token !== "string" || token.length < 32 || token.length > 128) {
      res.status(401).json({ error: "يرجى تسجيل الدخول." });
      return;
    }
    const [row] = await db.select({ session: authSessions, user: authUsers })
      .from(authSessions)
      .innerJoin(authUsers, eq(authUsers.id, authSessions.userId))
      .where(and(
        eq(authSessions.tokenHash, hashSessionToken(token)),
        gt(authSessions.expiresAt, new Date()),
      ))
      .limit(1);
    if (!row) {
      clearSessionCookie(res);
      res.status(401).json({ error: "يرجى تسجيل الدخول." });
      return;
    }
    res.locals.userId = row.user.id;
    res.locals.authUser = row.user;
    next();
  } catch (error) {
    next(error);
  }
}

router.post("/auth/register", registrationLimit, async (req, res, next) => {
  try {
    if (rejectCrossSiteMutation(req, res)) return;
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "تحقق من البريد وكلمة المرور ورقم السجل التجاري." });
      return;
    }
    const clerkUserId = getAuth(req).userId;
    if (!clerkUserId) {
      res.status(401).json({ error: "تحقق من البريد الإلكتروني أولًا." });
      return;
    }

    const email = normalizeEmail(parsed.data.email);
    const commercialRegister = parsed.data.commercialRegister
      ? normalizeCommercialRegister(parsed.data.commercialRegister)
      : null;
    const requiresCommercialRegister =
      parsed.data.accountType === "organization" && parsed.data.registrationScope !== "outside";
    if (
      (requiresCommercialRegister && !commercialRegister) ||
      (commercialRegister !== null && !/^\d{1,32}$/.test(commercialRegister))
    ) {
      res.status(400).json({ error: "أدخل رقم السجل التجاري الصحيح." });
      return;
    }

    const secretKey = process.env.CLERK_SECRET_KEY;
    if (!secretKey) {
      res.status(503).json({ error: "تعذر التحقق من البريد الإلكتروني الآن." });
      return;
    }
    const clerkUser = await createClerkClient({ secretKey }).users.getUser(clerkUserId);
    const verifiedEmail = clerkUser.emailAddresses.some(address =>
      normalizeEmail(address.emailAddress) === email && address.verification?.status === "verified",
    );
    if (!verifiedEmail) {
      res.status(403).json({ error: "تحقق من البريد الإلكتروني قبل إنشاء الحساب." });
      return;
    }

    const passwordHash = await hashPassword(parsed.data.password);
    const created = await db.transaction(async tx => {
      if (commercialRegister) {
        await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${commercialRegister}))`);
        const existingUsers = await tx.select({ passwordHash: authUsers.passwordHash })
          .from(authUsers)
          .where(eq(authUsers.commercialRegister, commercialRegister))
          .limit(20);
        if (existingUsers.length >= 20) throw new AuthConflict();
        for (const existingUser of existingUsers) {
          if (await verifyPasswordOrDummy(parsed.data.password, existingUser.passwordHash)) {
            throw new AuthConflict();
          }
        }
      }
      const [user] = await tx.insert(authUsers).values({
        email,
        commercialRegister,
        phone: parsed.data.phone || null,
        passwordHash,
        emailVerifiedAt: new Date(),
      }).returning();
      const token = createSessionToken();
      await tx.insert(authSessions).values({
        userId: user.id,
        tokenHash: hashSessionToken(token),
        expiresAt: new Date(Date.now() + sessionDurationMs),
      });
      return { user, token };
    });
    res.set("Cache-Control", "private, no-store");
    setSessionCookie(res, created.token);
    res.status(201).json({ user: publicUser(created.user) });
  } catch (error) {
    if (error instanceof AuthConflict) {
      res.status(409).json({ error: "تعذر إنشاء الحساب بهذه البيانات. استخدم كلمة مرور مختلفة أو تواصل مع الدعم." });
      return;
    }
    if (error && typeof error === "object" && "code" in error && error.code === "23505") {
      res.status(409).json({ error: "تعذر إنشاء الحساب بهذه البيانات. سجّل الدخول أو تواصل مع الدعم." });
      return;
    }
    next(error);
  }
});

router.post("/auth/sign-in", signInLimit, async (req, res, next) => {
  try {
    if (rejectCrossSiteMutation(req, res)) return;
    const parsed = signInSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "أدخل رقم السجل التجاري أو البريد وكلمة المرور." });
      return;
    }
    const rawIdentifier = parsed.data.identifier.trim();
    const isEmail = rawIdentifier.includes("@");
    const identifier = isEmail ? normalizeEmail(rawIdentifier) : normalizeCommercialRegister(rawIdentifier);
    const candidates = await db.select().from(authUsers).where(
      isEmail ? eq(authUsers.email, identifier) : eq(authUsers.commercialRegister, identifier),
    ).limit(isEmail ? 1 : 21);
    let matchedUser: typeof authUsers.$inferSelect | null = null;
    let matchCount = 0;
    if (candidates.length > 0 && candidates.length <= 20) {
      for (const candidate of candidates) {
        if (await verifyPasswordOrDummy(parsed.data.password, candidate.passwordHash)) {
          matchedUser = candidate;
          matchCount += 1;
        }
      }
    } else {
      await verifyPasswordOrDummy(parsed.data.password);
    }
    if (matchCount !== 1 || !matchedUser) {
      res.status(401).json({ error: "رقم السجل التجاري أو كلمة المرور غير صحيحة." });
      return;
    }
    const user = matchedUser;
    const token = await issueSession(user.id);
    res.set("Cache-Control", "private, no-store");
    setSessionCookie(res, token);
    res.json({ user: publicUser(user) });
  } catch (error) {
    next(error);
  }
});

router.get("/auth/session", async (req, res, next): Promise<void> => {
  res.set("Cache-Control", "private, no-store");
  try {
    const token = req.cookies?.[sessionCookieName];
    if (typeof token !== "string" || token.length < 32 || token.length > 128) {
      res.json({ user: null });
      return;
    }
    const [row] = await db.select({ session: authSessions, user: authUsers })
      .from(authSessions)
      .innerJoin(authUsers, eq(authUsers.id, authSessions.userId))
      .where(and(
        eq(authSessions.tokenHash, hashSessionToken(token)),
        gt(authSessions.expiresAt, new Date()),
      ))
      .limit(1);
    if (!row) {
      clearSessionCookie(res);
      res.json({ user: null });
      return;
    }
    res.json({ user: publicUser(row.user) });
  } catch (error) {
    next(error);
  }
});

router.post("/auth/change-password", requireAuthSession, passwordChangeLimit, async (req, res, next) => {
  try {
    if (rejectCrossSiteMutation(req, res)) return;
    const parsed = changePasswordSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "تأكد من إدخال كلمة المرور الحالية والجديدة بشكل صحيح." });
      return;
    }
    if (parsed.data.currentPassword === parsed.data.newPassword) {
      res.status(400).json({ error: "اختر كلمة مرور جديدة مختلفة عن الحالية." });
      return;
    }

    const user = res.locals.authUser as typeof authUsers.$inferSelect;
    if (!(await verifyPasswordOrDummy(parsed.data.currentPassword, user.passwordHash))) {
      res.status(400).json({ error: "كلمة المرور الحالية غير صحيحة." });
      return;
    }

    const passwordHash = await hashPassword(parsed.data.newPassword);
    const token = createSessionToken();
    await db.transaction(async tx => {
      const [updated] = await tx.update(authUsers)
        .set({ passwordHash })
        .where(and(eq(authUsers.id, user.id), eq(authUsers.passwordHash, user.passwordHash)))
        .returning({ id: authUsers.id });
      if (!updated) throw new PasswordChangeConflict();

      await tx.delete(authSessions).where(eq(authSessions.userId, user.id));
      await tx.insert(authSessions).values({
        userId: user.id,
        tokenHash: hashSessionToken(token),
        expiresAt: new Date(Date.now() + sessionDurationMs),
      });
    });

    res.set("Cache-Control", "private, no-store");
    setSessionCookie(res, token);
    res.status(204).end();
  } catch (error) {
    if (error instanceof PasswordChangeConflict) {
      res.status(409).json({ error: "تغيّرت كلمة المرور في جلسة أخرى. سجّل الدخول مجددًا." });
      return;
    }
    next(error);
  }
});

router.post("/auth/sign-out", async (req, res, next) => {
  try {
    if (rejectCrossSiteMutation(req, res)) return;
    const token = req.cookies?.[sessionCookieName];
    if (typeof token === "string" && token.length <= 128) {
      await db.delete(authSessions).where(eq(authSessions.tokenHash, hashSessionToken(token)));
    }
    res.set("Cache-Control", "private, no-store");
    clearSessionCookie(res);
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

export default router;
