import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
if (!uri) throw new Error("MONGODB_URI is missing. Add it to client/.env.local.");

const globalForMongo = globalThis as typeof globalThis & { wedPlanMongo?: MongoClient };
export const mongoClient = globalForMongo.wedPlanMongo ?? new MongoClient(uri);
if (process.env.NODE_ENV !== "production") globalForMongo.wedPlanMongo = mongoClient;

export const mongoDb = mongoClient.db(process.env.MONGODB_DB || "weddingplan");
