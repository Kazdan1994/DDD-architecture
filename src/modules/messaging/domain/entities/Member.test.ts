import { test } from "node:test";
import assert from "node:assert/strict";
import { Member } from "./Member";
import { MemberId } from "../value-objects/MemberId";
import { Email } from "../value-objects/Email";
import { Phone } from "../value-objects/Phone";

test("Member identity depends on its id only", () => {
  const id = MemberId.generate();
  const a = Member.create(
    id,
    new Email("a@email.com"),
    new Phone("+14155552671"),
  );
  const sameId = Member.create(
    id,
    new Email("z@email.com"),
    new Phone("+442071234567"),
  );
  const other = Member.create(
    MemberId.generate(),
    new Email("a@email.com"),
    new Phone("+14155552671"),
  );

  assert.ok(a.isEqual(sameId));
  assert.ok(!a.isEqual(other));
});
