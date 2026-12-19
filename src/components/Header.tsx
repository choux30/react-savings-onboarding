import { FlaskConical, CircleHelp, X } from "lucide-react";
import { useForm } from "./fields";
export function Header() {
  const { show } = useForm();
  return (
    <header>
      <div className="mast">
        <div className="brand">
          <svg aria-hidden width="40" height="40" viewBox="0 0 40 40">
            <circle cx="20" cy="20" r="19" fill="#067269" />
            <circle cx="25" cy="12" r="5" fill="#ffd18b" />
            <path
              d="M1 18 Q10 11 20 18 T39 18 V25Q30 32 20 25T1 25Z"
              fill="#a4e2ce"
            />
            <path
              d="M1 20 Q10 13 20 20 T39 20 M3 28 Q10 22 20 28 T37 28"
              stroke="white"
              strokeWidth="2.5"
              fill="none"
            />
          </svg>
          Cove
        </div>
        <button type="button" onClick={() => show("Need help?")}>
          <CircleHelp size={19} aria-hidden />
          Need help?
        </button>
      </div>
      <div className="demo">
        <FlaskConical size={17} aria-hidden />
        <span>
          <strong>Demo mode</strong>
          <span className="dot">·</span>Use fictional information only. No real
          accounts will be opened.
        </span>
      </div>
    </header>
  );
}
const copy: Record<string, string> = {
  "Need help?":
    "Choose Individual or Custodial and accept the demo terms. On the personal information and funding steps, select “Use sample data” to fill in fictional details. Choose “Mail a check” to skip bank details. You can edit your answers on the review screen.",
  "Terms and conditions":
    "Cove is a practice application. Rates, account types and timelines are fictional. You agree to use made-up details only. This demo cannot open a bank account or transfer money.",
  "Electronic communications":
    "In this simulation, you agree to receive statements and account notices electronically. No emails, messages or documents will be sent.",
  "Deposit account agreement":
    "The simulated individual account has a $10 minimum opening deposit and 4.25% annual percentage yield. The custodial account has a $25 minimum and 3.85% annual percentage yield. No interest is earned and no money moves.",
  "Privacy notice":
    "This demo stores draft details in this browser for up to 24 hours between edits. It excludes the tax ID, routing number and both account number fields. Form values stay in this browser. Clear your draft on a shared device.",
  "Clear saved draft?":
    "This removes your draft from this browser and starts a new application. You will lose the information you entered.",
};
export function Info({
  title,
  clear,
  close,
}: {
  title: string;
  clear: () => void;
  close: () => void;
}) {
  return (
    <dialog
      aria-labelledby="modal-title"
      ref={(node) => {
        if (node && !node.open) node.showModal();
      }}
      onClose={close}
    >
      <div className="modalhead">
        <h2 id="modal-title">{title}</h2>
        <button
          type="button"
          aria-label="Close"
          onClick={(e) => e.currentTarget.closest("dialog")?.close()}
        >
          <X size={21} aria-hidden />
        </button>
      </div>
      <p>{copy[title]}</p>
      {title === "Need help?" && (
        <p>
          Drafts expire after 24 hours. For your security, sensitive numbers are
          never saved in your draft. You’ll need to enter them again after
          reloading.
        </p>
      )}
      {title === "Clear saved draft?" ? (
        <button
          type="button"
          className="primary"
          onClick={() => {
            close();
            clear();
          }}
        >
          Clear and start over
        </button>
      ) : (
        <button
          className="primary"
          type="button"
          onClick={(e) => e.currentTarget.closest("dialog")?.close()}
        >
          Got it
        </button>
      )}
    </dialog>
  );
}
