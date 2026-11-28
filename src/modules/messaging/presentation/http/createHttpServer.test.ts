import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { AddressInfo } from "node:net";
import { createHttpServer } from "./createHttpServer";
import { CloseConversation } from "../../application/use-cases/CloseConversation";
import { GetConversation } from "../../application/use-cases/GetConversation";
import { ListConversations } from "../../application/use-cases/ListConversations";
import { PostMessage } from "../../application/use-cases/PostMessage";
import { StartConversation } from "../../application/use-cases/StartConversation";
import { InMemoryConversationRepository } from "../../infrastructure/InMemoryConversationRepository";
import { InMemoryEventBus } from "../../infrastructure/InMemoryEventBus";

async function withServer(
  run: (
    call: (path: string, method?: string, body?: unknown) => Promise<Response>,
  ) => Promise<void>,
): Promise<void> {
  const repo = new InMemoryConversationRepository();
  const bus = new InMemoryEventBus();
  const server = createHttpServer({
    startConversation: new StartConversation(repo),
    postMessage: new PostMessage(repo, bus),
    closeConversation: new CloseConversation(repo, bus),
    getConversation: new GetConversation(repo),
    listConversations: new ListConversations(repo),
  });
  await new Promise<void>((resolve) => server.listen(0, resolve));
  const { port } = server.address() as AddressInfo;
  const call = (path: string, method = "GET", body?: unknown) =>
    fetch(`http://localhost:${port}${path}`, {
      method,
      ...(body === undefined
        ? {}
        : { body: typeof body === "string" ? body : JSON.stringify(body) }),
    });
  try {
    await run(call);
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
}

const twoMembers = {
  members: [
    { email: "a@email.com", phone: "+14155552671" },
    { email: "b@email.com", phone: "+442071234567" },
  ],
};

test("full flow: start, post, read, close, then reject a new message", async () => {
  await withServer(async (call) => {
    const started = await call("/conversations", "POST", twoMembers);
    assert.equal(started.status, 201);
    const conversation = (await started.json()) as {
      id: string;
      members: { id: string }[];
    };
    const senderId = conversation.members[0]?.id;

    const posted = await call(
      `/conversations/${conversation.id}/messages`,
      "POST",
      {
        senderId,
        content: "hello",
      },
    );
    assert.equal(posted.status, 201);

    const read = await call(`/conversations/${conversation.id}`);
    const view = (await read.json()) as { messages: { content: string }[] };
    assert.equal(view.messages[0]?.content, "hello");

    const list = await call("/conversations");
    assert.equal(((await list.json()) as unknown[]).length, 1);

    const closed = await call(
      `/conversations/${conversation.id}/close`,
      "POST",
    );
    assert.equal(closed.status, 204);

    const afterClose = await call(
      `/conversations/${conversation.id}/messages`,
      "POST",
      {
        senderId,
        content: "late",
      },
    );
    assert.equal(afterClose.status, 409);
  });
});

test("maps errors to status codes", async () => {
  await withServer(async (call) => {
    const unknown = await call("/conversations/does-not-exist");
    assert.equal(unknown.status, 404);

    const badJson = await call("/conversations", "POST", "{nope");
    assert.equal(badJson.status, 400);

    const badEmail = await call("/conversations", "POST", {
      members: [{ email: "x", phone: "+14155552671" }],
    });
    assert.equal(badEmail.status, 422);

    const oneMember = await call("/conversations", "POST", {
      members: [{ email: "a@email.com", phone: "+14155552671" }],
    });
    assert.equal(oneMember.status, 422);

    const started = await call("/conversations", "POST", twoMembers);
    const { id } = (await started.json()) as { id: string };
    const outsider = await call(`/conversations/${id}/messages`, "POST", {
      senderId: randomUUID(),
      content: "hi",
    });
    assert.equal(outsider.status, 403);

    const malformedSender = await call(
      `/conversations/${id}/messages`,
      "POST",
      {
        senderId: "nobody",
        content: "hi",
      },
    );
    assert.equal(malformedSender.status, 422);

    const route = await call("/nope");
    assert.equal(route.status, 404);
  });
});
