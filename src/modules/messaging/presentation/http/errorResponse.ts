import { ZodError } from "zod";
import { ConversationCloseError } from "../../domain/errors/ConversationCloseError";
import { NotAMemberError } from "../../domain/errors/NotAMemberError";
import { NotEnoughMembersError } from "../../domain/errors/NotEnoughMembersError";
import { ConversationNotFoundError } from "../../application/errors/ConversationNotFoundError";

export class BadRequestError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "BadRequestError";
  }
}

export class RouteNotFoundError extends Error {
  constructor() {
    super("Route not found");
    this.name = "RouteNotFoundError";
  }
}

export interface ErrorResponse {
  readonly status: number;
  readonly message: string;
}

export function toErrorResponse(error: unknown): ErrorResponse {
  if (error instanceof BadRequestError) {
    return { status: 400, message: error.message };
  }
  if (error instanceof ZodError) {
    const message = error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ");
    return { status: 422, message };
  }
  if (error instanceof NotEnoughMembersError) {
    return { status: 422, message: error.message };
  }
  if (error instanceof NotAMemberError) {
    return { status: 403, message: error.message };
  }
  if (
    error instanceof ConversationNotFoundError ||
    error instanceof RouteNotFoundError
  ) {
    return { status: 404, message: error.message };
  }
  if (error instanceof ConversationCloseError) {
    return { status: 409, message: error.message };
  }
  return { status: 500, message: "Internal server error" };
}
