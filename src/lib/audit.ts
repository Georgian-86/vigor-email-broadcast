import { withService } from "@/lib/db/server";

/**
 * Appends an audit row to `events`. Runs as the service role so it works for any actor.
 * `payload` must never carry email addresses or other personal data: counts and ids only.
 */
export async function audit(
  type: string,
  entity: string,
  entityId: string,
  payload: object = {},
  actorId?: string,
): Promise<void> {
  await withService(async (c) => {
    await c.query(
      "insert into events (type, entity, entity_id, actor_id, payload) values ($1, $2, $3, $4, $5::jsonb)",
      [type, entity, entityId, actorId ?? null, JSON.stringify(payload)],
    );
  });
}
