
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { MongoClient } from "mongodb"; 




const client = new MongoClient("");
const db = client.db();


export const auth = betterAuth({

  database: mongodbAdapter(db, {
    client,
  }),




  //...other options
  emailAndPassword: { 
    enabled: true, 
  }, 
  socialProviders: { 
    // Google: { 
    //   clientId: process.env.GOOGLE_CLIENT_ID as string, 
    //   clientSecret: process.env.GOOGLE_CLIENT_SECRET as string, 
    // }, 
  }, 
});
