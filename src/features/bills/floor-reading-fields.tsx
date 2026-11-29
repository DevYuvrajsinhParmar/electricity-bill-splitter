import { useFormContext } from "react-hook-form";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import type { FloorNumber } from "@/lib/billing";
import type { SaveBillFormValues } from "./save-bill-schema";

export function FloorReadingFields({
  floorNumber,
}: {
  floorNumber: FloorNumber;
}) {
  const previousId = `floor-${floorNumber}-previous`;
  const currentId = `floor-${floorNumber}-current`;
  const previousName = `floor-${floorNumber}-previous` as const;
  const currentName = `floor-${floorNumber}-current` as const;
  const {
    register,
    formState: { errors },
  } = useFormContext<SaveBillFormValues>();
  const previousError = errors[previousName];
  const currentError = errors[currentName];

  return (
    <FieldSet>
      <FieldLegend>Floor {floorNumber}</FieldLegend>
      <FieldGroup>
        <Field data-invalid={Boolean(previousError)}>
          <FieldLabel htmlFor={previousId}>Previous meter reading</FieldLabel>
          <Input
            {...register(previousName)}
            id={previousId}
            type="number"
            inputMode="numeric"
            autoComplete="off"
            min={0}
            step={1}
            aria-invalid={Boolean(previousError)}
            required
          />
          {previousError && <FieldError errors={[previousError]} />}
        </Field>
        <Field data-invalid={Boolean(currentError)}>
          <FieldLabel htmlFor={currentId}>Current meter reading</FieldLabel>
          <Input
            {...register(currentName)}
            id={currentId}
            type="number"
            inputMode="numeric"
            autoComplete="off"
            min={0}
            step={1}
            aria-invalid={Boolean(currentError)}
            required
          />
          {currentError && <FieldError errors={[currentError]} />}
        </Field>
      </FieldGroup>
    </FieldSet>
  );
}
