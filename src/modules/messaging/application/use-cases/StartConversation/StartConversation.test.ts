import { test } from "node:test";
import assert from "node:assert/strict";
import { StartConversation } from "./StartConversation";
import { InMemoryConversationRepository } from "../../../infrastructure/InMemoryConversationRepository";
import { Member } from "../../../domain/entities/Member";
import { MemberId } from "../../../domain/value-objects/MemberId";
import { Email } from "../../../domain/value-objects/Email";
import { Phone } from "../../../domain/value-objects/Phone";
import { NotEnoughMembersError } from "../../../domain/errors/NotEnoughMembersError";

const makeMember = (email: string, phone: string) =>
  Member.create(MemberId.generate(), new Email(email), new Phone(phone));

test("StartConversation saves a conversation with its members", async () => {
  const repo = new InMemoryConversationRepository();
  const id = await new StartConversation(repo).execute([
    makeMember("a@email.com", "+14155552671"),
    makeMember("b@email.com", "+442071234567"),
  ]);

  const saved = await repo.findById(id);
  assert.equal(saved?.members.length, 2);
});

test("StartConversation rejects fewer than two members", async () => {
  const repo = new InMemoryConversationRepository();
  await assert.rejects(
    new StartConversation(repo).execute([
      makeMember("a@email.com", "+14155552671"),
    ]),
    NotEnoughMembersError,
  );
});
