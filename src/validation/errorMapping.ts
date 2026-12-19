import { type ZodError } from "zod";
import {
  type Values,
  type Field,
  type Step,
  fields,
  blank,
  accountSchema,
  personalSchema,
  fundingSchema,
  applicationSchema,
} from "./schemas";
export type Errors = Partial<Record<Field, string>>;
export function errorsOf(err?: ZodError) {
  const errors: Errors = {};
  for (const issue of err?.issues ?? []) {
    const key = issue.path[0];
    if (typeof key === "string" && Object.hasOwn(blank, key))
      errors[key as Field] ??= issue.message;
  }
  return errors;
}
export function validate(v: Values, step: Step) {
  const schema =
    step === 1
      ? accountSchema
      : step === 2
        ? personalSchema
        : step === 3
          ? fundingSchema(v.account)
          : applicationSchema(v.account);
  return errorsOf(schema.safeParse(v).error);
}
export function firstProblem(errors: Errors): Step {
  const i = fields.findIndex((group) => group.some((k) => errors[k]));
  return i === -1 ? 4 : ((i + 1) as Step);
}
