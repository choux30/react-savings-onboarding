import { z } from "zod";
import { cents } from "../validation/schemas";
import type { Payload, Result, Confirmation } from "./types";
const accepted = new Map<string, Confirmation>();
const failedOnce = new Set<string>();
const scenario = z.object({
  outcome: z.enum(["default", "success", "server", "validation", "timeout"]),
});
export const makeId = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (n) =>
    n.toString(16).padStart(2, "0"),
  ).join("");
// Fetch only a canned outcome. No form value or submission ID leaves memory.
async function outcome() {
  if (location.protocol === "file:") return "default";
  const response = await fetch("./scenario.json", {
    cache: "no-store",
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error("Unavailable");
  const body: unknown = await response.json();
  return scenario.parse(body).outcome;
}
export async function submitApplication({
  submissionId: id,
  values: v,
}: Payload): Promise<Result> {
  const existing = accepted.get(id);
  if (existing) return { ok: true, confirmation: existing };
  let mode;
  try {
    [mode] = await Promise.all([
      outcome(),
      new Promise((resolve) => setTimeout(resolve, 800)),
    ]);
  } catch (err) {
    return {
      ok: false,
      kind:
        err instanceof DOMException && err.name === "TimeoutError"
          ? "timeout"
          : "server",
    };
  }
  if (mode === "default") {
    if (v.email.toLowerCase().includes("reject")) mode = "validation";
    else if (!failedOnce.has(id)) {
      if (new URLSearchParams(location.search).has("timeout")) mode = "timeout";
      else if (cents(v.deposit) === 1313) mode = "server";
    }
  }
  if (mode === "validation")
    return {
      ok: false,
      kind: "validation",
      fieldErrors: {
        email: "The demo rejected this email. Use avery@example.test instead.",
      },
    };
  if (mode === "server") {
    failedOnce.add(id);
    return { ok: false, kind: "server" };
  }
  const confirmation = accepted.get(id) ?? {
    code: "CV-" + makeId().slice(0, 8).toUpperCase(),
    lastFour: String(
      1000 + (crypto.getRandomValues(new Uint32Array(1))[0]! % 9000),
    ),
  };
  accepted.set(id, confirmation);
  // Simulate a lost response after acceptance. A retry recovers the same receipt.
  if (mode === "timeout") return { ok: false, kind: "timeout" };
  return { ok: true, confirmation };
}
