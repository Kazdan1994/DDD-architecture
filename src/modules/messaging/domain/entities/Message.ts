import { Email } from "../value-objects/Email";
import { Phone } from "../value-objects/Phone";
import { MessageId } from "../value-objects/MessageId";

export class Message {
  constructor(
    private readonly _id: MessageId,
    private readonly _from: Email | Phone,
    private readonly _content: string,
  ) {}

  get id(): MessageId {
    return this._id;
  }

  get from(): Email | Phone {
    return this._from;
  }

  get content(): string {
    return this._content;
  }

  static create(id: MessageId, from: Email | Phone, content: string) {
    return new Message(id, from, content);
  }
}
