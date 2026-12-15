import { describe, expect, it } from "vitest";
import { Pleccative, type PleccativeLike, type Sign } from "./index";

const literal = (value: PleccativeLike): string =>
  value instanceof Pleccative ? value.toString() : new Pleccative(value).toString();

describe("sign rotation", () => {
  it.each([
    ["+4", "-4"],
    ["-4", "|4"],
    ["|4", "+4"],
  ])("neg() rotates %s to %s", (value, expected) => {
    expect(new Pleccative(value).neg().toString()).toBe(expected);
  });

  it.each([
    ["+4", "|4"],
    ["-4", "+4"],
    ["|4", "-4"],
  ])("tilde() rotates %s to %s", (value, expected) => {
    expect(new Pleccative(value).tilde().toString()).toBe(expected);
  });
});

describe("addition and subtraction", () => {
  it.each([
    ["+2", "+3", "+5"],
    ["-2", "-3", "-5"],
    ["|2", "|3", "|5"],
  ])("adds equal signs %s + %s", (left, right, expected) => {
    expect(new Pleccative(left).add(right).toString()).toBe(expected);
  });

  it.each([
    ["+5", "-2", "+3"],
    ["-5", "+2", "-3"],
    ["|5", "-2", "|3"],
  ])("subtracts different signs %s + %s", (left, right, expected) => {
    expect(new Pleccative(left).add(right).toString()).toBe(expected);
  });

  it("normalises equal-magnitude cancellation to zero", () => {
    expect(new Pleccative("+3").add("|3").toString()).toBe("0");
  });

  it("accepts numbers and strings as operands", () => {
    expect(new Pleccative("+2").add(3).toString()).toBe("+5");
    expect(new Pleccative(3).add("|2").toString()).toBe("+1");
  });

  it("subtracts by negating the right operand", () => {
    const right = new Pleccative("-2");
    expect(new Pleccative("-5").sub(right).toString()).toBe(
      new Pleccative("-5").add(right.neg()).toString(),
    );
  });

  it("pleccates by rotating the right operand twice", () => {
    expect(new Pleccative("|5").pleccate("-2").toString()).toBe(
      new Pleccative("|5").add(new Pleccative("-2").tilde()).toString(),
    );
  });
});

describe("multiplication and division", () => {
  const multiplicationTable: Array<[Sign, Sign, Sign]> = [
    ["+", "+", "+"],
    ["+", "-", "-"],
    ["+", "|", "|"],
    ["-", "+", "-"],
    ["-", "-", "|"],
    ["-", "|", "+"],
    ["|", "+", "|"],
    ["|", "-", "+"],
    ["|", "|", "-"],
  ];

  it.each(multiplicationTable)("multiplies %s and %s", (left, right, expected) => {
    const result = new Pleccative(2, left).mul(new Pleccative(3, right));
    expect(result.magnitude).toBe(6);
    expect(result.sign).toBe(expected);
  });

  const divisionTable: Array<[Sign, Sign, Sign]> = [
    ["+", "+", "+"],
    ["+", "-", "|"],
    ["+", "|", "-"],
    ["-", "+", "-"],
    ["-", "-", "+"],
    ["-", "|", "|"],
    ["|", "+", "|"],
    ["|", "-", "-"],
    ["|", "|", "+"],
  ];

  it.each(divisionTable)("divides %s by %s", (left, right, expected) => {
    const result = new Pleccative(6, left).div(new Pleccative(3, right));
    expect(result.magnitude).toBe(2);
    expect(result.sign).toBe(expected);
  });

  it("throws when dividing by zero", () => {
    expect(() => new Pleccative("+1").div(0)).toThrow(RangeError);
  });

  it("accepts string and number operands", () => {
    expect(literal(new Pleccative("|4").mul("-2"))).toBe("+8");
    expect(literal(new Pleccative("-6").div(3))).toBe("-2");
  });
});

describe("exponentiation", () => {
  it.each([
    ["+4", 2, "+16"],
    ["-4", 2, "|16"],
    ["|4", 3, "+64"],
  ] as Array<[string, number, string]>)("raises %s to %s", (value, exponent, expected) => {
    expect(new Pleccative(value).pow(exponent).toString()).toBe(expected);
  });

  it("supports positive, zero, and negative exponents", () => {
    expect(new Pleccative("-2").pow(3).toString()).toBe("+8");
    expect(new Pleccative("|2").pow(0).toString()).toBe("+1");
    expect(new Pleccative("|2").pow(-1).toString()).toBe("-0.5");
  });

  it("rejects a non-integer exponent", () => {
    expect(() => new Pleccative(2).pow(1.5)).toThrow(TypeError);
  });

  it("rejects zero raised to a negative exponent", () => {
    expect(() => new Pleccative(0).pow(-1)).toThrow(RangeError);
  });
});
