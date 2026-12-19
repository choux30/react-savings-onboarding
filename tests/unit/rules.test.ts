import { describe, it, expect } from "vitest";
import { validRouting } from "../../src/validation/routingChecksum";
import {
  dateError,
  cents,
  money,
  blank,
  demo,
  accountSchema,
  personalSchema,
  fundingSchema,
  applicationSchema,
  reviewSchema,
} from "../../src/validation/schemas";
import {
  errorsOf,
  validate,
  firstProblem,
} from "../../src/validation/errorMapping";
describe("ABA weights", () => {
  it.each([
    ["000000013", true],
    ["000000026", true],
    ["000000014", false],
    ["000000000", false],
    ["123", false],
    ["00000a013", false],
  ])("%s", (value, expected) => expect(validRouting(value)).toBe(expected));
});
describe("age as of March 1, 2026", () => {
  const now = new Date(2026, 2, 1);
  it("accepts a birthday today", () =>
    expect(dateError("03/01/2008", now)).toBeUndefined());
  it("rejects a birthday tomorrow", () =>
    expect(dateError("03/02/2008", now)).toMatch(/18/));
  it("accepts leap day", () =>
    expect(dateError("02/29/2008", now)).toBeUndefined());
  it("requires a real date", () =>
    expect(dateError("02/29/2009", now)).toMatch(/real calendar/));
  it("distinguishes an incomplete date", () =>
    expect(dateError("02/", now)).toMatch(/complete/));
  it("requires a past date", () =>
    expect(dateError("03/01/2026", now)).toMatch(/past/));
});
describe("integer cents", () => {
  it.each(["-1", "2.001", "2,01", "1e3", ""])("rejects %s", (value) =>
    expect(cents(value)).toBeNaN(),
  );
  it("allows grouping and decimals", () =>
    expect(cents("1,200.5")).toBe(120050));
  it("formats a fraction", () => expect(money(".09")).toBe("$0.09"));
  it("rejects zero and excessive goals", () => {
    for (const goal of ["0", "100000.01"])
      expect(validate({ ...demo, goal }, 1).goal).toBeDefined();
  });
});
describe("step validation", () => {
  it("maps all problems by path, preserving first messages", () => {
    const e = errorsOf(accountSchema.safeParse(blank).error);
    expect(e).toEqual({
      terms: expect.stringContaining("Agree"),
      account: "Choose an account type.",
    });
    expect(firstProblem({ ...e, email: "bad" })).toBe(1);
  });
  it("rejects joint and long nicknames", () =>
    expect(
      validate({ ...demo, account: "Joint", nickname: "x".repeat(41) }, 1),
    ).toMatchObject({
      nickname: expect.any(String),
      account: expect.any(String),
    }));
  it("trims nickname and allows optional fields to be empty", () =>
    expect(
      accountSchema.parse({
        ...blank,
        account: "Individual",
        nickname: " A ",
        terms: true,
      }).nickname,
    ).toBe("A"));
  it("allows letters, accents, apostrophes and hyphens", () =>
    expect(
      personalSchema.safeParse({
        ...demo,
        first: "Renée",
        last: "O’Neil-Smith",
      }).success,
    ).toBe(true));
  it("rejects invalid name, address and contact fields together", () => {
    const errors = validate(
      {
        ...demo,
        first: "A1",
        last: "X".repeat(51),
        email: "abc",
        street: "x".repeat(101),
        city: " ",
        state: "XX",
        zip: "44",
        phone: "089",
        tax: "999",
      },
      2,
    );
    expect(Object.keys(errors).sort()).toEqual(
      [
        "first",
        "last",
        "email",
        "street",
        "city",
        "state",
        "zip",
        "phone",
        "tax",
      ].sort(),
    );
  });
  it("accepts a ZIP+4", () =>
    expect(validate({ ...demo, zip: "97000-0123" }, 2)).toEqual({}));
  it("checks every transfer field", () =>
    expect(
      Object.keys(validate({ ...blank, method: "Transfer", repeat: true }, 3)),
    ).toEqual([
      "bank",
      "routing",
      "number",
      "confirm",
      "deposit",
      "amount",
      "frequency",
    ]));
  it("enforces maximum length and amount", () =>
    expect(
      Object.keys(
        validate(
          {
            ...demo,
            bank: "X".repeat(61),
            number: "0".repeat(18),
            deposit: "250000.01",
          },
          3,
        ),
      ),
    ).toEqual(["bank", "number", "confirm", "deposit"]));
  it("allows a check without transfer details", () =>
    expect(
      fundingSchema("Individual").safeParse({
        ...blank,
        method: "Check",
        deposit: "10",
      }).success,
    ).toBe(true));
  it("requires all three disclosures", () =>
    expect(errorsOf(reviewSchema.safeParse(blank).error)).toHaveProperty(
      "privacy",
    ));
  it("rechecks the minimum when account type changes", () => {
    const v = {
      ...demo,
      terms: true,
      agreement: true,
      electronic: true,
      privacy: true,
      deposit: "10",
    };
    expect(applicationSchema("Individual").safeParse(v).success).toBe(true);
    expect(validate({ ...v, account: "Custodial" }, 4).deposit).toContain(
      "$25.00",
    );
  });
});
