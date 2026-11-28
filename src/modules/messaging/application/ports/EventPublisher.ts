import { DomainEvent } from "../../domain/events/DomainEvent";

export interface EventPublisher {
  publish(events: readonly DomainEvent[]): Promise<void>;
}
