import { Email } from "../value-objects/Email";
import { Phone } from "../value-objects/Phone";
import { Message } from "./Message";
import { randomUUIDv7 } from "node:crypto";

export class Member {
  private readonly _id: string;
  private readonly _email: Email;
  private readonly _phone: Phone;
  private readonly _messages: Message[];

  constructor(email: Email, phone: Phone, messages: Message[] = []) {
    this._id = randomUUIDv7();
    this._email = email;
    this._phone = phone;
    this._messages = messages;
  }
}
