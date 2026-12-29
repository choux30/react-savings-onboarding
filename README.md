# Cove Savings

[![GitHub Actions](https://github.com/choux30/react-savings-onboarding/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/choux30/react-savings-onboarding/actions/workflows/ci.yml)

A five-step React and TypeScript application for practicing account opening with a keyboard, a mouse or a touch screen. The demo accepts fictional information only. It cannot create accounts, verify an identity, move money or contact an applicant.

**[Live demo](https://onboarding.kaseymerschoff.com/)** · 44 passing unit and component tests · 28 passing Chromium scenarios · 1 passing Firefox repeat · 0 axe violations on each of 5 screens.

[Read the test record](docs/verification.txt) · [Run locally](#run-locally) · [Try the failure scenarios](#recovery-scenarios)

![Account selection with three choices and a five-step progress indicator](docs/step-1.png)

## Try it in two minutes

1. Pick **Individual** or **Custodial**. Check the demo terms and continue. The optional nickname and goal can stay blank.
2. Click **Use sample data** on Personal information. Continue and do the same on Funding. You can also test mailing a fictional check.
3. Review the masked numbers and edit a field. Continue to return directly to Review. Accept the three simulated disclosures and submit.
4. The receipt contains an invented account suffix and a confirmation code. Choose **Start over** to begin again.

The fictional Individual account offers 4.25% APY with a $10 minimum. Custodial offers 3.85% with a $25 minimum. Recurring transfers apply to the bank transfer option. Joint accounts and debit card funding are intentionally disabled in this version.

## Accessibility evidence

The first failed Continue moves focus to a linked summary. Each link focuses its input. Once a field has shown an error, editing it updates the message. New screens receive heading focus. Shared field components connect hint text, labels and errors. Native radio controls support arrow keys. The dialogs support Escape and restore focus. The CSS includes reduced motion and forced color rules.

| Screen | Automated axe violations | Screenshot |
| --- | ---: | --- |
| Account type | 0 | [View](docs/step-1.png) |
| Personal information | 0 | [View](docs/step-2.png) |
| Funding | 0 | [View](docs/step-3.png) |
| Review | 0 | [View](docs/step-4.png) |
| Confirmation | 0 | [View](docs/step-5.png) |

[Linked error summary](docs/error.png) · [390 px mobile view](docs/mobile-390.png) · [320 px mobile view](docs/mobile-320.png)

Playwright completed the keyboard path using Tab, Space, arrow keys, text entry and Enter. It also confirmed no horizontal overflow on each step at both mobile widths. The browser scans use axe with default rules. The jsdom component scan omits color contrast because it lacks a layout engine. These checks cover specific states. They cannot certify WCAG conformance, spoken announcements or ease of use. Manual VoiceOver, physical iPhone, forced colors and 200% browser zoom checks are pending.

## Recovery scenarios

| Situation | How to try it | Result |
| --- | --- | --- |
| Missing or incorrect fields | Continue before choosing an account | Focus moves to an error summary. Previous answers stay in place. |
| Rejected email | Enter `reject@example.test` and submit | Personal information opens with an email error. Correct it and return to review. |
| Bank details | Change the last digit of the sample routing number | A checksum message helps correct the routing number. |
| Changed minimum | Review a $10 deposit and change Individual to Custodial | Full validation routes the next submission back to Funding. |
| Temporary server error | Use Individual with a $13.13 opening deposit | The first request fails. Retrying the unchanged submission succeeds. |
| Lost response | Open the app with `?timeout=1` and complete the flow | The client reports an unknown outcome. Retry recovers the same receipt in memory. |
| Repeated clicks | Double-click the final submit button | A synchronous guard blocks a second call while the form is disabled. |
| Reload | Reload after entering sample bank details | A notice identifies the saved time. Enter the sensitive numbers again. |
| Expired or corrupt draft | Run the seeded Playwright or Vitest cases | The app discards it, explains the reset and starts at step one. |
| Storage unavailable | Block local storage in a test session | A warning appears. The application still works in memory. |
| JavaScript disabled | Disable scripting and reload | A disabled preview of step one explains how to continue. |

Use one failure trigger at a time. The validation trigger has priority over timeout, followed by the deposit trigger.

## Decisions and tradeoffs

| Decision | Reason | Tradeoff |
| --- | --- | --- |
| Zod schemas and strict TypeScript | Parse unknown inputs, infer value types and repeat all checks before submission | The schema library adds bundle weight. The mapping layer must preserve the first actionable error per field. |
| Typed reducer | Express edit, return, retry, success and reset in one place | Each transition needs an explicit action and test. |
| Currency as integer cents | Compare limits without decimal rounding artifacts | The parser expects US currency formatting. |
| Expiring local drafts | Recover progress with no server account | The applicant must re-enter sensitive numbers after each reload. |
| Deterministic mock | Reproduce a failure on demand with an 800 ms simulated response | The memory cache lasts only for this page session. A real service would need durable idempotency. |
| Route interception | Test server, timeout and validation outcomes independently of the demo triggers | The intercepted resource is static JSON. The mock cannot demonstrate backend correctness. |

The routing validator applies the repeating 3, 7, 1 weights and requires the sum to be divisible by ten. It rejects all zeros. This validates the checksum only. The date validator compares calendar birthdays and treats March 1 as the anniversary of February 29 in a non-leap year.

## Draft privacy

Use synthetic data even when working locally. The application debounces writes by 500 ms and flushes unsaved edits on page hide. The version 1 envelope under `cove.application` contains the step, saved time and permitted values. Tax ID, routing number, account number and its confirmation are omitted. Review masks these identifiers. Success and explicit clearing remove the draft.

Names, addresses, contact details, date of birth and deposit choices can remain in browser storage. Scripts on the same origin can read them. Expiry is checked at load after 24 hours, so an unopened browser may retain stale data until the next visit. Clear the draft on a shared device. The app does not log form values. The mock only fetches a same-origin scenario file with no submitted fields. The sample routing number is a checksum fixture and must never be used for a real transaction.

## Run locally

Use Node 24.24.0 and npm. In the project folder run the following commands.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. In a second Terminal window, from the same folder, run the checks.

```sh
npm run typecheck
npm run lint
npm test
npm run build
npx playwright install chromium firefox
npm run test:e2e
```

Playwright starts the production preview automatically. On a fresh Linux runner, use `npx playwright install --with-deps chromium firefox`. Set `CAPTURE=1` to regenerate the screenshots. The local verification run used `E2E_OFFLINE=1` to serve the compiled HTML and JSON from Playwright routes, with a separate Chromium executable supplied via `CHROMIUM_PATH`. This tests the production files without a running HTTP server. CI uses the ordinary Vite preview and uploads a Playwright report on failure.

For static hosting, build with `npm run build` and publish the whole `dist` directory. Preserve the bundled license notices. All application code, styles, icons and fonts are bundled in index.html. The mock reads scenario.json when hosted. Opening a local copy of index.html directly uses the built-in scenario instead. Storage availability for local files varies by browser.

## Next steps

Review the flow with a screen reader user. Consider an additional locale, a separate joint holder screen and a mock service worker before expanding the scope to document uploads.
