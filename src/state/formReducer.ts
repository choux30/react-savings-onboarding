import {
  blank,
  demo,
  fields,
  type Step,
  type Field,
} from "../validation/schemas";
import {
  validate,
  firstProblem,
  type Errors,
} from "../validation/errorMapping";
import type { Confirmation } from "../api/types";
import { restore } from "./autosave";
type Status = "idle" | "busy" | "timeout" | "server";
export function init() {
  return {
    ...restore(),
    status: "idle" as Status,
    editing: false,
    dirty: false,
    errors: {} as Errors,
    seen: {} as Partial<Record<Field, boolean>>,
    summary: false,
    focus: 0,
    confirmation: null as Confirmation | null,
  };
}
export type State = ReturnType<typeof init>;
export type Action =
  | { type: "change"; key: Field; value: string | boolean }
  | { type: "blur"; key: Field }
  | { type: "sample" | "next" | "reset" }
  | { type: "go"; step: Step; editing?: boolean }
  | { type: "invalid"; errors: Errors }
  | { type: "status"; status: Status }
  | { type: "success"; confirmation: Confirmation };
function navigate(s: State, step: Step, editing = false): State {
  return {
    ...s,
    step,
    editing,
    focus: s.focus + 1,
    summary: false,
    seen: {},
    errors: {},
    status: "idle",
    dirty: true,
    notice: "",
    restored: false,
  };
}
function invalid(s: State, errors: Errors): State {
  const step = firstProblem(errors);
  const visible: Errors = {};
  for (const k of fields[step - 1] ?? []) if (errors[k]) visible[k] = errors[k];
  return {
    ...navigate(s, step, s.editing || (s.step === 4 && step !== 4)),
    summary: true,
    errors: visible,
    seen: Object.fromEntries(Object.keys(visible).map((k) => [k, true])),
  };
}
export function reducer(s: State, a: Action): State {
  switch (a.type) {
    case "reset":
      return {
        ...init(),
        values: blank,
        step: 1,
        notice: "",
        restored: false,
        focus: s.focus + 1,
      };
    case "go":
      return navigate(s, a.step, a.editing);
    case "next": {
      if (s.step === 1)
        s = {
          ...s,
          values: {
            ...s.values,
            nickname: s.values.nickname.trim(),
            goal: s.values.goal.trim(),
          },
        };
      if (s.step === 2)
        s = {
          ...s,
          values: {
            ...s.values,
            first: s.values.first.trim(),
            last: s.values.last.trim(),
            email: s.values.email.trim(),
            street: s.values.street.trim(),
            city: s.values.city.trim(),
          },
        };

      const errors = validate(s.values, s.step);
      if (Object.keys(errors).length) return invalid(s, errors);
      return navigate(s, s.editing ? 4 : (Math.min(4, s.step + 1) as Step));
    }
    case "invalid":
      return invalid(s, a.errors);
    case "status":
      return { ...s, status: a.status, focus: s.focus + 1 };
    case "success":
      return {
        ...navigate(s, 5),
        values: { ...blank, method: s.values.method },
        dirty: false,
        confirmation: a.confirmation,
      };
    case "sample": {
      const values = { ...s.values };
      for (const k of fields[s.step - 1] ?? [])
        if (typeof demo[k] === "string")
          Object.assign(values, { [k]: demo[k] });
      if (s.step === 3) values.repeat = false;
      return {
        ...s,
        dirty: true,
        values,
        summary: false,
        errors: {},
        seen: {},
      };
    }
    case "change":
    case "blur": {
      const v = { ...s.values };
      const k = a.key;
      if (a.type === "change") {
        Object.assign(v, { [k]: a.value });
        if (k === "method" && a.value === "Check")
          Object.assign(v, {
            bank: "",
            number: "",
            confirm: "",
            routing: "",
            repeat: false,
            amount: "",
            frequency: "",
          });
        if (k === "repeat" && !a.value)
          Object.assign(v, { amount: "", frequency: "" });
      } else if (k === "nickname") v.nickname = v.nickname.trim();
      const all = validate(v, s.step);
      const errors = { ...s.errors };
      const seen = { ...s.seen };
      for (const field of fields[s.step - 1] ?? []) {
        if (field === k && a.type === "blur" && all[field]) seen[field] = true;
        if (!all[field]) delete errors[field];
        else if (
          seen[field] &&
          (field === k || (field === "confirm" && k === "number"))
        )
          errors[field] = all[field];
      }
      return {
        ...s,
        values: v,
        dirty: s.dirty || a.type === "change",
        errors,
        seen,
        summary: s.summary && Object.keys(errors).length > 0,
      };
    }
  }
}
