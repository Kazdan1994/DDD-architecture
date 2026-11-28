import { EventPublisher } from "../application/ports/EventPublisher";
import { DomainEvent } from "../domain/events/DomainEvent";

type EventClass<T extends DomainEvent> = abstract new (...args: never[]) => T;
type EventHandler<T extends DomainEvent> = (event: T) => void | Promise<void>;

interface Subscription {
  readonly type: EventClass<DomainEvent>;
  readonly handler: EventHandler<DomainEvent>;
}

export class InMemoryEventBus implements EventPublisher {
  private readonly subscriptions: Subscription[] = [];

  subscribe<T extends DomainEvent>(
    type: EventClass<T>,
    handler: EventHandler<T>,
  ): void {
    this.subscriptions.push({
      type,
      handler: handler as EventHandler<DomainEvent>,
    });
  }

  async publish(events: readonly DomainEvent[]): Promise<void> {
    for (const event of events) {
      for (const { type, handler } of this.subscriptions) {
        if (event instanceof type) {
          await handler(event);
        }
      }
    }
  }
}
