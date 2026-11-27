import { Email } from "../value-objects/Email";
import { Phone } from "../value-objects/Phone";
import { Message } from "./Message";
import { MemberId } from "../value-objects/MemberId";

export class Member {
  constructor(
    private readonly _id: MemberId,
    private readonly _email: Email,
    private readonly _phone: Phone,
    private readonly _messages: Message[] = [],
  ) {}

  get id() {
    return this._id;
  }

  get email() {
    return this._email;
  }

  isEqual(member: Member) {
    return this._id.equals(member.id);
  }

  static create(id: MemberId, email: Email, phone: Phone) {
    return new Member(id, email, phone);
  }
}
