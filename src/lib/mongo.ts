import dns from 'dns';
import { MongoClient, Db } from 'mongodb';

try {
  dns.setDefaultResultOrder('ipv4first');
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch {
  // Ignore in browser or non-node contexts
}

const MONGO_DIRECT_URI =
  'mongodb://rinkuyadav9460_db_user:PJrNGHmujot6YovI@ac-b6gsuhg-shard-00-00.wrmtwnk.mongodb.net:27017,ac-b6gsuhg-shard-00-01.wrmtwnk.mongodb.net:27017,ac-b6gsuhg-shard-00-02.wrmtwnk.mongodb.net:27017/sevenunique_ai_db?ssl=true&authSource=admin&retryWrites=true&w=majority';

const MONGO_URI =
  process.env.MONGODB_URI ||
  MONGO_DIRECT_URI;
const DB_NAME = process.env.DATABASE_NAME || 'sevenunique_ai_db';

let cachedClient: MongoClient | null = null;
let cachedDb: Db | null = null;

export async function getMongoDb(): Promise<Db | null> {
  if (cachedDb) return cachedDb;
  
  // Try direct shard connection first (avoids SRV lookup failure on Windows)
  try {
    const client = new MongoClient(MONGO_DIRECT_URI, {
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 5000,
    });
    await client.connect();
    cachedClient = client;
    cachedDb = client.db(DB_NAME);
    return cachedDb;
  } catch (directErr) {
    console.warn('[MongoDB Atlas] Direct shard connection warning, trying SRV URI:', directErr);
  }

  // Fallback to configured SRV URI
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
    console.error('[MongoDB Atlas] All direct connections failed:', err);
    return null;
  }
}

