import { useForm } from "../components/fields";
import { CircleCheck } from "lucide-react";
export function ConfirmationStep() {
  const {
    state: { confirmation, values },
    dispatch,
  } = useForm();
  return (
    <>
      <section className="receipt">
        <CircleCheck size={34} aria-hidden />
        <div>
          Demo account <b>•••• {confirmation?.lastFour}</b>
        </div>
        <div>
          Confirmation code <b>{confirmation?.code}</b>
        </div>
      </section>
      <h2>What happens next</h2>
      <ol className="timeline">
        <li>
          <b>Verification</b>
          <p>In this simulation, the application is verified immediately.</p>
        </li>
        <li>
          <b>Initial deposit</b>
          <p>
            {values.method === "Check"
              ? "Allow 5 to 7 business days for a mailed check in this example. Please do not send a check."
              : "The simulated transfer takes 1 to 3 business days."}
          </p>
        </li>
        <li>
          <b>Card delivery</b>
          <p>
            In this example, a card would arrive in 7 to 10 business days.
            Nothing will be mailed.
          </p>
        </li>
      </ol>
      <button
        className="primary"
        type="button"
        onClick={() => dispatch({ type: "reset" })}
      >
        Start over
      </button>
    </>
  );
}
