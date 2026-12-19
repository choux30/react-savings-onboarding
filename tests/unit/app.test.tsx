import { it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import App from "../../src/App";
it("links the summary to inputs and moves focus", async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Continue" }));
  expect(screen.getByRole("alert")).toHaveFocus();
  await user.click(
    screen.getByRole("link", { name: "Choose an account type." }),
  );
  expect(screen.getByRole("radio", { name: /Individual/ })).toHaveFocus();
});
it("associates the invalid field with its message only after blur", async () => {
  const user = userEvent.setup();
  render(<App />);
  const goal = screen.getByRole("textbox", { name: /Monthly savings goal/ });
  await user.type(goal, "0");
  expect(goal).toHaveAttribute("aria-invalid", "false");
  await user.tab();
  expect(goal).toHaveAttribute("aria-invalid", "true");
  expect(goal).toHaveAccessibleDescription(/greater than/);
  await user.type(goal, "1");
  expect(goal).toHaveAttribute("aria-invalid", "false");
});
it("updates rates based on deliberate selection", async () => {
  const user = userEvent.setup();
  render(<App />);
  expect(screen.queryByText(/APY/)).toBeNull();
  await user.click(screen.getByRole("radio", { name: /Individual/ }));
  expect(screen.getByText("4.25%")).toBeVisible();
  await user.click(screen.getByRole("radio", { name: /Custodial/ }));
  expect(screen.getByText("3.85%")).toBeVisible();
});
it("checks rendered semantics in jsdom with axe", async () => {
  const { container } = render(<App />);
  const report = await axe.run(container, {
    rules: { "color-contrast": { enabled: false } },
  });
  expect(report.violations.map((v) => v.id)).toEqual([]);
});
