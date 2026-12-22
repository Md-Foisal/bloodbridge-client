import { MongoClient } from "mongodb";

// placeholder uri only so the build doesn't crash when env is missing,
// the driver doesn't connect until a real query runs
const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017";

// reuse the client in dev so hot reload doesn't open new connections
const globalForMongo = globalThis as unknown as { mongoClient?: MongoClient };

export const mongoClient = globalForMongo.mongoClient ?? new MongoClient(uri, { serverSelectionTimeoutMS: 10000 });
if (process.env.NODE_ENV !== "production") globalForMongo.mongoClient = mongoClient;

// a frozen serverless function can wake up with a closed connection, one retry opens a new one
export async function connectMongo() {
  try {
    await mongoClient.connect();
  } catch {
    await mongoClient.connect();
  }
}

export const db = mongoClient.db(process.env.DB_NAME || "blood_donation");
