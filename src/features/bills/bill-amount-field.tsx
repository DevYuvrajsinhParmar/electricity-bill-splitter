import { useFormContext } from "react-hook-form";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import type { SaveBillFormValues } from "./save-bill-schema";

export function BillAmountField() {
  const {
    register,
    formState: { errors },
  } = useFormContext<SaveBillFormValues>();
  const error = errors.amountInRupees;

  return (
    <Field data-invalid={Boolean(error)}>
      <FieldLabel htmlFor="bill-amount">Total bill amount (₹)</FieldLabel>
      <Input
        {...register("amountInRupees")}
        id="bill-amount"
        type="text"
        inputMode="decimal"
        autoComplete="off"
        placeholder="e.g. 4342.25…"
        aria-invalid={Boolean(error)}
        required
      />
      {error && <FieldError errors={[error]} />}
    </Field>
  );
}
