import { z } from "zod";
import { validRouting } from "./routingChecksum";
export const products = {
  Individual: { apy: "4.25%", minimum: 10 },
  Custodial: { apy: "3.85%", minimum: 25 },
};
export const states =
  "AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY".split(
    " ",
  );
export const frequencies = ["Weekly", "Every two weeks", "Monthly"];
export const accountShape = z.object({
  account: z.string(),
  nickname: z.string(),
  goal: z.string(),
  terms: z.boolean(),
});
export const personalShape = z.object({
  first: z.string(),
  last: z.string(),
  birth: z.string(),
  email: z.string(),
  phone: z.string(),
  street: z.string(),
  city: z.string(),
  state: z.string(),
  zip: z.string(),
  tax: z.string(),
});
export const fundingShape = z.object({
  method: z.string(),
  bank: z.string(),
  routing: z.string(),
  number: z.string(),
  confirm: z.string(),
  deposit: z.string(),
  repeat: z.boolean(),
  amount: z.string(),
  frequency: z.string(),
});
export const agreementShape = z.object({
  electronic: z.boolean(),
  agreement: z.boolean(),
  privacy: z.boolean(),
});
export const raw = accountShape
  .extend(personalShape.shape)
  .extend(fundingShape.shape)
  .extend(agreementShape.shape);
export type Values = z.infer<typeof raw>;
export type Field = keyof Values;
export type Step = 1 | 2 | 3 | 4 | 5;
export const fields = [
  accountShape,
  personalShape,
  fundingShape,
  agreementShape,
].map((s) => Object.keys(s.shape) as Field[]);
export function product(account: string) {
  return account === "Custodial" ? products.Custodial : products.Individual;
}
export const blank: Values = {
  account: "",
  nickname: "",
  goal: "",
  terms: false,
  first: "",
  last: "",
  birth: "",
  email: "",
  phone: "",
  street: "",
  city: "",
  state: "",
  zip: "",
  tax: "",
  method: "",
  bank: "",
  routing: "",
  number: "",
  confirm: "",
  deposit: "",
  repeat: false,
  amount: "",
  frequency: "",
  electronic: false,
  agreement: false,
  privacy: false,
};
export const demo: Values = {
  ...blank,
  account: "Individual",
  nickname: "Beach trip",
  goal: "150",
  first: "Avery",
  last: "Example",
  birth: "06/15/1995",
  email: "avery@example.test",
  phone: "2025550142",
  street: "42 Sample Lane",
  city: "Demo Bay",
  state: "OR",
  zip: "97000",
  tax: "000001234",
  method: "Transfer",
  bank: "Example Bank",
  routing: "000000013",
  number: "000001234567",
  confirm: "000001234567",
  deposit: "500",
};
export function cents(text: string) {
  const value = text.trim();
  if (!/^(?:(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?|\.\d{1,2})$/.test(value))
    return NaN;
  const [whole, part = ""] = value.replaceAll(",", "").split(".");
  const amount = Number(whole) * 100 + Number(part.padEnd(2, "0"));
  return Number.isSafeInteger(amount) ? amount : NaN;
}
export const money = (s: string) =>
  (cents(s) / 100).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
  });
export function dateError(value: string, today = new Date()) {
  const match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(value);
  if (!match) return "Enter a complete date of birth in MM/DD/YYYY format.";
  const month = Number(match[1]),
    day = Number(match[2]),
    year = Number(match[3]);
  const dob = new Date(year, month - 1, day);
  if (
    dob.getFullYear() !== year ||
    dob.getMonth() !== month - 1 ||
    dob.getDate() !== day
  )
    return "Enter a real calendar date for your date of birth.";
  if (dob >= new Date(today.getFullYear(), today.getMonth(), today.getDate()))
    return "Your date of birth must be in the past.";
  if (new Date(year + 18, month - 1, day) > today)
    return "You must be 18 or older to apply.";
}
export function cashError(
  text: string,
  name: string,
  min: number,
  max?: number,
) {
  const amount = cents(text);
  if (!Number.isFinite(amount))
    return (
      "Enter " + name + " as a dollar amount with up to two decimal places."
    );
  if (amount < min)
    return min === 1
      ? "Enter " + name + " greater than $0."
      : "Enter an initial deposit of at least " +
          money(String(min / 100)) +
          ".";
  if (max && amount > max)
    return "Enter " + name + " of " + money(String(max / 100)) + " or less.";
}
const required = (name: string, max: number) =>
  z
    .string()
    .trim()
    .min(1, "Enter " + name + ".")
    .max(max, "Limit " + name + " to " + max + " characters.");
const name = (label: string) =>
  required(label, 50).regex(
    /^(?=.*\p{L})[\p{L}\p{M} ’'-]+$/u,
    "Use letters, spaces, hyphens or apostrophes for " + label + ".",
  );
const checked = (message: string) => z.boolean().refine(Boolean, message);
export const accountSchema = accountShape.extend({
  account: z.enum(["Individual", "Custodial"], {
    error: "Choose an account type.",
  }),
  nickname: z.string().trim().max(40, "Limit the nickname to 40 characters."),
  goal: z
    .string()
    .trim()
    .superRefine((value, ctx) => {
      const message =
        value && cashError(value, "a monthly savings goal", 1, 10000000);
      if (message) ctx.addIssue({ code: "custom", message });
    }),
  terms: checked("Agree to the terms and conditions to continue."),
});
export const personalSchema = personalShape.extend({
  first: name("your first name"),
  last: name("your last name"),
  birth: z.string().superRefine((value, ctx) => {
    const message = dateError(value);
    if (message) ctx.addIssue({ code: "custom", message });
  }),
  email: required("your email", 254).pipe(
    z.email({ error: "Enter an email address like avery@example.test." }),
  ),
  phone: z.string().regex(/^\d{10}$/, "Enter a 10-digit phone number."),
  street: required("your street address", 100),
  city: required("your city", 50),
  state: z.string().refine((v) => states.includes(v), "Select a US state."),
  zip: z
    .string()
    .regex(/^\d{5}(-\d{4})?$/, "Enter a 5-digit ZIP code or ZIP+4."),
  tax: z.string().regex(/^\d{9}$/, "Enter a 9-digit fictional tax ID."),
});
export function fundingSchema(account: string) {
  return fundingShape
    .extend({
      method: z
        .string()
        .refine(
          (v) => ["Transfer", "Check"].includes(v),
          "Choose a funding method.",
        ),
      bank: z.string().trim(),
    })
    .superRefine((v, ctx) => {
      const issue = (field: Field, message?: string) => {
        if (message) ctx.addIssue({ code: "custom", path: [field], message });
      };
      if (v.method === "Transfer") {
        if (!v.bank || v.bank.length > 60)
          issue("bank", "Enter a bank name up to 60 characters.");
        if (!validRouting(v.routing))
          issue(
            "routing",
            /^\d{9}$/.test(v.routing)
              ? "The routing checksum failed. Use the sample routing number."
              : "Enter a 9-digit fictional routing number.",
          );
        if (!/^\d{4,17}$/.test(v.number))
          issue(
            "number",
            "Enter 4 to 17 digits for the fictional account number.",
          );
        if (!v.confirm || v.number !== v.confirm)
          issue("confirm", "Re-enter the same account number.");
      }
      issue(
        "deposit",
        cashError(
          v.deposit,
          "an initial deposit",
          product(account).minimum * 100,
          25000000,
        ),
      );
      if (v.repeat) {
        issue("amount", cashError(v.amount, "a recurring amount", 1));
        if (!frequencies.includes(v.frequency))
          issue("frequency", "Choose a transfer frequency.");
      }
    });
}
export const reviewSchema = agreementShape.extend({
  electronic: checked("Consent to electronic communications."),
  agreement: checked("Accept the deposit account agreement."),
  privacy: checked("Acknowledge the privacy notice."),
});
export const applicationSchema = (account: string) =>
  z.intersection(
    z.intersection(accountSchema, personalSchema),
    z.intersection(fundingSchema(account), reviewSchema),
  );
