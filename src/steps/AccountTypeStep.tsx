import { UserRound, UsersRound, Sprout } from "lucide-react";
import {
  TextField,
  RadioGroup,
  CurrencyField,
  CheckboxField,
  Disclosure,
  useForm,
} from "../components/fields";
import { product } from "../validation/schemas";
export function AccountTypeStep() {
  const {
    state: {
      values: { account },
    },
  } = useForm();
  const { apy, minimum } = product(account);
  return (
    <>
      <RadioGroup
        id="account"
        label="Account type"
        options={[
          { value: "Individual", description: "For yourself", icon: UserRound },
          {
            value: "Joint",
            description: "For two people",
            icon: UsersRound,
            disabled: true,
          },
          { value: "Custodial", description: "For a minor", icon: Sprout },
        ]}
      />
      <div aria-live="polite">
        {account && (
          <div className="rates">
            <span>
              <b>{apy}</b> APY
            </span>
            <span>
              <b>${minimum}</b> minimum deposit
            </span>
          </div>
        )}
      </div>
      <div className="grid pair">
        <TextField
          id="nickname"
          label="Account nickname"
          optional
          placeholder="e.g. Vacation fund"
        />
        <CurrencyField id="goal" label="Monthly savings goal" optional />
      </div>
      <CheckboxField id="terms" label="I agree to the">
        <Disclosure title="Terms and conditions" />
      </CheckboxField>
    </>
  );
}
