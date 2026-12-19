import { Check } from "lucide-react";
import { useForm } from "./fields";
import { Coast } from "./Coast";
import type { Step } from "../validation/schemas";
export const labels = [
  "Account type",
  "Personal information",
  "Funding",
  "Review",
  "Confirmation",
];
export function ProgressIndicator() {
  const { state, dispatch } = useForm();
  return (
    <nav aria-label="Application progress" className="progress">
      <div className="overline">Your progress</div>
      <ol>
        {labels.map((label, i) => {
          const step = (i + 1) as Step;
          const done = step < state.step,
            active = step === state.step;
          const inner = (
            <>
              <span className="num" aria-hidden>
                {done ? <Check size={18} strokeWidth={2.6} /> : step}
              </span>
              <span className="sr">Step {step} of 5. </span>
              <span className="stepname">{label}</span>
            </>
          );
          return (
            <li
              key={label}
              className={active ? "active" : done ? "done" : ""}
              aria-current={active ? "step" : undefined}
            >
              {done && state.step !== 5 ? (
                <button
                  type="button"
                  disabled={state.status === "busy"}
                  onClick={() =>
                    dispatch({ type: "go", step, editing: state.step === 4 })
                  }
                >
                  {inner}
                </button>
              ) : (
                <div>{inner}</div>
              )}
            </li>
          );
        })}
      </ol>
      <Coast />
    </nav>
  );
}
