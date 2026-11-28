import { test } from "node:test";
import assert from "node:assert/strict";
import { Message } from "./Message";
import { MessageId } from "../value-objects/MessageId";
import { Email } from "../value-objects/Email";

test("Message exposes its id, sender and content", () => {
  const id = MessageId.generate();
  const from = new Email("a@email.com");

  const message = Message.create(id, from, "hello");

  assert.equal(message.id, id);
  assert.equal(message.from, from);
  assert.equal(message.content, "hello");
});
