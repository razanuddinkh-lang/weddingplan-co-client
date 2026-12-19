import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";
import { mongoClient, mongoDb } from "@/lib/mongodb";

const googleEnabled = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

export const auth = betterAuth({
  appName: "WedPlan",
  baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",
  secret: process.env.BETTER_AUTH_SECRET,
  trustedOrigins: [process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"],
  database: mongodbAdapter(mongoDb, { client: mongoClient }),
  emailAndPassword: { enabled: true, minPasswordLength: 8 },
  ...(googleEnabled
    ? {
        socialProviders: {
          google: {
            clientId: process.env.GOOGLE_CLIENT_ID as string,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
          },
        },
      }
    : {}),
  user: {
    additionalFields: {
      // Server-owned authorization fields. Public clients cannot submit these.
      role: { type: ["customer", "vendor", "admin"], required: false, defaultValue: "customer", input: false },
      isBlocked: { type: "boolean", required: false, defaultValue: false, input: false },
      businessName: { type: "string", required: false, input: false },
      subscriptionPlan: { type: ["free", "premium"], required: false, defaultValue: "free", input: false },
      subscriptionExpiresAt: { type: "date", required: false, input: false },
      stripeCustomerId: { type: "string", required: false, input: false, returned: false },
      stripeSubscriptionId: { type: "string", required: false, input: false, returned: false },
      stripePriceId: { type: "string", required: false, input: false, returned: false },
      stripeSubscriptionStatus: { type: "string", required: false, input: false, returned: false },
      stripeLastEventCreated: { type: "number", required: false, input: false, returned: false },

      // Safe signup-only request fields. The create hook below maps these to
      // server-owned fields and removes them before the user is persisted.
      requestedRole: {
        type: ["customer", "vendor"],
        required: false,
        defaultValue: "customer",
        input: true,
        returned: false,
      },
      requestedBusinessName: {
        type: "string",
        required: false,
        input: true,
        returned: false,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const signup = user as typeof user & {
            requestedRole?: string;
            requestedBusinessName?: string;
          };
          const {
            requestedRole,
            requestedBusinessName,
            ...persistedUser
          } = signup;

          // Never accept "admin" from public signup, even if a request is forged.
          const role = requestedRole === "vendor" ? "vendor" : "customer";
          const businessName = requestedBusinessName?.trim().slice(0, 120);

          return {
            data: {
              ...persistedUser,
              role,
              ...(role === "vendor" && businessName
                ? { businessName }
                : {}),
            },
          };
        },
      },
    },
  },
  plugins: [
    jwt({
      jwt: {
        issuer: process.env.BETTER_AUTH_URL || "http://localhost:3000",
        audience: process.env.BETTER_AUTH_URL || "http://localhost:3000",
        expirationTime: "15m",
        definePayload: ({ user }) => ({
          id: user.id,
          role: (user as typeof user & { role?: string }).role || "customer",
          email: user.email,
        }),
      },
    }),
  ],
});
