import { z } from "zod";
import { raw, blank, type Values, type Step } from "../validation/schemas";
export const key = "cove.application";
const safe = raw
  .omit({ tax: true, routing: true, number: true, confirm: true })
  .extend({
    account: z.enum(["", "Individual", "Custodial"]),
    method: z.enum(["", "Transfer", "Check"]),
  })
  .strict();
const envelope = z.strictObject({
  version: z.literal(1),
  savedAt: z.iso.datetime(),
  step: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
  values: safe,
});
export type Draft = z.infer<typeof envelope>;
export function save(values: Values, step: Step) {
  if (step === 5) return;
  // Build from the allowlist, never stringify the application itself.
  const copy = Object.fromEntries(
    Object.keys(safe.shape).map((k) => [k, values[k as keyof Values]]),
  );
  const draft: Draft = {
    version: 1,
    step,
    savedAt: new Date().toISOString(),
    values: safe.parse(copy),
  };
  localStorage.setItem(key, JSON.stringify(draft));
}
function migrate(input: unknown) {
  // Add known older version converters here before validating.
  return envelope.safeParse(input);
}
export const unavailable =
  "Draft storage is unavailable. You can continue, but keep this tab open.";
export function restore(): {
  notice: string;
  values: Values;
  step: Step;
  restored: boolean;
} {
  const fresh = { notice: "", values: blank, step: 1 as Step, restored: false };
  try {
    const text = localStorage.getItem(key);
    if (text === null) return fresh;
    let input: unknown;
    try {
      input = JSON.parse(text);
    } catch {
      input = null;
    }
    const { data } = migrate(input);
    const age = data ? Date.now() - Date.parse(data.savedAt) : NaN;
    if (!data || !Number.isFinite(age) || age < 0 || age >= 86400000) {
      localStorage.removeItem(key);
      return {
        ...fresh,
        notice:
          age >= 86400000
            ? "Your draft expired after 24 hours. Start a new application."
            : "We could not restore that draft. Please start again.",
      };
    }
    return {
      notice:
        "We restored your draft from " +
        new Date(data.savedAt).toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
        }) +
        ". Please re-enter any sensitive numbers.",
      values: { ...blank, ...data.values },
      step: data.step,
      restored: true,
    };
  } catch {
    return { ...fresh, notice: unavailable };
  }
}
