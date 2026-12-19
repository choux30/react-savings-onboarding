import { it, expect, vi } from "vitest";
import { save, key, restore } from "../../src/state/autosave";
import { demo, blank } from "../../src/validation/schemas";
import { init, reducer } from "../../src/state/formReducer";
import { submitApplication } from "../../src/api/client";
it("round trips permitted draft fields only", () => {
  save(demo, 3);
  const entry = localStorage.getItem(key)!;
  for (const k of ["tax", "routing", "number", "confirm"])
    expect(entry).not.toContain('"' + k + '"');
  expect(restore()).toMatchObject({
    restored: true,
    step: 3,
    values: {
      first: demo.first,
      tax: "",
      number: "",
      routing: "",
      confirm: "",
    },
  });
});
it("drops bad JSON and incompatible versions", () => {
  for (const text of ["{", '{"version":2}', "null"]) {
    localStorage.setItem(key, text);
    expect(restore().values).toEqual(blank);
    expect(localStorage.getItem(key)).toBeNull();
  }
});
it("expires at 24 hours", () => {
  save(demo, 2);
  const now = Date.now();
  vi.spyOn(Date, "now").mockReturnValue(now + 86400000);
  expect(restore().notice).toContain("expired");
});
it("never restores injected sensitive keys", () => {
  save(demo, 2);
  localStorage.setItem(
    key,
    localStorage
      .getItem(key)!
      .replace('"values":{', '"values":{"tax":"000001234",'),
  );
  expect(restore().restored).toBe(false);
});
it("blocks invalid advancement and then advances", () => {
  const s = reducer(init(), { type: "next" });
  expect(s.summary).toBe(true);
  expect(
    reducer({ ...s, values: { ...demo, terms: true } }, { type: "next" }).step,
  ).toBe(2);
});
it("returns from an edit directly to review", () => {
  const state = reducer(
    { ...init(), values: demo },
    { type: "go", step: 2, editing: true },
  );
  expect(reducer(state, { type: "next" }).step).toBe(4);
});
it("clears hidden transfer fields on a method change", () => {
  const state = reducer(
    { ...init(), values: demo, step: 3 },
    { type: "change", key: "method", value: "Check" },
  );
  expect(state.values).toMatchObject({
    bank: "",
    number: "",
    routing: "",
    confirm: "",
    repeat: false,
  });
});
it("clears personal details after submission", () => {
  const s = reducer(
    { ...init(), values: demo },
    { type: "status", status: "busy" },
  );
  expect(s.status).toBe("busy");
  expect(
    reducer(s, {
      type: "success",
      confirmation: { lastFour: "1234", code: "CV-TEST" },
    }),
  ).toMatchObject({ step: 5, values: { tax: "", first: "" }, status: "idle" });
});
it("reuses a confirmation for repeated submission IDs", async () => {
  const fetch = vi
    .spyOn(globalThis, "fetch")
    .mockResolvedValue(Response.json({ outcome: "success" }));
  const payload = { submissionId: "same", values: demo };
  const first = await submitApplication(payload);
  expect(first.ok).toBe(true);
  expect(await submitApplication(payload)).toEqual(first);
  expect(fetch).toHaveBeenCalledTimes(1);
});
