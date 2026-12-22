
// import { betterAuth } from "better-auth";

// import { mongodbAdapter } from "better-auth/adapters/mongodb";
// import { MongoClient } from "mongodb";

// const uri = process.env.MONGODB_URL;
// if (!uri) {
//   throw new Error("Missing MONGODB_DB_URL environment variable");
// }

// const globalForMongo = globalThis as typeof globalThis & {
//   _mongoClientPromise?: Promise<MongoClient>;
// };

// const clientPromise =
//   globalForMongo._mongoClientPromise ?? new MongoClient(uri).connect();

// if (process.env.NODE_ENV !== "production") {
//   globalForMongo._mongoClientPromise = clientPromise;
// }

// const client = await clientPromise;
// const db = client.db("caresync");

// const ALLOWED_SIGNUP_ROLES = new Set(["Doctor", "Patient"]);

// export const auth = betterAuth({
//   baseURL: process.env.BETTER_AUTH_URL,
//   secret: process.env.BETTER_AUTH_SECRET,
//   database: mongodbAdapter(db, {
//     client,
//   }),
//   user: {
//     additionalFields: {
//       role: {
//         type: "string",
//         required: false,
//         defaultValue: "Patient",
//         input: true,
//       },
//       phone: {
//         type: "string",
//         required: false,
//         input: true,
//       },

//       image: {
//         type: "string",
//         required: false,
//         input: true,
//       },
//     },
//   },
//   databaseHooks: {
//     user: {
//       create: {
//         before: async (user) => {
//           const requestedRole =
//             typeof user.role === "string" ? user.role : "Patient";
//           const safeRole = ALLOWED_SIGNUP_ROLES.has(requestedRole)
//             ? requestedRole
//             : "Patient";

//           return {
//             data: {
//               ...user,
//               role: safeRole,
//             },
//           };
//         },
//       },
//     },
//   },
//   emailAndPassword: {
//     enabled: true,
//     minPasswordLength: 6,
//   },
//   socialProviders: {
//     google: {
//       clientId: process.env.GOOGLE_CLIENT_ID as string,
//       clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
//     },
//   },
// });

import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URL;
if (!uri) {
  throw new Error("Missing MONGODB_URL environment variable");
}

const globalForMongo = globalThis as typeof globalThis & {
  _mongoClientPromise?: Promise<MongoClient>;
};

const clientPromise =
  globalForMongo._mongoClientPromise ?? new MongoClient(uri).connect();

if (process.env.NODE_ENV !== "production") {
  globalForMongo._mongoClientPromise = clientPromise;
}

const client = await clientPromise;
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
});