import { after } from "node:test";
import { Pool } from "pg";
import { runRepositoryContract } from "../conversationRepositoryContract";
import { migrate } from "./migrate";
import { PostgresConversationRepository } from "./PostgresConversationRepository";

const databaseUrl = process.env["DATABASE_URL"];
const pool = databaseUrl ? new Pool({ connectionString: databaseUrl }) : null;

after(async () => {
  await pool?.end();
});

runRepositoryContract(
  "PostgresConversationRepository",
  async () => {
    if (!pool) {
      throw new Error("DATABASE_URL is required");
    }
    await migrate(pool);
    return new PostgresConversationRepository(pool);
  },
  pool ? {} : { skip: "DATABASE_URL not set" },
);
