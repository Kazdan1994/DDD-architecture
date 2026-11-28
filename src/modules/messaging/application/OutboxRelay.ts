import { EventPublisher } from "./ports/EventPublisher";
import { Outbox } from "./ports/Outbox";

const DEFAULT_BATCH_SIZE = 100;
const DEFAULT_INTERVAL_MS = 500;

export interface OutboxRelayOptions {
  readonly batchSize?: number;
  readonly intervalMs?: number;
  readonly onError?: (error: unknown) => void;
}

/**
 * Publishes pending outbox entries one by one, then marks each as published.
 * Delivery is at-least-once: a crash between publish and mark re-sends the
 * event, so consumers must be idempotent. Run a single relay per outbox.
 */
export class OutboxRelay {
  private timer: NodeJS.Timeout | undefined;
  private inFlight: Promise<number> | undefined;

  constructor(
    private readonly outbox: Outbox,
    private readonly publisher: EventPublisher,
    private readonly options: OutboxRelayOptions = {},
  ) {}

  async flush(): Promise<number> {
    const entries = await this.outbox.fetchPending(
      this.options.batchSize ?? DEFAULT_BATCH_SIZE,
    );
    for (const entry of entries) {
      await this.publisher.publish([entry.event]);
      await this.outbox.markPublished([entry.id]);
    }
    return entries.length;
  }

  start(): void {
    if (this.timer) {
      return;
    }
    this.timer = setInterval(() => {
      if (this.inFlight) {
        return;
      }
      this.inFlight = this.flush()
        .catch((error: unknown) => {
          this.options.onError?.(error);
          return 0;
        })
        .finally(() => {
          this.inFlight = undefined;
        });
    }, this.options.intervalMs ?? DEFAULT_INTERVAL_MS);
  }

  async stop(): Promise<void> {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = undefined;
    }
    await this.inFlight;
  }
}
