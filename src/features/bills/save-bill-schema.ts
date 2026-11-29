import { z } from "zod";
import { parseRupeesToPaise } from "@/lib/billing";

const wholeNumber = z
  .string()
  .trim()
  .regex(/^\d+$/, "Enter a non-negative whole number.")
  .transform(Number)
  .refine(Number.isSafeInteger, "The reading is too large.");

const billingYear = wholeNumber.refine(
  (value) => value >= 1 && value <= 9999,
  "Enter a billing year between 1 and 9999.",
);

const totalAmountPaise = z.string().transform((value, context) => {
  const amount = parseRupeesToPaise(value);

  if (amount === null || amount <= 0) {
    context.addIssue({
      code: "custom",
      message: "Enter a positive rupee amount with up to two decimal places.",
    });
    return z.NEVER;
  }

  return amount;
});

export const saveBillSchema = z
  .object({
    billingYear,
    periodStartMonth: z
      .enum(["1", "3", "5", "7", "9", "11"], {
        error: "Choose a valid two-month billing period.",
      })
      .transform(Number),
    amountInRupees: totalAmountPaise,
    "floor-1-previous": wholeNumber,
    "floor-1-current": wholeNumber,
    "floor-2-previous": wholeNumber,
    "floor-2-current": wholeNumber,
    "floor-3-previous": wholeNumber,
    "floor-3-current": wholeNumber,
  })
  .transform((data) => ({
    billingYear: data.billingYear,
    periodStartMonth: data.periodStartMonth,
    totalAmountPaise: data.amountInRupees,
    readings: [
      {
        floorNumber: 1 as const,
        previousReading: data["floor-1-previous"],
        currentReading: data["floor-1-current"],
      },
      {
        floorNumber: 2 as const,
        previousReading: data["floor-2-previous"],
        currentReading: data["floor-2-current"],
      },
      {
        floorNumber: 3 as const,
        previousReading: data["floor-3-previous"],
        currentReading: data["floor-3-current"],
      },
    ],
  }));

export type SaveBillFormValues = z.input<typeof saveBillSchema>;
export type SaveBillValues = z.output<typeof saveBillSchema>;

export type SaveBillState =
  | { status: "idle"; message: "" }
  | { status: "error"; message: string }
  | { status: "success"; message: string; billId: number };
