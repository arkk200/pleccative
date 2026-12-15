export type Sign = "+" | "-" | "|";

// Rotation order in 120-degree steps: + -> - -> | -> +.
const SIGNS: readonly Sign[] = ["+", "-", "|"];

const mod3 = (n: number): number => ((n % 3) + 3) % 3;

/**
 * Resolve a sign from a position in the rotational cycle.
 * The index wraps around modulo 3, so negative positions are valid.
 * - `0` -> `"+"`, `1` -> `"-"`, `2` -> `"|"`
 */
const signAt = (index: number): Sign => SIGNS[mod3(index)];

/**
 * Resolve the rotational position of a sign.
 */
const indexOf = (sign: Sign): number => SIGNS.indexOf(sign);

const LITERAL =
  /^([+\-|]?)(\d[\d_]*(?:\.[\d_]*)?(?:[eE][+-]?\d+)?|\.\d[\d_]*(?:[eE][+-]?\d+)?)$/;

export type PleccativeLike = Pleccative | number | string;

/**
 * An immutable pleccative number with a magnitude and a rotational sign.
 *
 * Pleccative signs rotate in 120-degree steps: + -> - -> | -> +.
 */
export class Pleccative {
  readonly magnitude: number;
  readonly sign: Sign;

  /**
   * Create a pleccative number from a value or from an explicit magnitude and sign.
   *
   * @param value A number, a pleccative literal, or a non-negative magnitude.
   * @param sign The sign to use when `value` is a magnitude.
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

  /** Convert a pleccative-like value into a Pleccative instance. */
  static from(value: PleccativeLike): Pleccative {
    return value instanceof Pleccative ? value : new Pleccative(value);
  }

  // Sign rotation
  /** Multiply by -1, rotating the sign by 120 degrees. */
  neg(): Pleccative {
    return new Pleccative(this.magnitude, signAt(indexOf(this.sign) + 1));
  }

  /** Multiply by |1, rotating the sign by 240 degrees. */
  tilde(): Pleccative {
    return new Pleccative(this.magnitude, signAt(indexOf(this.sign) + 2));
  }

  /**
   * Add another pleccative number using pairwise cancellation.
   *
   * Equal signs add magnitudes. Different signs subtract magnitudes and retain
   * the sign of the larger magnitude.
   */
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

  /** Subtract by adding the negated right operand: `a - b == a + (-b)`. */
  sub(other: PleccativeLike): Pleccative {
    return this.add(Pleccative.from(other).neg());
  }

  /** Combine values using `a | b == a + (~b)`. */
  pleccate(other: PleccativeLike): Pleccative {
    return this.add(Pleccative.from(other).tilde());
  }

  /** Multiply magnitudes and add rotational signs. */
  mul(other: PleccativeLike): Pleccative {
    const b = Pleccative.from(other);
    return new Pleccative(
      this.magnitude * b.magnitude,
      signAt(indexOf(this.sign) + indexOf(b.sign)),
    );
  }

  /**
   * Divide magnitudes and subtract rotational signs.
   */
  div(other: PleccativeLike): Pleccative {
    const b = Pleccative.from(other);
    if (b.isZero()) throw new RangeError("Division by zero");
    return new Pleccative(
      this.magnitude / b.magnitude,
      signAt(indexOf(this.sign) - indexOf(b.sign)),
    );
  }

  /**
   * Raise this number to an integer power.
   *
   * The magnitude is exponentiated and the sign position is multiplied by the
   * exponent modulo 3.
   */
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
  /** Return the non-negative magnitude. */
  abs(): number {
    return this.magnitude;
  }

  /** Return whether the magnitude is zero. */
  private isZero(): boolean {
    return this.magnitude === 0;
  }

  /** Compare this value with another pleccative-like value. */
  equals(other: PleccativeLike): boolean {
    const b = Pleccative.from(other);
    return this.magnitude === b.magnitude && this.sign === b.sign;
  }

  /** Return the explicit sign and magnitude, or `0` for a zero value. */
  toString(): string {
    return this.isZero() ? "0" : `${this.sign}${this.magnitude}`;
  }
}