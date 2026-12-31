
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins";
import { MongoClient, type Db } from "mongodb";

const uri = process.env.MONGODB_URL;
if (!uri) {
  throw new Error("Missing MONGODB_URL environment variable");
}

const globalForMongo = globalThis as typeof globalThis & {
  _mongoClient?: MongoClient;
  _mongoClientPromise?: Promise<MongoClient>;
};

function getClientPromise(): Promise<MongoClient> {
  if (!globalForMongo._mongoClientPromise) {
    const client = new MongoClient(uri!, {
      serverSelectionTimeoutMS: 10000,
      connectTimeoutMS: 10000,
      maxPoolSize: 10,
      minPoolSize: 0,
      maxIdleTimeMS: 10000,
    });

    globalForMongo._mongoClient = client;
    globalForMongo._mongoClientPromise = client.connect().catch((err) => {
      globalForMongo._mongoClientPromise = undefined;
      globalForMongo._mongoClient = undefined;
      throw err;
    });
  }

  return globalForMongo._mongoClientPromise;
}

async function getDb(): Promise<Db> {
  const client = await getClientPromise();
  return client.db("caresync");
}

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

const dbPromise = getDb();
const db = await dbPromise;

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  database: mongodbAdapter(db, {
    client: globalForMongo._mongoClient,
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
      maxAge: 60 * 60 * 24 * 7,
    },
  },
});