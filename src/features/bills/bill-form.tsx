"use client";

import {
  startTransition,
  useActionState,
  useState,
  useTransition,
} from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormProvider, useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { FieldError, FieldGroup } from "@/components/ui/field";
import {
  BillingCalculationError,
  FLOOR_NUMBERS,
  calculateBillSplit,
  formatPaiseAsRupees,
  type BillCalculation,
  type FloorNumber,
} from "@/lib/billing";
import { BillAmountField } from "./bill-amount-field";
import { BillingPeriodField } from "./billing-period-field";
import { FloorReadingFields } from "./floor-reading-fields";
import { saveBill } from "./save-bill";
import {
  saveBillSchema,
  type SaveBillFormValues,
  type SaveBillState,
  type SaveBillValues,
} from "./save-bill-schema";

const initialSaveState: SaveBillState = { status: "idle", message: "" };

function createFormData(values: SaveBillFormValues) {
  const data = new FormData();

  for (const [name, value] of Object.entries(values)) {
    data.set(name, value);
  }

  return data;
}

export function BillForm({
  month,
  year,
  previousReadings,
}: {
  month: number;
  year: number;
  previousReadings?: Partial<Record<FloorNumber, number>>;
}) {
  const router = useRouter();
  const form = useForm<SaveBillFormValues, unknown, SaveBillValues>({
    resolver: zodResolver(saveBillSchema),
    defaultValues: {
      periodStartMonth: String(month) as SaveBillFormValues["periodStartMonth"],
      billingYear: String(year),
      amountInRupees: "",
      "floor-1-previous": String(previousReadings?.[1] ?? ""),
      "floor-1-current": "",
      "floor-2-previous": String(previousReadings?.[2] ?? ""),
      "floor-2-current": "",
      "floor-3-previous": String(previousReadings?.[3] ?? ""),
      "floor-3-current": "",
    },
  });
  const [saveState, saveAction, isSaving] = useActionState(
    saveBill,
    initialSaveState,
  );
  const [isRefreshingReadings, startRefreshingReadings] = useTransition();
  const [preview, setPreview] = useState<
    (BillCalculation & { periodLabel: string }) | null
  >(null);
  const [previewError, setPreviewError] = useState("");

  function refreshPreviousReadings(
    selectedMonth: number,
    selectedYear: number,
  ) {
    if (
      ![1, 3, 5, 7, 9, 11].includes(selectedMonth) ||
      !Number.isInteger(selectedYear) ||
      selectedYear < 1 ||
      selectedYear > 9999
    ) {
      return;
    }

    const query = new URLSearchParams({
      period: String(selectedMonth),
      year: String(selectedYear),
    });

    startRefreshingReadings(() => {
      router.replace(`/admin/bills/new?${query.toString()}`, { scroll: false });
    });
  }

  function showPreview(values: SaveBillValues) {
    try {
      const months = [
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "May",
        "Jun",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec",
      ];

      setPreview({
        ...calculateBillSplit({
          totalAmountPaise: values.totalAmountPaise,
          readings: values.readings,
        }),
        periodLabel: `${months[values.periodStartMonth - 1]}–${months[values.periodStartMonth]} ${values.billingYear}`,
      });
      setPreviewError("");
    } catch (error) {
      if (!(error instanceof BillingCalculationError)) throw error;
      setPreview(null);
      setPreviewError(error.message);
    }
  }

  function submitBill() {
    const data = createFormData(form.getValues());
    startTransition(() => saveAction(data));
  }

  return (
    <FormProvider {...form}>
      <form
        onChange={() => {
          setPreview(null);
          setPreviewError("");
        }}
        onSubmit={form.handleSubmit(submitBill)}
      >
        <FieldGroup>
          <BillingPeriodField
            year={year}
            onPeriodChange={(selectedMonth) =>
              refreshPreviousReadings(
                selectedMonth,
                Number(form.getValues("billingYear")),
              )
            }
            onYearChange={(selectedYear) =>
              refreshPreviousReadings(
                Number(form.getValues("periodStartMonth")),
                selectedYear,
              )
            }
          />
          <BillAmountField />
          {FLOOR_NUMBERS.map((floorNumber) => (
            <FloorReadingFields key={floorNumber} floorNumber={floorNumber} />
          ))}
          {isRefreshingReadings && (
            <p aria-live="polite">Loading previous readings...</p>
          )}
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button
              type="button"
              variant="outline"
              disabled={isSaving || isRefreshingReadings}
              onClick={() => void form.handleSubmit(showPreview)()}
            >
              Preview split
            </Button>
            <Button type="submit" disabled={isSaving || isRefreshingReadings}>
              {isSaving ? "Saving bill..." : "Save bill"}
            </Button>
          </div>
          {previewError && <FieldError>{previewError}</FieldError>}
          {saveState.status === "error" && (
            <FieldError>{saveState.message}</FieldError>
          )}
          {saveState.status === "success" && (
            <p className="text-sm" role="status">
              {saveState.message} Bill ID: {saveState.billId}.
            </p>
          )}
          <div aria-live="polite">
            {preview && (
              <section>
                <h2 className="font-semibold">
                  Bill split · {preview.periodLabel}
                </h2>
                <p>
                  Total: {formatPaiseAsRupees(preview.totalAmountPaise)} across{" "}
                  {preview.totalUnits} units
                </p>
                <ul>
                  {preview.allocations.map((floor) => (
                    <li key={floor.floorNumber}>
                      Floor {floor.floorNumber}: {floor.unitsConsumed} units ·{" "}
                      {formatPaiseAsRupees(floor.allocatedAmountPaise)}
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </FieldGroup>
      </form>
    </FormProvider>
  );
}
