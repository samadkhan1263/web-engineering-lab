import { client } from "../db/client";

const { rows } = await client.query<{ n: number }>("SELECT count(*)::int AS n FROM feedback");
if (rows[0].n === 0) {
  await client.exec(`
    INSERT INTO feedback (name, message)
    SELECT 'Student ' || i, 'Test message ' || i
    FROM generate_series(1, 20000) AS i;
    ANALYZE feedback;
  `);
  console.log("Added 20,000 test rows.");
}

const plan = await client.query<{ "QUERY PLAN": string }>(
  "EXPLAIN ANALYZE SELECT * FROM feedback WHERE name = 'Student 12345'",
);
for (const row of plan.rows) console.log(row["QUERY PLAN"]);

await client.close();
