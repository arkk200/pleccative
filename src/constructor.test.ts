import { describe, expect, it } from "vitest";
import { Pleccative, type Sign } from "./index";

describe("constructors", () => {
  it("defaults to positive zero", () => {
    expect(new Pleccative().toString()).toBe("0");
  });

  it.each([
    [3, "+3"],
    [-3, "-3"],
    [0, "0"],
  ])("creates %s from a plain number", (value, expected) => {
    expect(new Pleccative(value).toString()).toBe(expected);
  });

  it.each([
    ["+3", "+3"],
    ["-2.5", "-2.5"],
    ["|4", "|4"],
    ["  +3  ", "+3"],
    ["+1_000", "+1000"],
    ["-1.5e2", "-150"],
  ])("parses the literal %s", (value, expected) => {
    expect(new Pleccative(value).toString()).toBe(expected);
  });

  it.each([
    [new Pleccative(4, "+"), "+4"],
    [new Pleccative(4, "-"), "-4"],
    [new Pleccative(4, "|"), "|4"],
  ])("creates an explicit magnitude and sign", (value, expected) => {
    expect(value.toString()).toBe(expected);
  });

  it("normalises zero to positive zero", () => {
    expect(new Pleccative(-0).toString()).toBe("0");
    expect(new Pleccative(0, "-").toString()).toBe("0");
    expect(new Pleccative(0, "|").toString()).toBe("0");
  });

  it("rejects NaN", () => {
    expect(() => new Pleccative(Number.NaN)).toThrow(RangeError);
  });

  it("rejects a negative magnitude with an explicit sign", () => {
    expect(() => new Pleccative(-1, "+")).toThrow(RangeError);
  });

  it("rejects an invalid sign", () => {
    expect(() => new Pleccative(1, "*" as Sign)).toThrow(TypeError);
  });

  it("rejects an invalid literal", () => {
    expect(() => new Pleccative("two")).toThrow(SyntaxError);
  });

  it("rejects a string with an explicit sign", () => {
    expect(() => new Pleccative("+3", "+")).toThrow(TypeError);
  });
});
