import { Pool } from "pg";
import { Outbox, OutboxEntry } from "../../application/ports/Outbox";
import { deserializeEvent } from "../outbox/eventSerializer";

interface OutboxRow {
  readonly id: string;
  readonly type: string;
  readonly payload: unknown;
}

export class PostgresOutbox implements Outbox {
  constructor(private readonly pool: Pool) {}

  async fetchPending(limit: number): Promise<readonly OutboxEntry[]> {
    const result = await this.pool.query<OutboxRow>(
      `SELECT id, type, payload FROM outbox
       WHERE published_at IS NULL ORDER BY seq LIMIT $1`,
      [limit],
    );
    return result.rows.map((row) => ({
      id: row.id,
      event: deserializeEvent(row.type, row.payload),
    }));
  }

  async markPublished(ids: readonly string[]): Promise<void> {
    await this.pool.query(
      "UPDATE outbox SET published_at = now() WHERE id = ANY($1::uuid[])",
      [ids],
    );
  }
}
