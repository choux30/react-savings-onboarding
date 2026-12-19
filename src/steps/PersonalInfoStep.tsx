import { useForm, TextField, SelectField } from "../components/fields";
import { states } from "../validation/schemas";
import { WandSparkles } from "lucide-react";
export function Sample() {
  const { dispatch } = useForm();
  return (
    <button
      type="button"
      className="sample"
      onClick={() => dispatch({ type: "sample" })}
    >
      <WandSparkles size={17} aria-hidden />
      Use sample data
    </button>
  );
}
export function PersonalInfoStep() {
  return (
    <>
      <Sample />
      <div className="grid">
        <TextField id="first" label="First name" />
        <TextField id="last" label="Last name" />
        <TextField
          id="birth"
          label="Date of birth"
          numeric
          placeholder="MM/DD/YYYY"
          hint="MM/DD/YYYY. Applicants must be 18 or older."
        />
        <TextField
          id="tax"
          label="Tax ID"
          secret
          hint="Use a fake 9-digit number for this demo."
        />
        <TextField id="email" type="email" label="Email" />
        <TextField
          id="phone"
          type="tel"
          label="Phone"
          placeholder="(202) 555-0142"
        />
        <div className="full">
          <TextField id="street" label="Street address" />
        </div>
        <TextField id="city" label="City" />
        <div className="grid small">
          <SelectField id="state" label="State" options={states} />
          <TextField id="zip" label="ZIP code" numeric />
        </div>
      </div>
    </>
  );
}
