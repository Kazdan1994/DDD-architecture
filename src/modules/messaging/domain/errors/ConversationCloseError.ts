export class ConversationCloseError extends Error {
  constructor() {
    super("Conversation is closed");
    this.name = "ConversationCloseError";
  }
}
