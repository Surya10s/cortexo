import { test } from "node:test";
import assert from "node:assert/strict";
import { poolUrl } from "../lib/dbUrl";
import { AGE_GROUPS, ageGroupWhere, inAgeGroupSql } from "../lib/taxonomy";

const SUPA = "postgresql://u:p@aws-0-ap-northeast-1.pooler.supabase.com:6543/postgres";

test("connection_limit=1 is raised to the minimum", () => {
  const u = new URL(poolUrl(`${SUPA}?pgbouncer=true&connection_limit=1`)!);
  assert.equal(u.searchParams.get("connection_limit"), "5");
  assert.equal(u.searchParams.get("pgbouncer"), "true");
});

test("missing params get defaults; pgbouncer added on Supabase 6543", () => {
  const u = new URL(poolUrl(SUPA)!);
  assert.equal(u.searchParams.get("connection_limit"), "5");
  assert.equal(u.searchParams.get("pool_timeout"), "20");
  assert.equal(u.searchParams.get("connect_timeout"), "15");
  assert.equal(u.searchParams.get("pgbouncer"), "true");
});

test("explicit pool_timeout and higher limits are kept; DB_CONNECTION_LIMIT wins", () => {
  const u = new URL(poolUrl(`${SUPA}?connection_limit=12&pool_timeout=30`)!);
  assert.equal(u.searchParams.get("connection_limit"), "12");
  assert.equal(u.searchParams.get("pool_timeout"), "30");
  process.env.DB_CONNECTION_LIMIT = "3";
  try {
    assert.equal(new URL(poolUrl(SUPA)!).searchParams.get("connection_limit"), "3");
  } finally {
    delete process.env.DB_CONNECTION_LIMIT;
  }
});

test("password special characters survive", () => {
  const raw = "postgresql://postgres.ref:p%40ss%23w0rd@db.example.com:5432/postgres";
  const u = new URL(poolUrl(raw)!);
  assert.equal(u.password, "p%40ss%23w0rd");
  assert.equal(u.searchParams.get("pgbouncer"), null);
});

test("inAgeGroupSql matches ageGroupWhere semantics", () => {
  // Evaluate the Prisma where-fragment the way Postgres would (NULL comparisons are false).
  const evalWhere = (w: any, row: Record<string, number | null>): boolean => {
    if (w.AND) return w.AND.every((x: any) => evalWhere(x, row));
    if (w.OR) return w.OR.some((x: any) => evalWhere(x, row));
    const [field, cond] = Object.entries(w)[0] as [string, any];
    const v = row[field];
    if (cond === null) return v === null;
    if ("not" in cond) return v !== null;
    if (v === null) return false;
    if ("lt" in cond) return v < cond.lt;
    if ("gte" in cond) return v >= cond.gte;
    if ("gt" in cond) return v > cond.gt;
    throw new Error("unexpected " + JSON.stringify(cond));
  };
  const vals = [null, 0, 6, 12, 18, 24, 36, 48, 60, 72, 96, 120, 144, 200];
  for (const g of AGE_GROUPS) for (const min of vals) for (const max of vals) {
    const row = { ageMinMonths: min, ageMaxMonths: max };
    assert.equal(inAgeGroupSql(min, max, g), evalWhere(ageGroupWhere(g), row), `${g.slug} ${min}-${max}`);
  }
});
