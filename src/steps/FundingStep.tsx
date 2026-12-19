import { Landmark, CreditCard, Mail } from "lucide-react";
import {
  useForm,
  RadioGroup,
  TextField,
  SelectField,
  CurrencyField,
  CheckboxField,
} from "../components/fields";
import { product, frequencies } from "../validation/schemas";
import { Sample } from "./PersonalInfoStep";
export function FundingStep() {
  const {
    state: { values: v },
  } = useForm();
  return (
    <>
      <Sample />
      <RadioGroup
        id="method"
        label="Funding method"
        options={[
          {
            value: "Transfer",
            name: "Bank transfer",
            description: "External bank",
            icon: Landmark,
          },
          {
            value: "Debit",
            name: "Debit card",
            description: "Pay by card",
            disabled: true,
            icon: CreditCard,
          },
          {
            value: "Check",
            name: "Mail a check",
            description: "Send by mail",
            icon: Mail,
          },
        ]}
      />
      <div className="grid pair">
        {v.method === "Transfer" && (
          <>
            <TextField id="bank" label="Bank name" />
            <TextField
              id="routing"
              label="Routing number"
              secret
              hint="Use the fake number from sample data."
            />
            <TextField
              id="number"
              label="Account number"
              secret
              hint="Use 4 to 17 fictional digits."
            />
            <TextField id="confirm" label="Confirm account number" secret />
          </>
        )}
        <CurrencyField
          id="deposit"
          label="Initial deposit"
          hint={
            "Minimum $" + product(v.account).minimum + ". Demo limit $250,000."
          }
        />
      </div>
      {v.method === "Transfer" && (
        <>
          <CheckboxField
            id="repeat"
            label="Set up recurring transfers"
            optional
          />
          {v.repeat && (
            <div className="grid">
              <CurrencyField id="amount" label="Recurring amount" />
              <SelectField
                id="frequency"
                label="Frequency"
                options={frequencies}
              />
            </div>
          )}
        </>
      )}
    </>
  );
}
