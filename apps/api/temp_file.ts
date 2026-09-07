import "dotenv/config";
import pg from "pg";

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  connectionTimeoutMillis: 5000,
  idleTimeoutMillis: 300000,
  max: 10,
});

console.log("Pool created");

(async () => {
for (let i = 1; i <= 50; i++) {
  const start = Date.now();

  try {
    await pool.query("SELECT 1");

    console.log(
      `${i}: OK ${Date.now() - start}ms`
    );
  } catch (error) {
    console.error(`${i}: FAILED`, error);
  }

  await new Promise((resolve) => setTimeout(resolve, 1000));
}

await pool.end();})
