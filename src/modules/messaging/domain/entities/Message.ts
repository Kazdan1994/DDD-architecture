import { Email } from "../value-objects/Email";
import { Phone } from "../value-objects/Phone";
import { MessageId } from "../value-objects/MessageId";

export class Message {
  constructor(
    private readonly _id: MessageId,
    private readonly _from: Email | Phone,
    private _content: string,
  ) {}

  get content() {
    return this._content;
  }

  static create(id: MessageId, from: Email | Phone, content: string) {
    return new Message(id, from, content);
  }
}
