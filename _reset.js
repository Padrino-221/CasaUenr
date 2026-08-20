require("dotenv").config();
const { Pool } = require("pg");

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL.includes("localhost") ? false : { rejectUnauthorized: false },
});

(async () => {
  const { rows } = await pool.query("SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND tablename NOT LIKE '_prisma%'");
  const tables = rows.map((r) => `"${r.tablename}"`).join(", ");
  if (tables) {
    await pool.query(`TRUNCATE TABLE ${tables} RESTART IDENTITY CASCADE`);
    console.log(`Truncated ${rows.length} tables: ${tables}`);
  } else {
    console.log("No public tables to truncate.");
  }
  await pool.end();
})().catch((e) => { console.error(e); process.exit(1); });
