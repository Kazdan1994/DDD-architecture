export class NotAMemberError extends Error {
  constructor() {
    super("Sender is not a member of this conversation");
    this.name = "NotAMemberError";
  }
}
