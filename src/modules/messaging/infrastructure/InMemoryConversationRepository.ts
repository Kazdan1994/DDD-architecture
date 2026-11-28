import { randomUUID } from "node:crypto";
import { Outbox, OutboxEntry } from "../application/ports/Outbox";
import { Conversation } from "../domain/aggregates/Conversation";
import { DomainEvent } from "../domain/events/DomainEvent";
import { ConversationRepository } from "../domain/repositories/ConversationRepository";
import { ConversationId } from "../domain/value-objects/ConversationId";

interface StoredEvent {
  readonly event: DomainEvent;
  readonly published: boolean;
}

export class InMemoryConversationRepository
  implements ConversationRepository, Outbox
{
  private readonly store = new Map<string, Conversation>();
  private readonly outbox = new Map<string, StoredEvent>();

  async save(conversation: Conversation): Promise<void> {
    this.store.set(conversation.id.toString(), conversation.clearEvents());
    for (const event of conversation.events) {
      this.outbox.set(randomUUID(), { event, published: false });
    }
  }

  async findById(id: ConversationId): Promise<Conversation | null> {
    return this.store.get(id.toString()) ?? null;
  }

  async findAll(): Promise<readonly Conversation[]> {
    return [...this.store.values()];
  }

  async fetchPending(limit: number): Promise<readonly OutboxEntry[]> {
    return [...this.outbox.entries()]
      .filter(([, stored]) => !stored.published)
      .slice(0, limit)
      .map(([id, stored]) => ({ id, event: stored.event }));
  }

  async markPublished(ids: readonly string[]): Promise<void> {
    for (const id of ids) {
      const stored = this.outbox.get(id);
      if (stored) {
        this.outbox.set(id, { ...stored, published: true });
      }
    }
  }
}
