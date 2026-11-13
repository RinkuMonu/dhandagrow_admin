import dns from 'dns';
import { MongoClient, Db } from 'mongodb';

try {
  dns.setDefaultResultOrder('ipv4first');
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch {
  // Ignore in browser or non-node contexts
}

const MONGO_URI =
  process.env.MONGODB_URI ||
  'mongodb+srv://rinkuyadav9460_db_user:PJrNGHmujot6YovI@cluster0.wrmtwnk.mongodb.net/?readPreference=secondaryPreferred';
const DB_NAME = process.env.DATABASE_NAME || 'sevenunique_ai_db';

let cachedClient: MongoClient | null = null;
let cachedDb: Db | null = null;

export async function getMongoDb(): Promise<Db | null> {
  if (cachedDb) return cachedDb;
  try {
    try {
      dns.setServers(['8.8.8.8', '1.1.1.1']);
    } catch {}
    const client = new MongoClient(MONGO_URI, {
      serverSelectionTimeoutMS: 6000,
      connectTimeoutMS: 6000,
    });
    await client.connect();
    cachedClient = client;
    cachedDb = client.db(DB_NAME);
    return cachedDb;
  } catch (err) {
    console.error('[MongoDB Atlas] Direct connection failed:', err);
    return null;
  }
}

