import { z } from "zod";
import { ConversationNotFoundError } from "../../application/errors/ConversationNotFoundError";
import { ConversationId } from "../../domain/value-objects/ConversationId";
import { Email } from "../../domain/value-objects/Email";
import { Phone } from "../../domain/value-objects/Phone";

const MAX_CONTENT_LENGTH = 5000;

const emailSchema = z.string().transform((value, ctx) => {
  try {
    return new Email(value);
  } catch {
    ctx.addIssue({ code: "custom", message: "email must be valid" });
    return z.NEVER;
  }
});

const phoneSchema = z.string().transform((value, ctx) => {
  try {
    return new Phone(value);
  } catch {
    ctx.addIssue({ code: "custom", message: "phone must be valid" });
    return z.NEVER;
  }
});

export const startConversationSchema = z.object({
  members: z.array(z.object({ email: emailSchema, phone: phoneSchema })),
});

export const postMessageSchema = z.object({
  senderId: z.uuid(),
  content: z.string().min(1).max(MAX_CONTENT_LENGTH),
});

const uuidSchema = z.uuid();

export function parseConversationId(raw: string): ConversationId {
  if (!uuidSchema.safeParse(raw).success) {
    throw new ConversationNotFoundError(raw);
  }
  return new ConversationId(raw);
}
