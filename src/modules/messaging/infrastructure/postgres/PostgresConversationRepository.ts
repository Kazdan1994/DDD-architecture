import { randomUUID } from "node:crypto";
import { Pool } from "pg";
import { serializeEvent } from "../outbox/eventSerializer";
import { Conversation } from "../../domain/aggregates/Conversation";
import { Member } from "../../domain/entities/Member";
import { Message } from "../../domain/entities/Message";
import { ConversationRepository } from "../../domain/repositories/ConversationRepository";
import { ConversationId } from "../../domain/value-objects/ConversationId";
import { Email } from "../../domain/value-objects/Email";
import { MemberId } from "../../domain/value-objects/MemberId";
import { MessageId } from "../../domain/value-objects/MessageId";
import { Phone } from "../../domain/value-objects/Phone";

interface ConversationRow {
  readonly id: string;
  readonly closed: boolean;
}

interface MemberRow {
  readonly id: string;
  readonly conversation_id: string;
  readonly email: string;
  readonly phone: string;
}

interface MessageRow {
  readonly id: string;
  readonly conversation_id: string;
  readonly sender_kind: "email" | "phone";
  readonly sender: string;
  readonly content: string;
}

export class PostgresConversationRepository implements ConversationRepository {
  constructor(private readonly pool: Pool) {}

  async save(conversation: Conversation): Promise<void> {
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");
      await client.query(
        `INSERT INTO conversations (id, closed) VALUES ($1, $2)
         ON CONFLICT (id) DO UPDATE SET closed = EXCLUDED.closed`,
        [conversation.id.toString(), conversation.isClosed],
      );
      for (const [position, member] of conversation.members.entries()) {
        await client.query(
          `INSERT INTO members (id, conversation_id, email, phone, position)
           VALUES ($1, $2, $3, $4, $5) ON CONFLICT (id) DO NOTHING`,
          [
            member.id.toString(),
            conversation.id.toString(),
            member.email.value,
            member.phone.value,
            position,
          ],
        );
      }
      for (const message of conversation.messages) {
        await client.query(
          `INSERT INTO messages (id, conversation_id, sender_kind, sender, content)
           VALUES ($1, $2, $3, $4, $5) ON CONFLICT (id) DO NOTHING`,
          [
            message.id.toString(),
            conversation.id.toString(),
            message.from instanceof Email ? "email" : "phone",
            message.from.value,
            message.content,
          ],
        );
      }
      for (const event of conversation.events) {
        const { type, payload } = serializeEvent(event);
        await client.query(
          "INSERT INTO outbox (id, type, payload) VALUES ($1, $2, $3)",
          [randomUUID(), type, JSON.stringify(payload)],
        );
      }
      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  async findById(id: ConversationId): Promise<Conversation | null> {
    const conversations = await this.pool.query<ConversationRow>(
      "SELECT id, closed FROM conversations WHERE id = $1",
      [id.toString()],
    );
    const row = conversations.rows[0];
    if (!row) {
      return null;
    }
    const [members, messages] = await Promise.all([
      this.pool.query<MemberRow>(
        "SELECT * FROM members WHERE conversation_id = $1 ORDER BY position",
        [row.id],
      ),
      this.pool.query<MessageRow>(
        "SELECT * FROM messages WHERE conversation_id = $1 ORDER BY seq",
        [row.id],
      ),
    ]);
    return toConversation(row, members.rows, messages.rows);
  }

  async findAll(): Promise<readonly Conversation[]> {
    const [conversations, members, messages] = await Promise.all([
      this.pool.query<ConversationRow>("SELECT id, closed FROM conversations"),
      this.pool.query<MemberRow>("SELECT * FROM members ORDER BY position"),
      this.pool.query<MessageRow>("SELECT * FROM messages ORDER BY seq"),
    ]);
    return conversations.rows.map((row) =>
      toConversation(
        row,
        members.rows.filter((member) => member.conversation_id === row.id),
        messages.rows.filter((message) => message.conversation_id === row.id),
      ),
    );
  }
}

function toConversation(
  row: ConversationRow,
  members: readonly MemberRow[],
  messages: readonly MessageRow[],
): Conversation {
  return Conversation.reconstitute(
    new ConversationId(row.id),
    members.map((member) =>
      Member.create(
        new MemberId(member.id),
        new Email(member.email),
        new Phone(member.phone),
      ),
    ),
    messages.map((message) =>
      Message.create(
        new MessageId(message.id),
        message.sender_kind === "email"
          ? new Email(message.sender)
          : new Phone(message.sender),
        message.content,
      ),
    ),
    row.closed,
  );
}
