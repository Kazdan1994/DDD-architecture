import { Pool } from "pg";

const SCHEMA = `
CREATE TABLE IF NOT EXISTS conversations (
  id UUID PRIMARY KEY,
  closed BOOLEAN NOT NULL DEFAULT FALSE
);
CREATE TABLE IF NOT EXISTS members (
  id UUID PRIMARY KEY,
  conversation_id UUID NOT NULL REFERENCES conversations (id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  position INT NOT NULL
);
CREATE TABLE IF NOT EXISTS messages (
  seq BIGSERIAL,
  id UUID PRIMARY KEY,
  conversation_id UUID NOT NULL REFERENCES conversations (id) ON DELETE CASCADE,
  sender_kind TEXT NOT NULL CHECK (sender_kind IN ('email', 'phone')),
  sender TEXT NOT NULL,
  content TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS messages_conversation_idx
  ON messages (conversation_id, seq);
`;

export async function migrate(pool: Pool): Promise<void> {
  await pool.query(SCHEMA);
}
