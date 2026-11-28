export class Phone {
  private readonly _value: string;

  constructor(value: string) {
    if (!/^\+[1-9]\d{1,14}$/.test(value)) {
      throw new Error("phone must be valid");
    }

    this._value = value;
  }

  get value() {
    return this._value;
  }

  equals(other: Phone): boolean {
    return this._value === other._value;
  }
}
