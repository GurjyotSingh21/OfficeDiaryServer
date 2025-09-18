import pkg from 'pg'; 
import dns from 'dns';

const { Pool } = pkg;

const pool = new Pool({
  user: 'postgres.bseizpoocwfhiburyozf',
  password: 'root',
  host: 'aws-1-ap-south-1.pooler.supabase.com',
  port: 5432,
  database: 'postgres',
  pool_mode: 'session',   
  ssl: { rejectUnauthorized: false },
  lookup: (hostname, options, callback) => {
    dns.lookup(hostname, { family: 4 }, callback); // 👈 Force IPv4
  },
});

export default pool;
// import pkg from 'pg';
// const { Pool } = pkg;

// const pool = new Pool({
//   connectionString: process.env.SUPABASE_DB_URL,
//   ssl: { rejectUnauthorized: false },
// });

// export default pool;
