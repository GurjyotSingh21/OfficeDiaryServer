// import pkg from 'pg';
import dns from 'dns';

// const { Pool } = pkg;

// const pool = new Pool({
//   user: 'postgres',
//   password: 'root',
//   host: 'db.bseizpoocwfhiburyozf.supabase.co',
//   port: 5432,
//   database: 'postgres',
//   ssl: { rejectUnauthorized: false },
//   lookup: (hostname, options, callback) => {
//     dns.lookup(hostname, { family: 4 }, callback); // 👈 Force IPv4
//   },
// });

// export default pool;
import pkg from 'pg';
const { Pool } = pkg;

const pool = new Pool({
  connectionString: process.env.SUPABASE_DB_URL,
  ssl: { rejectUnauthorized: false },
});

export default pool;
