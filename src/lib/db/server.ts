import { Pool, type PoolClient } from "pg";

let pool: Pool | undefined;

/** Lazy singleton pool built from DATABASE_URL. Server-side only. */
export function getPool(): Pool {
  if (!pool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) throw new Error("DATABASE_URL is not set");
    pool = new Pool({ connectionString });
  }
  return pool;
}

async function inTransaction<T>(
  fn: (c: PoolClient) => Promise<T>,
  setup?: (c: PoolClient) => Promise<void>,
): Promise<T> {
  const client = await getPool().connect();
  try {
    await client.query("begin");
    if (setup) await setup(client);
    const result = await fn(client);
    await client.query("commit");
    return result;
  } catch (err) {
    await client.query("rollback").catch(() => undefined);
    throw err;
  } finally {
    client.release();
  }
}

/** Runs fn in a transaction with the connection's own (service-level) privileges. */
export function withService<T>(fn: (c: PoolClient) => Promise<T>): Promise<T> {
  return inTransaction(fn);
}

/**
 * Runs fn in a transaction as the `authenticated` role with the given user's JWT
 * subject, so RLS applies exactly as it does through PostgREST.
 */
export function withUser<T>(userId: string, fn: (c: PoolClient) => Promise<T>): Promise<T> {
  return inTransaction(fn, async (c) => {
    await c.query("set local role authenticated");
    await c.query(
      "select set_config('request.jwt.claims', json_build_object('sub', $1::text, 'role', 'authenticated')::text, true)",
      [userId],
    );
  });
}

/**
 * Inside withUser: drops back to the connection's own privileges for the rest of the
 * transaction. Only after the caller has proved access under RLS, e.g. to write the `messages`
 * of a campaign the rep owns (messages are service-written, Task 2 ruling).
 */
export async function leaveUserRole(c: PoolClient): Promise<void> {
  await c.query("reset role");
}
