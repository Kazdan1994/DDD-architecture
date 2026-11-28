export class Email {
  private readonly _value: string;

  constructor(value: string) {
    if (!this.isValid(value)) {
      throw new Error("email must be valid");
    }
    this._value = value;
  }

  private isValid(value: string): boolean {
    return /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(value);
  }

  get value() {
    return this._value;
  }

  equals(other: Email): boolean {
    return this._value === other._value;
  }
}
