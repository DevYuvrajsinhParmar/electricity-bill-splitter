import { Controller, useFormContext } from "react-hook-form";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { SaveBillFormValues } from "./save-bill-schema";

const periods = [
  { value: "1", label: "Jan-Feb" },
  { value: "3", label: "Mar-Apr" },
  { value: "5", label: "May-Jun" },
  { value: "7", label: "Jul-Aug" },
  { value: "9", label: "Sep-Oct" },
  { value: "11", label: "Nov-Dec" },
];

export function BillingPeriodField({
  year,
  onPeriodChange,
  onYearChange,
}: {
  year: number;
  onPeriodChange: (month: number) => void;
  onYearChange: (year: number) => void;
}) {
  const {
    control,
    register,
    formState: { errors },
  } = useFormContext<SaveBillFormValues>();
  const yearRegistration = register("billingYear");

  return (
    <FieldGroup>
      <Controller
        name="periodStartMonth"
        control={control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor="billing-period">Billing period</FieldLabel>
            <Select
              name={field.name}
              items={periods}
              value={field.value}
              onValueChange={(value) => {
                field.onChange(value);
                onPeriodChange(Number(value));
              }}
              required
            >
              <SelectTrigger
                id="billing-period"
                aria-invalid={fieldState.invalid}
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {periods.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
      <Field data-invalid={Boolean(errors.billingYear)}>
        <FieldLabel htmlFor="billing-year">Billing year</FieldLabel>
        <Input
          {...yearRegistration}
          id="billing-year"
          type="number"
          autoComplete="off"
          min={1}
          max={9999}
          aria-invalid={Boolean(errors.billingYear)}
          onBlur={(event) => {
            yearRegistration.onBlur(event);
            const nextYear = Number(event.currentTarget.value);
            if (nextYear !== year) onYearChange(nextYear);
          }}
          required
        />
        {errors.billingYear && <FieldError errors={[errors.billingYear]} />}
      </Field>
    </FieldGroup>
  );
}
