import type { PoolClient } from "pg";
import { withService } from "@/lib/db/server";

/**
 * Appends an audit row to `events` on the given connection, so it commits or rolls back with
 * the caller's transaction. `payload` must never carry email addresses or other personal data.
 */
export async function auditWith(
  c: PoolClient,
  type: string,
  entity: string,
  entityId: string | null,
  payload: object = {},
  actorId?: string,
): Promise<void> {
  await c.query(
    "insert into events (type, entity, entity_id, actor_id, payload) values ($1, $2, $3, $4, $5::jsonb)",
    [type, entity, entityId, actorId ?? null, JSON.stringify(payload)],
  );
}

/** Standalone audit insert as the service role. */
export async function audit(
  type: string,
  entity: string,
  entityId: string | null,
  payload: object = {},
  actorId?: string,
): Promise<void> {
  await withService((c) =>
    auditWith(c, type, entity, entityId, payload, actorId),
  );
}
