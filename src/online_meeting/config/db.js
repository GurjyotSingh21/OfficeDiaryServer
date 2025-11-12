import dotenv from 'dotenv';
import pkg from 'pg';

const { Pool } = pkg;
dotenv.config();

// Log the connection string for debugging
console.log("🔌 Connecting to DB:", process.env.OMS_DB_URL);

const pool = new Pool({
  connectionString: process.env.OMS_DB_URL,
  ssl: {
    rejectUnauthorized: false, // Required for Supabase
  },
});

pool.connect()
  .then(() => {
    console.log("✅ DB connected successfully");
  })
  .catch((err) => {
    console.error("❌ DB connection error:", err.message);
    console.error("🔍 Full error:", err);
  });

export default pool;
