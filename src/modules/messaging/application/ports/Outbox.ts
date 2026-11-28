import { DomainEvent } from "../../domain/events/DomainEvent";

export interface OutboxEntry {
  readonly id: string;
  readonly event: DomainEvent;
}

export interface Outbox {
  fetchPending(limit: number): Promise<readonly OutboxEntry[]>;
  markPublished(ids: readonly string[]): Promise<void>;
}
