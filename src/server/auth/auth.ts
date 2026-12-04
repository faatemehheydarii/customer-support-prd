import "server-only";
import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { username } from "better-auth/plugins";
import { db } from "@/server/db/client";

// Staff sign-in (DEC-344). Accounts are created by `npm run account` or by the store manager,
// never by public sign-up. Session ends after 8 hours without activity (A-27).
export const auth = betterAuth({
  database: prismaAdapter(db, { provider: "postgresql" }),
  emailAndPassword: { enabled: true, disableSignUp: true, minPasswordLength: 8 },
  session: { expiresIn: 60 * 60 * 8, updateAge: 60 * 5 },
  user: {
    additionalFields: {
      firstName: { type: "string", required: false, defaultValue: "", input: false },
      lastName: { type: "string", required: false, defaultValue: "", input: false },
      isActive: { type: "boolean", required: false, defaultValue: true, input: false },
      isSupportAdmin: { type: "boolean", required: false, defaultValue: false, input: false },
      storeRole: { type: "string", required: false, input: false },
      mustChangePassword: { type: "boolean", required: false, defaultValue: false, input: false },
    },
  },
  // A deactivated account cannot sign in; the login page shows the same general message (ENV-39).
  databaseHooks: {
    session: {
      create: {
        before: async (session) => {
          const u = await db.user.findUnique({ where: { id: session.userId }, select: { isActive: true } });
          if (!u?.isActive) throw new APIError("UNAUTHORIZED", { message: "invalid credentials" });
        },
      },
    },
  },
  plugins: [username(), nextCookies()],
});
