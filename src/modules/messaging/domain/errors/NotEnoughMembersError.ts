export class NotEnoughMembersError extends Error {
  constructor(minimum: number) {
    super(`A conversation needs at least ${minimum} members`);
    this.name = "NotEnoughMembersError";
  }
}
