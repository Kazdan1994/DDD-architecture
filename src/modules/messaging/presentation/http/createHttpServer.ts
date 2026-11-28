import {
  createServer,
  IncomingMessage,
  Server,
  ServerResponse,
} from "node:http";
import { Member } from "../../domain/entities/Member";
import { ConversationId } from "../../domain/value-objects/ConversationId";
import { MemberId } from "../../domain/value-objects/MemberId";
import { CloseConversation } from "../../application/use-cases/CloseConversation";
import { GetConversation } from "../../application/use-cases/GetConversation";
import { ListConversations } from "../../application/use-cases/ListConversations";
import { PostMessage } from "../../application/use-cases/PostMessage";
import { StartConversation } from "../../application/use-cases/StartConversation";
import {
  BadRequestError,
  RouteNotFoundError,
  toErrorResponse,
} from "./errorResponse";
import { postMessageSchema, startConversationSchema } from "./schemas";

const MAX_BODY_BYTES = 1_000_000;

export interface UseCases {
  readonly startConversation: StartConversation;
  readonly postMessage: PostMessage;
  readonly closeConversation: CloseConversation;
  readonly getConversation: GetConversation;
  readonly listConversations: ListConversations;
}

export function createHttpServer(useCases: UseCases): Server {
  return createServer((req, res) => {
    handle(req, res, useCases).catch((error: unknown) => {
      const { status, message } = toErrorResponse(error);
      if (status === 500) {
        console.error(error);
      }
      send(res, status, { error: message });
    });
  });
}

async function handle(
  req: IncomingMessage,
  res: ServerResponse,
  useCases: UseCases,
): Promise<void> {
  const { pathname } = new URL(req.url ?? "/", "http://localhost");
  const [root, id, action, ...rest] = pathname.split("/").filter(Boolean);
  if (root !== "conversations" || rest.length > 0) {
    throw new RouteNotFoundError();
  }

  if (!id && req.method === "GET") {
    return send(res, 200, await useCases.listConversations.execute());
  }
  if (!id && req.method === "POST") {
    const body = startConversationSchema.parse(await readJson(req));
    const members = body.members.map((member) =>
      Member.create(MemberId.generate(), member.email, member.phone),
    );
    const conversationId = await useCases.startConversation.execute(members);
    return send(
      res,
      201,
      await useCases.getConversation.execute(conversationId),
    );
  }
  if (id && !action && req.method === "GET") {
    return send(
      res,
      200,
      await useCases.getConversation.execute(new ConversationId(id)),
    );
  }
  if (id && action === "messages" && req.method === "POST") {
    const body = postMessageSchema.parse(await readJson(req));
    await useCases.postMessage.execute({
      conversationId: new ConversationId(id),
      senderId: new MemberId(body.senderId),
      content: body.content,
    });
    return send(res, 201, undefined);
  }
  if (id && action === "close" && req.method === "POST") {
    await useCases.closeConversation.execute(new ConversationId(id));
    return send(res, 204, undefined);
  }
  throw new RouteNotFoundError();
}

async function readJson(req: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req as AsyncIterable<Buffer>) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) {
      throw new BadRequestError("Request body too large");
    }
    chunks.push(chunk);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw new BadRequestError("Request body must be valid JSON");
  }
}

function send(res: ServerResponse, status: number, body: unknown): void {
  if (body === undefined) {
    res.writeHead(status).end();
    return;
  }
  res
    .writeHead(status, { "Content-Type": "application/json" })
    .end(JSON.stringify(body));
}
