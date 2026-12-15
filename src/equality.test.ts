import { describe, expect, it } from "vitest";
import { Pleccative } from "./index";

describe("equality", () => {
  it("compares values with equals()", () => {
    expect(new Pleccative("|4").equals("|4")).toBe(true);
    expect(new Pleccative("|4").equals("+4")).toBe(false);
  });

  it("matches plain numbers for plus and minus, but not pleccative values", () => {
    expect(new Pleccative(4).equals(4)).toBe(true);
    expect(new Pleccative(-4).equals(-4)).toBe(true);
    expect(new Pleccative("|4").equals(4)).toBe(false);
  });

  it("matches plain zero for any zero sign", () => {
    expect(new Pleccative(0, "-").equals(0)).toBe(true);
    expect(new Pleccative(0, "|").equals(0)).toBe(true);
  });
});

describe("representation", () => {
  it("returns the magnitude through abs()", () => {
    expect(new Pleccative("-2.5").abs()).toBe(2.5);
  });

  it("returns explicit string representations", () => {
    expect(new Pleccative(0).toString()).toBe("0");
    expect(new Pleccative("+2").toString()).toBe("+2");
    expect(new Pleccative("-2").toString()).toBe("-2");
    expect(new Pleccative("|2").toString()).toBe("|2");
  });

  it("does not mutate operands", () => {
    const left = new Pleccative("-4");
    const right = new Pleccative("|2");

    left.add(right);
    left.mul(right);
    left.div(right);

    expect(left.toString()).toBe("-4");
    expect(right.toString()).toBe("|2");
  });
});
