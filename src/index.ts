export type Sign = "+" | "-" | "|";

// Rotation order in 120 degree steps: + => - => | => +
const SIGNS: readonly Sign[] = ["+", "-", "|"];

const mod3 = (n: number): number => ((n % 3) + 3) % 3;
const signAt = (index: number): Sign => SIGNS[mod3(index)] as Sign;
const indexOf = (sign: Sign): number => SIGNS.indexOf(sign);

const LITERAL =
  /^([+\-|]?)(\d[\d_]*(?:\.[\d_]*)?(?:[eE][+-]?\d+)?|\.\d[\d_]*(?:[eE][+-]?\d+)?)$/;

export type PleccativeLike = Pleccative | number | string;

export class Pleccative {
  readonly magnitude: number;
  readonly sign: Sign;

  /**
   * new Pleccative()          // 0
   * new Pleccative(-5)        // -5
   * new Pleccative("|3.5")    // |3.5
   * new Pleccative(3, "|")    // |3 (magnitude must be non-negative)
   */
  constructor(value: number | string = 0, sign?: Sign) {
    let magnitude: number;
    let resolved: Sign;

    if (typeof value === "string") {
      if (sign !== undefined) {
        throw new TypeError("Cannot pass a sign together with a string");
      }
      const match = LITERAL.exec(value.trim());
      if (!match) {
        throw new SyntaxError(`Invalid pleccative literal: "${value}"`);
      }
      magnitude = Number((match[2] as string).replaceAll("_", ""));
      resolved = (match[1] || "+") as Sign;
    } else if (sign === undefined) {
      if (Number.isNaN(value)) throw new RangeError("NaN is not allowed");
      magnitude = Math.abs(value);
      resolved = value < 0 ? "-" : "+";
    } else {  // value: number, sign: Sign
      if (!SIGNS.includes(sign)) throw new TypeError(`Invalid sign: ${sign}`);
      if (Number.isNaN(value) || value < 0) {
        throw new RangeError("Magnitude must be a non-negative number");
      }
      magnitude = value;
      resolved = sign;
    }

    // A zero magnitude is always normalised to +0
    this.magnitude = magnitude;
    this.sign = magnitude === 0 ? "+" : resolved;
  }

  static from(value: PleccativeLike): Pleccative {
    return value instanceof Pleccative ? value : new Pleccative(value);
  }

  // Sign rotation
  /** -x: multiply by -1  (120 degree rotation) */
  neg(): Pleccative {
    return new Pleccative(this.magnitude, signAt(indexOf(this.sign) + 1));
  }

  /** ~x: multiply by |1  (240° rotation) */
  tilde(): Pleccative {
    return new Pleccative(this.magnitude, signAt(indexOf(this.sign) + 2));
  }

  // Arithmetic operations
  add(other: PleccativeLike): Pleccative {
    const b = Pleccative.from(other);
    if (this.sign === b.sign) {
      return new Pleccative(this.magnitude + b.magnitude, this.sign);
    }
    // If the signs differ, they partly cancel and the result takes the sign of the larger magnitude
    if (this.magnitude >= b.magnitude) {
      return new Pleccative(this.magnitude - b.magnitude, this.sign);
    }
    return new Pleccative(b.magnitude - this.magnitude, b.sign);
  }

  /** a - b == a + (-b) */
  sub(other: PleccativeLike): Pleccative {
    return this.add(Pleccative.from(other).neg());
  }

  /** a | b == a + (~b) */
  pleccate(other: PleccativeLike): Pleccative {
    return this.add(Pleccative.from(other).tilde());
  }

  mul(other: PleccativeLike): Pleccative {
    const b = Pleccative.from(other);
    return new Pleccative(
      this.magnitude * b.magnitude,
      signAt(indexOf(this.sign) + indexOf(b.sign)),
    );
  }

  div(other: PleccativeLike): Pleccative {
    const b = Pleccative.from(other);
    if (b.isZero()) throw new RangeError("Division by zero");
    return new Pleccative(
      this.magnitude / b.magnitude,
      signAt(indexOf(this.sign) - indexOf(b.sign)),
    );
  }

  // Only integer exponents are supported
  pow(exponent: number): Pleccative {
    if (!Number.isInteger(exponent)) {
      throw new TypeError("Exponent must be an integer");
    }
    if (this.isZero() && exponent < 0) {
      throw new RangeError("Zero cannot be raised to a negative power");
    }
    return new Pleccative(
      this.magnitude ** exponent,
      signAt(indexOf(this.sign) * exponent),
    );
  }

  // Inspection
  abs(): number {
    return this.magnitude;
  }

  isZero(): boolean {
    return this.magnitude === 0;
  }

  // +, - and 0 equal a plain number of the same value, but | never equals any plain number
  equals(other: PleccativeLike): boolean {
    const b = Pleccative.from(other);
    return this.magnitude === b.magnitude && this.sign === b.sign;
  }

  toString(): string {
    return this.isZero() ? "0" : `${this.sign}${this.magnitude}`;
  }
}