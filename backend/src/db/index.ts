import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://tvrp_user:tvrp_password@localhost:5432/tvrp_db',
});

export default pool;

