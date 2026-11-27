import { Email } from "./modules/messaging/domain/value-objects/Email";
import { Phone } from "./modules/messaging/domain/value-objects/Phone";
import { Message } from "./modules/messaging/domain/entities/Message";

const from = new Email("arthur@test.com");
const to = new Phone("+14155552671");

const message = new Message(from, to, "Salut les gens");

message.content = "salut Math";

console.log(message);
