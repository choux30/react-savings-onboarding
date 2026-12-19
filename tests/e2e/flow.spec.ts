import { test, expect, type Page, type Locator } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { demo } from "../../src/validation/schemas";
import { key } from "../../src/state/autosave";
const button = (p: Page, name: string | RegExp) =>
  p.getByRole("button", { name, exact: typeof name === "string" });
const next = (p: Page) => button(p, "Continue").click();
const sample = (p: Page) => button(p, "Use sample data").click();
const open = (p: Page) => button(p, /Open account with/);
const done = (p: Page) =>
  p.getByRole("heading", { name: /demo account is open/ });
const field = (p: Page, name: RegExp) =>
  p.getByLabel(name).and(p.locator("input"));
const radio = (p: Page, name: RegExp) => p.getByRole("radio", { name });
const saved = (p: Page) => p.evaluate((key) => localStorage.getItem(key), key);
async function personal(p: Page) {
  await radio(p, /Individual/).check();
  await p.getByRole("checkbox", { name: /terms and conditions/ }).check();
  await next(p);
}
async function funding(p: Page) {
  await personal(p);
  await sample(p);
  await next(p);
}
async function review(p: Page) {
  await funding(p);
  await sample(p);
  await next(p);
}
async function consent(p: Page) {
  for (const name of [
    /electronic communications/i,
    /deposit account agreement/i,
    /privacy notice/i,
  ])
    await p.getByRole("checkbox", { name }).check();
}
async function finish(p: Page) {
  await consent(p);
  await open(p).click();
  await expect(done(p)).toBeFocused();
}
async function capture(p: Page, name: string) {
  if (process.env.CAPTURE) {
    await p.evaluate(async () => {
      await document.fonts.ready;
      window.scrollTo(0, 0);
    });
    await p.screenshot({ path: "docs/" + name + ".png", fullPage: true });
  }
}
test.beforeEach(async ({ page }) => {
  if (process.env.E2E_OFFLINE) {
    await page.route("http://cove.test/", (route) =>
      route.fulfill({ path: "dist/index.html", contentType: "text/html" }),
    );
    await page.route("http://cove.test/scenario.json", (route) =>
      route.fulfill({
        path: "dist/scenario.json",
        contentType: "application/json",
      }),
    );
  }
  await page.goto("./");
  await expect(
    page.getByRole("heading", { name: "Choose your account" }),
  ).toBeVisible();
});
test("happy path across browsers clears the draft and resets", async ({
  page: p,
}) => {
  await review(p);
  await expect.poll(() => saved(p)).toBeTruthy();
  await finish(p);
  await expect(p.getByText(/^CV-/)).toBeVisible();
  expect(await saved(p)).toBeNull();
  await button(p, "Start over").click();
  await expect(radio(p, /Individual/)).not.toBeChecked();
});
test("empty application, focusable summary and field links", async ({
  page: p,
}) => {
  await next(p);
  await expect(p.getByRole("alert")).toBeFocused();
  await capture(p, "error");
  await p.getByRole("link", { name: /Choose an account type/ }).click();
  await expect(radio(p, /Individual/)).toBeFocused();
});
for (const [label, value, message] of [
  [/Email/, "bad", /email address like/],
  [/Phone/, "247", /10-digit phone/],
  [/ZIP/, "123", /5-digit ZIP/],
  [/Date of birth/, "02/30/1990", /real calendar/],
  [/Date of birth/, "01/01/2020", /18 or older/],
] as const)
  test("personal field " + message, async ({ page: p }) => {
    await personal(p);
    await sample(p);
    await field(p, label).fill(value);
    await next(p);
    await expect(p.getByRole("link", { name: message })).toBeVisible();
  });
test("checksum rejection and correction", async ({ page: p }) => {
  await funding(p);
  await sample(p);
  const routing = field(p, /^Routing number/);
  await routing.fill("000000014");
  await next(p);
  await expect(p.getByRole("link", { name: /checksum/ })).toBeVisible();
  await routing.fill(demo.routing);
  await next(p);
  await expect(open(p)).toBeVisible();
});
test("bank account confirmation must match", async ({ page: p }) => {
  await funding(p);
  await sample(p);
  await field(p, /Confirm account number/).fill("012345");
  await next(p);
  await expect(p.getByRole("link", { name: /same account/ })).toBeVisible();
});
test("deposit minimum and account edits are checked again at review", async ({
  page: p,
}) => {
  await funding(p);
  await sample(p);
  await field(p, /Initial deposit/).fill("9");
  await next(p);
  await expect(p.getByRole("link", { name: /at least \$10/ })).toBeVisible();
  await field(p, /Initial deposit/).fill("10");
  await next(p);
  await button(p, "Edit Account type").click();
  await radio(p, /Custodial/).check();
  await button(p, "Return to review").click();
  await consent(p);
  await open(p).click();
  await expect(p.getByRole("link", { name: /at least \$25/ })).toBeVisible();
});
test("back preserves answers and the progress control goes back only", async ({
  page: p,
}) => {
  await funding(p);
  await button(p, "Back").click();
  await expect(field(p, /First name/)).toHaveValue("Avery");
  await p
    .getByRole("navigation")
    .getByRole("button", { name: /Account type/ })
    .click();
  await expect(radio(p, /Individual/)).toBeChecked();
  await expect(p.getByRole("navigation").getByRole("button")).toHaveCount(0);
});
test("edit returns directly to review", async ({ page: p }) => {
  await review(p);
  await button(p, "Edit Personal information").click();
  await field(p, /First name/).fill("Ellis");
  await button(p, "Return to review").click();
  await expect(p.getByText("Ellis Example")).toBeVisible();
});
test("draft excludes all sensitive numbers and restores with a notice", async ({
  page: p,
}) => {
  await funding(p);
  await sample(p);
  await expect.poll(() => saved(p)).toContain("Example Bank");
  const json = await saved(p);
  for (const value of [demo.tax, demo.routing, demo.number])
    expect(json).not.toContain(value);
  await p.reload();
  await expect(p.getByText(/We restored/)).toBeVisible();
  for (const label of [
    /^Account number/,
    /^Routing number/,
    /^Confirm account number/,
  ])
    await expect(field(p, label)).toHaveValue("");
  await button(p, "Back").click();
  await expect(field(p, /^Tax ID/)).toHaveValue("");
  await expect(field(p, /First name/)).toHaveValue("Avery");
});
test("clear saved draft requires confirmation", async ({ page: p }) => {
  await personal(p);
  await expect.poll(() => saved(p)).toBeTruthy();
  await button(p, "Clear saved draft").click();
  await button(p, "Clear and start over").click();
  await expect(radio(p, /Individual/)).not.toBeChecked();
  expect(await saved(p)).toBeNull();
});
for (const version of [1, 99])
  test(
    "discard " + (version === 1 ? "expired" : "incompatible") + " draft",
    async ({ page: p }) => {
      await radio(p, /Individual/).check();
      await expect.poll(() => saved(p)).toBeTruthy();
      await p.evaluate(
        ({ key, version }) => {
          const data = JSON.parse(localStorage.getItem(key)!);
          data.version = version;
          if (version === 1) data.savedAt = "2000-01-01T00:00:00.000Z";
          localStorage.setItem(key, JSON.stringify(data));
        },
        { key, version },
      );
      await p.reload();
      await expect(
        p.getByText(version === 1 ? /draft expired/ : /could not restore/),
      ).toBeVisible();
      expect(await saved(p)).toBeNull();
    },
  );
for (const outcome of ["server", "validation", "timeout"])
  test("recover from injected " + outcome, async ({ page: p }) => {
    await p.route(
      "**/scenario.json",
      (route) => route.fulfill({ json: { outcome } }),
      { times: 1 },
    );
    await review(p);
    await consent(p);
    await open(p).click();
    await expect(p.getByRole("alert")).toBeFocused();
    if (outcome === "validation") {
      await p.getByRole("link", { name: /rejected this email/ }).click();
      await expect(field(p, /Email/)).toBeFocused();
      await field(p, /Email/).fill("new@example.test");
      await button(p, "Return to review").click();
      await open(p).click();
    } else {
      await expect(p.getByRole("alert")).toContainText(
        outcome === "timeout" ? "result is unknown" : "still here",
      );
      await expect(p.getByText("Avery Example")).toBeVisible();
      await button(p, "Retry submission").click();
    }
    await expect(done(p)).toBeFocused();
  });
test("double submit sends one request with no payload", async ({ page: p }) => {
  let calls = 0;
  await p.route("**/scenario.json", (route) => {
    calls++;
    expect(route.request().postData()).toBeNull();
    return route.fulfill({ json: { outcome: "success" } });
  });
  await review(p);
  await consent(p);
  await open(p).dblclick();
  await expect(button(p, /Submitting/)).toBeDisabled();
  await expect(done(p)).toBeVisible();
  expect(calls).toBe(1);
});
test("keyboard only, including every typed personal field and check funding", async ({
  page: p,
}) => {
  async function tabTo(target: Locator) {
    for (let i = 0; i < 18; i++) {
      if (await target.evaluate((el) => el === document.activeElement)) return;
      await p.keyboard.press("Tab");
    }
    await expect(target).toBeFocused();
  }
  async function type(label: RegExp, value: string) {
    await tabTo(field(p, label));
    await p.keyboard.type(value);
  }
  const press = async (target: Locator, key = "Space") => {
    await tabTo(target);
    await p.keyboard.press(key);
  };
  const advance = async () => press(button(p, "Continue"), "Enter");
  await press(radio(p, /Individual/));
  await press(p.getByRole("checkbox"));
  await advance();
  await type(/First name/, demo.first);
  await type(/Last name/, demo.last);
  await type(/Date of birth/, "06151995");
  await type(/^Tax ID/, demo.tax);
  await type(/Email/, demo.email);
  await type(/Phone/, demo.phone);
  await type(/Street address/, demo.street);
  await type(/City/, demo.city);
  await tabTo(p.getByRole("combobox", { name: /State/ }));
  await p.keyboard.type("OR");
  await type(/ZIP/, demo.zip);
  await advance();
  await press(radio(p, /Bank transfer/), "ArrowRight");
  await expect(radio(p, /Mail a check/)).toBeChecked();
  await type(/Initial deposit/, "125");
  await advance();
  for (const el of await p.getByRole("checkbox").all()) await press(el);
  await press(open(p), "Enter");
  await expect(done(p)).toBeFocused();
});
test("focus and axe on all five steps", async ({ page: p }) => {
  for (let i = 1; i <= 5; i++) {
    const h = p.getByRole("heading", { level: 1 });
    if (i > 1) await expect(h).toBeFocused();
    if (i === 2 || i === 3) await sample(p);
    await capture(p, "step-" + i);
    const { violations } = await new AxeBuilder({ page: p }).analyze();
    expect
      .soft(
        violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
        "step " + i,
      )
      .toEqual([]);
    if (i === 1) await personal(p);
    else if (i === 2 || i === 3) await next(p);
    else if (i === 4) await finish(p);
  }
});
for (const width of [320, 390])
  test("mobile layout at " + width, async ({ page: p }) => {
    await p.setViewportSize({ width, height: 844 });
    for (let i = 1; i <= 5; i++) {
      if (i === 2 || i === 3) await sample(p);
      expect(
        await p.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
      if (i === 1) {
        await capture(p, "mobile-" + width);
        await personal(p);
      } else if (i === 2 || i === 3) await next(p);
      else if (i === 4) await finish(p);
    }
  });
test("review masks numbers, toggles announce state, recurring plan is summarized", async ({
  page: p,
}) => {
  await funding(p);
  await sample(p);
  await button(p, "Show Routing number").click();
  await expect(button(p, "Hide Routing number")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await p.getByRole("checkbox", { name: /recurring/ }).check();
  await field(p, /Recurring amount/).fill("50");
  await p.getByRole("combobox", { name: /Frequency/ }).selectOption("Weekly");
  await next(p);
  await expect(p.getByText("$50.00 · Weekly")).toBeVisible();
  for (const n of [demo.tax, demo.routing, demo.number]) {
    await expect(p.getByText("•••• " + n.slice(-4))).toBeVisible();
    await expect(p.getByText(n)).toHaveCount(0);
  }
  await finish(p);
  await expect(p.getByText(/•••• \d{4}/)).toBeVisible();
});

test("storage disabled still allows completion", async ({ page: p }) => {
  await p.addInitScript(() =>
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new Error("Unavailable");
      },
    }),
  );
  await p.reload();
  await expect(p.getByText(/Draft storage is unavailable/)).toBeVisible();
  await review(p);
  await finish(p);
});
test("disclosure and help dialogs restore focus with Escape", async ({
  page: p,
}) => {
  for (const label of ["Terms and conditions", "Need help?"]) {
    const trigger = button(p, label);
    await trigger.click();
    await expect(p.getByRole("dialog")).toBeVisible();
    await p.keyboard.press("Escape");
    await expect(trigger).toBeFocused();
  }
});
test("JavaScript disabled displays step one and a clear explanation", async ({
  browser,
  baseURL,
}) => {
  const p = await browser.newPage({ javaScriptEnabled: false, baseURL });
  if (process.env.E2E_OFFLINE)
    await p.route("http://cove.test/", (route) =>
      route.fulfill({ path: "dist/index.html", contentType: "text/html" }),
    );
  await p.goto("./");
  await expect(p.getByText(/Enable JavaScript/)).toBeVisible();
  await expect(p.getByRole("radio", { name: "Individual" })).toBeDisabled();
  await p.close();
});
