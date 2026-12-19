import {
  useEffect,
  useLayoutEffect,
  useState,
  useReducer,
  useRef,
  type FormEvent,
} from "react";
import { CloudCheck, LockKeyhole, LoaderCircle } from "lucide-react";
import { FormContext } from "./components/fields";
import { ErrorSummary } from "./components/ErrorSummary";
import { DraftBanner } from "./components/DraftBanner";
import { ProgressIndicator, labels } from "./components/ProgressIndicator";
import { Header, Info } from "./components/Header";
import { AccountTypeStep } from "./steps/AccountTypeStep";
import { PersonalInfoStep } from "./steps/PersonalInfoStep";
import { FundingStep } from "./steps/FundingStep";
import { ReviewStep } from "./steps/ReviewStep";
import { ConfirmationStep } from "./steps/ConfirmationStep";
import { reducer, init } from "./state/formReducer";
import { save, key, unavailable } from "./state/autosave";
import { applicationSchema, money } from "./validation/schemas";
import { errorsOf } from "./validation/errorMapping";
import { makeId, submitApplication } from "./api/client";
const screens = [
  {
    title: "Choose your account",
    intro: "Select a savings account and accept the terms. Both are required.",
    Body: AccountTypeStep,
  },
  {
    title: "Personal information",
    intro: "Use fictional details only. All fields are required.",
    Body: PersonalInfoStep,
  },
  {
    title: "Fund your account",
    intro:
      "Choose how you’d like to make your initial deposit. All fields are required unless marked optional.",
    Body: FundingStep,
  },
  {
    title: "Review your application",
    intro: "Check your details and accept all three required disclosures.",
    Body: ReviewStep,
  },
  {
    title: "Your demo account is open",
    intro:
      "You completed the application. No real account was opened or money moved.",
    Body: ConfirmationStep,
  },
];
export default function App() {
  const [state, send] = useReducer(reducer, undefined, init);
  const { step, values, status, focus, dirty, summary } = state;
  const { title, intro, Body } = screens[step - 1]!;
  const [modal, show] = useState("");
  const [warning, warn] = useState("");
  const [saved, setSaved] = useState(state.restored);
  const id = useRef("");
  const inFlight = useRef(false);
  const busy = status === "busy",
    failed = status === "server" || status === "timeout";
  function clearStorage() {
    try {
      localStorage.removeItem(key);
      warn("");
    } catch {
      warn(unavailable);
    }
    setSaved(false);
  }
  const dispatch: typeof send = (action) => {
    if (inFlight.current) return;
    if (action.type === "reset") {
      clearStorage();
      id.current = "";
    }
    if (action.type === "sample" || action.type === "change") {
      id.current = "";
      setSaved(false);
    }
    send(action);
  };
  useEffect(() => {
    if (!dirty || step === 5) return;
    // Flush an unsaved edit on reload, but never rewrite an already saved draft.
    let pending = true;
    const write = () => {
      if (!pending) return;
      pending = false;
      try {
        save(values, step);
        setSaved(true);
      } catch {
        warn(unavailable);
      }
    };
    const timer = window.setTimeout(write, 500);
    window.addEventListener("pagehide", write);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("pagehide", write);
    };
  }, [step, values, dirty]);
  useLayoutEffect(() => {
    document.title = labels[step - 1] + " | Cove Savings";
    if (!focus || busy) return;
    const summary = !!document.getElementById("summary");
    const target = document.getElementById(
      failed ? "retry" : summary ? "summary" : "title",
    );
    target?.focus({ preventScroll: true });
    if (
      target &&
      (target.getBoundingClientRect().top < 0 ||
        target.getBoundingClientRect().bottom > window.innerHeight ||
        (!failed && !summary))
    )
      target.scrollIntoView({ block: "start" });
  }, [focus, step, busy, failed]); // Summary changes during typing should not steal focus.
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (inFlight.current || step === 5) return;
    if (step < 4) {
      dispatch({ type: "next" });
      return;
    }
    const result = applicationSchema(values.account).safeParse(values);
    if (!result.success) {
      send({ type: "invalid", errors: errorsOf(result.error) });
      return;
    }
    id.current ||= makeId();
    inFlight.current = true;
    send({ type: "status", status: "busy" });
    try {
      const response = await submitApplication({
        submissionId: id.current,
        values: result.data,
      });
      if (response.ok) {
        clearStorage();
        id.current = "";
        send({ type: "success", confirmation: response.confirmation });
      } else if (response.kind === "validation")
        send({ type: "invalid", errors: response.fieldErrors });
      else send({ type: "status", status: response.kind });
    } catch {
      send({ type: "status", status: "server" });
    } finally {
      inFlight.current = false;
    }
  }
  const ask = () => show("Clear saved draft?");
  return (
    <FormContext.Provider value={{ state, dispatch, show }}>
      <Header />
      <main>
        <ProgressIndicator />
        <div className="content">
          <div className="overline">
            Step {step} of 5<span className="sr">. {labels[step - 1]}</span>
          </div>
          <h1 id="title" tabIndex={-1}>
            {title}
          </h1>
          <p className="intro">{intro}</p>
          <DraftBanner warning={warning} clear={ask} />
          {summary && <ErrorSummary errors={state.errors} />}
          {failed && (
            <div
              className="notice problem"
              id="retry"
              tabIndex={-1}
              role="alert"
            >
              <strong>
                {status === "server"
                  ? "We couldn’t submit your application."
                  : "We didn’t receive a confirmation in time."}
              </strong>
              {status === "server"
                ? "Your information is still here. Try submitting again."
                : "The result is unknown. Retry safely with the same submission ID."}
            </div>
          )}
          <form
            noValidate
            autoComplete="off"
            onSubmit={submit}
            aria-busy={busy}
          >
            <fieldset disabled={busy} className="body" key={step}>
              <legend className="sr">{labels[step - 1]}</legend>
              <Body />
              {step !== 5 && (
                <>
                  <div className={"actions " + (step === 4 ? "review" : "")}>
                    {step === 1 ? (
                      <button type="button" className="clear" onClick={ask}>
                        Clear saved draft
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          dispatch({
                            type: "go",
                            step: (step - 1) as 1 | 2 | 3,
                          })
                        }
                      >
                        Back
                      </button>
                    )}
                    {/* Validate the whole step on submit. A blur error could move this button before click. */}
                    <button
                      className="primary"
                      type="submit"
                      onMouseDown={(event) => event.preventDefault()}
                    >
                      {busy ? (
                        <>
                          <LoaderCircle
                            size={19}
                            className="spin"
                            aria-hidden
                          />
                          Submitting…
                        </>
                      ) : failed ? (
                        "Retry submission"
                      ) : step === 4 ? (
                        "Open account with " +
                        money(values.deposit) +
                        " initial deposit"
                      ) : state.editing ? (
                        "Return to review"
                      ) : (
                        "Continue"
                      )}
                    </button>
                  </div>
                  <div className="save">
                    {saved ? (
                      <CloudCheck size={16} aria-hidden />
                    ) : (
                      <LockKeyhole size={15} aria-hidden />
                    )}
                    <span>
                      {warning
                        ? "Autosave unavailable"
                        : saved
                          ? "Draft saved on this device"
                          : "Your draft saves automatically on this device"}
                    </span>
                    {step !== 1 && (
                      <button type="button" className="clear" onClick={ask}>
                        Clear saved draft
                      </button>
                    )}
                  </div>
                  {(step === 2 || step === 3) && (
                    <p className="privacy">
                      For your security, sensitive numbers are never saved in
                      your draft.
                    </p>
                  )}
                </>
              )}
            </fieldset>
          </form>
        </div>
      </main>
      <div className="sr" role="status" aria-live="polite">
        {busy
          ? "Submitting application"
          : step === 5
            ? "Demo application confirmed."
            : ""}
      </div>
      {modal && (
        <Info
          title={modal}
          close={() => show("")}
          clear={() => dispatch({ type: "reset" })}
        />
      )}
    </FormContext.Provider>
  );
}
