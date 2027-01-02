

import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URL;
if (!uri) {
  throw new Error("Missing MONGODB_URL environment variable");
}

const globalForMongo = globalThis as typeof globalThis & {
  _mongoClient?: MongoClient;
};

function getClient(): MongoClient {
  const existing = globalForMongo._mongoClient;

  const isClosed =
    !existing ||
    (existing as unknown as { topology?: { isDestroyed?: () => boolean } })
      .topology?.isDestroyed?.() === true;

  if (isClosed) {
    globalForMongo._mongoClient = new MongoClient(uri!);
  }

  return globalForMongo._mongoClient!;
}

const client = getClient();
const db = client.db("caresync");

const ALLOWED_SIGNUP_ROLES = new Set(["Doctor", "Patient"]);

function sanitizeImage(image: unknown): string | undefined {
  if (typeof image !== "string") return undefined;
  const trimmed = image.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith("/") || /^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  return undefined;
}

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  database: mongodbAdapter(db, {
    client,
  }),
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "Patient",
        input: true,
      },
      phone: {
        type: "string",
        required: false,
        input: true,
      },
      image: {
        type: "string",
        required: false,
        input: true,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const requestedRole =
            typeof user.role === "string" ? user.role : "Patient";
          const safeRole = ALLOWED_SIGNUP_ROLES.has(requestedRole)
            ? requestedRole
            : "Patient";

          const safeImage = sanitizeImage(user.image);

          return {
            data: {
              ...user,
              role: safeRole,
              ...(safeImage ? { image: safeImage } : {}),
            },
          };
        },
      },
    },
  },
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },
  plugins: [jwt()],
  session: {
    cookieCache: {
      enabled: true,
      strategy: "jwt",
      maxAge: 60 * 60 * 24 * 7
    },
  },
});