import {
  useForm,
  CheckboxField,
  Disclosure,
  phoneFormat,
} from "../components/fields";
import { money, product, type Step } from "../validation/schemas";
import { Pencil } from "lucide-react";
const mask = (value: string) =>
  value ? "•••• " + value.slice(-4) : "Re-enter to submit";
function Group({
  step,
  title,
  rows,
}: {
  step: Step;
  title: string;
  rows: Record<string, string>;
}) {
  const { dispatch } = useForm();
  return (
    <section className="group">
      <div>
        <h2>{title}</h2>
        <button
          type="button"
          aria-label={"Edit " + title}
          onClick={() => dispatch({ type: "go", step, editing: true })}
        >
          <Pencil size={15} aria-hidden />
          Edit
        </button>
      </div>
      <dl>
        {Object.entries(rows)
          .filter(([, v]) => v)
          .map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
      </dl>
    </section>
  );
}
export function ReviewStep() {
  const {
    state: { values: v },
  } = useForm();
  return (
    <>
      <Group
        step={1}
        title="Account type"
        rows={{
          Account: v.account + " · " + product(v.account).apy + " APY",
          Nickname: v.nickname,
          "Monthly goal": v.goal ? money(v.goal) : "",
        }}
      />
      <Group
        step={2}
        title="Personal information"
        rows={{
          Name: v.first + " " + v.last,
          "Date of birth": v.birth,
          Email: v.email,
          Phone: phoneFormat(v.phone),
          Address: v.street + ", " + v.city + ", " + v.state + " " + v.zip,
          "Tax ID": mask(v.tax),
        }}
      />
      <Group
        step={3}
        title="Funding"
        rows={{
          Method:
            v.method === "Check" ? "Mail a check" : "External bank transfer",
          Bank: v.bank,
          "Routing number": v.method === "Transfer" ? mask(v.routing) : "",
          "Account number": v.method === "Transfer" ? mask(v.number) : "",
          "Initial deposit": money(v.deposit),
          Recurring: v.repeat ? money(v.amount) + " · " + v.frequency : "",
        }}
      />
      <h2>Disclosures</h2>
      <CheckboxField id="electronic" label="I consent to">
        <Disclosure title="Electronic communications" />
      </CheckboxField>
      <CheckboxField id="agreement" label="I accept the">
        <Disclosure title="Deposit account agreement" />
      </CheckboxField>
      <CheckboxField id="privacy" label="I acknowledge the">
        <Disclosure title="Privacy notice" />
      </CheckboxField>
    </>
  );
}
