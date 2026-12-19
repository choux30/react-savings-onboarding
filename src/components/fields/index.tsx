import {
  useState,
  createContext,
  useContext,
  type ReactNode,
  type Dispatch,
} from "react";
import {
  Eye,
  EyeOff,
  ChevronDown,
  CircleAlert,
  type LucideIcon,
} from "lucide-react";
import type { Action, State } from "../../state/formReducer";
import type { Field } from "../../validation/schemas";
export const FormContext = createContext<{
  state: State;
  dispatch: Dispatch<Action>;
  show: (title: string) => void;
} | null>(null);
export function useForm() {
  const value = useContext(FormContext);
  if (!value) throw Error("Missing form provider");
  return value;
}
type Props = { id: Field; label: string; optional?: boolean; hint?: string };
function useField({ id, hint, optional }: Props) {
  const { state, dispatch } = useForm();
  const error = state.errors[id];
  const described =
    [hint ? id + "-hint" : "", error ? id + "-error" : ""]
      .filter(Boolean)
      .join(" ") || undefined;
  return {
    value: state.values[id],
    change: (value: string | boolean) =>
      dispatch({ type: "change", key: id, value }),
    attrs: {
      id,
      "aria-required": !optional,
      "aria-invalid": Boolean(error),
      "aria-describedby": described,
      onBlur: () => dispatch({ type: "blur", key: id }),
    },
    notes: (
      <>
        {hint && <small id={id + "-hint"}>{hint}</small>}
        {error && (
          <small className="error" id={id + "-error"}>
            <CircleAlert size={16} aria-hidden />
            {error}
          </small>
        )}
      </>
    ),
  };
}
function Marker({ optional }: { optional?: boolean }) {
  return (
    <span className={optional ? "optional" : "sr"}>
      {" "}
      ({optional ? "optional" : "required"})
    </span>
  );
}
export function phoneFormat(v: string) {
  return v.length <= 3
    ? v
    : v.length <= 6
      ? "(" + v.slice(0, 3) + ") " + v.slice(3)
      : "(" + v.slice(0, 3) + ") " + v.slice(3, 6) + "-" + v.slice(6);
}
export function TextField(
  p: Props & {
    type?: "tel" | "email" | "text";
    placeholder?: string;
    secret?: boolean;
    currency?: boolean;
    numeric?: boolean;
  },
) {
  const { value, attrs, change, notes } = useField(p);
  const [visible, set] = useState(false);
  const { id, secret, currency, label } = p;
  function update(v: string) {
    if (id === "zip" && /^\d{6,9}$/.test(v))
      v = v.slice(0, 5) + "-" + v.slice(5);
    if (id === "phone") v = v.replace(/[^0-9]/g, "");
    if (
      id === "birth" &&
      /^\d{3,8}$/.test(v.replaceAll("/", "")) &&
      !/^\d{1}\/|^\d{2}\/\d\//.test(v) &&
      !v.endsWith("/")
    ) {
      const digits = v.replaceAll("/", "");
      v =
        digits.slice(0, 2) +
        "/" +
        digits.slice(2, 4) +
        (digits.length > 4 ? "/" + digits.slice(4) : "");
    }
    change(v);
  }
  return (
    <div className="field">
      <label htmlFor={id}>
        {label}
        <Marker optional={p.optional} />
      </label>
      <div className={"input " + (currency ? "cash" : "")}>
        {currency && <span aria-hidden>$</span>}
        <input
          {...attrs}
          type={secret && !visible ? "password" : (p.type ?? "text")}
          autoComplete={secret ? "new-password" : "off"}
          spellCheck={false}
          inputMode={
            currency ? "decimal" : secret || p.numeric ? "numeric" : undefined
          }
          value={id === "phone" ? phoneFormat(String(value)) : String(value)}
          placeholder={p.placeholder}
          onChange={(e) => update(e.target.value)}
        />
        {secret && (
          <button
            className="eye"
            type="button"
            aria-label={(visible ? "Hide " : "Show ") + label}
            aria-pressed={visible}
            onClick={() => set(!visible)}
          >
            {visible ? <EyeOff size={19} /> : <Eye size={19} />}
          </button>
        )}
      </div>
      {notes}
    </div>
  );
}
export function CurrencyField(p: Props) {
  return <TextField {...p} currency placeholder="0.00" />;
}
export function SelectField(p: Props & { options: string[] }) {
  const { value, attrs, change, notes } = useField(p);
  return (
    <div className="field">
      <label htmlFor={p.id}>
        {p.label}
        <Marker optional={p.optional} />
      </label>
      <div className="input">
        <select
          {...attrs}
          value={String(value)}
          onChange={(e) => change(e.target.value)}
        >
          <option value="">Select</option>
          {p.options.map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
        <ChevronDown size={18} aria-hidden />
      </div>
      {notes}
    </div>
  );
}
export type Option = {
  value: string;
  name?: string;
  description: string;
  icon: LucideIcon;
  disabled?: boolean;
};
export function RadioGroup(p: Props & { options: Option[] }) {
  const { value, attrs, change, notes } = useField(p);
  return (
    <fieldset className="options">
      <legend className="sr">{p.label} (required)</legend>
      <div className="cards">
        {p.options.map(
          ({ value: v, name, icon: Icon, description, disabled }, i) => {
            const id = i === 0 ? p.id : p.id + i;
            return (
              <label
                key={v}
                htmlFor={id}
                className={
                  "card " +
                  (disabled ? "disabled" : value === v ? "selected" : "")
                }
              >
                <input
                  {...attrs}
                  id={id}
                  name={p.id}
                  type="radio"
                  checked={value === v}
                  disabled={disabled}
                  value={v}
                  onChange={() => change(v)}
                />
                <span className="icon">
                  <Icon size={27} strokeWidth={1.8} aria-hidden />
                </span>
                <span className="cardText">
                  <strong>{name ?? v}</strong>
                  <span>{description}</span>
                  {disabled && <em>Coming soon</em>}
                </span>
              </label>
            );
          },
        )}
      </div>
      {notes}
    </fieldset>
  );
}
export function CheckboxField(p: Props & { children?: ReactNode }) {
  const { value, attrs, change, notes } = useField(p);
  const disclosure: string | undefined = (
    {
      terms: "terms and conditions",
      electronic: "electronic communications",
      agreement: "deposit account agreement",
      privacy: "privacy notice",
      repeat: "",
    } as Partial<Record<Field, string>>
  )[p.id];
  return (
    <div className="check">
      <div>
        <label htmlFor={p.id}>
          <input
            type="checkbox"
            {...attrs}
            checked={Boolean(value)}
            onChange={(e) => change(e.target.checked)}
          />
          <span>
            {p.label}
            {disclosure && <span className="sr"> {disclosure}</span>}
            <Marker optional={p.optional} />
          </span>
        </label>
        {p.children}
      </div>
      {notes}
    </div>
  );
}
export function Disclosure({ title }: { title: string }) {
  const { show } = useForm();
  return (
    <button type="button" className="textlink" onClick={() => show(title)}>
      {title}
    </button>
  );
}
