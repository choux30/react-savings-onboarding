import type { Values } from "../validation/schemas";
import type { Errors } from "../validation/errorMapping";
export type Confirmation = { code: string; lastFour: string };
export type Payload = { submissionId: string; values: Values };
export type Result =
  | { ok: true; confirmation: Confirmation }
  | { ok: false; kind: "validation"; fieldErrors: Errors }
  | { ok: false; kind: "server" | "timeout" };
