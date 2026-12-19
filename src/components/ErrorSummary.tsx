import type { Errors } from "../validation/errorMapping";
import { CircleAlert } from "lucide-react";
export function ErrorSummary({ errors }: { errors: Errors }) {
  return (
    <div id="summary" className="notice problem" role="alert" tabIndex={-1}>
      <strong>
        <CircleAlert size={19} aria-hidden />
        Check the following fields
      </strong>
      <ul>
        {Object.entries(errors).map(([key, message]) => (
          <li key={key}>
            <a
              href={"#" + key}
              onClick={(e) => {
                e.preventDefault();
                document.getElementById(key)?.focus();
              }}
            >
              {message}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
