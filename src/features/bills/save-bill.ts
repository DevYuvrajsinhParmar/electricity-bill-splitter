"use server";

import { auth } from "@/auth";
import { db } from "@/db";
import { bills, floorReadings } from "@/db/schema";
import { BillingCalculationError, calculateBillSplit } from "@/lib/billing";
import { saveBillSchema, type SaveBillState } from "./save-bill-schema";

function hasDatabaseCode(error: unknown, code: string) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === code
  );
}

export async function saveBill(
  _previousState: SaveBillState,
  formData: FormData,
): Promise<SaveBillState> {
  const session = await auth();

  if (!session?.user) {
    return {
      status: "error",
      message: "Sign in as the administrator before saving a bill.",
    };
  }

  const parsed = saveBillSchema.safeParse(Object.fromEntries(formData));

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Check the bill details.",
    };
  }

  let calculation;

  try {
    calculation = calculateBillSplit({
      totalAmountPaise: parsed.data.totalAmountPaise,
      readings: parsed.data.readings,
    });
  } catch (error) {
    if (error instanceof BillingCalculationError) {
      return { status: "error", message: error.message };
    }
    throw error;
  }

  try {
    const billId = await db.transaction(async (transaction) => {
      const [insertedBill] = await transaction
        .insert(bills)
        .values({
          billingYear: parsed.data.billingYear,
          periodStartMonth: parsed.data.periodStartMonth,
          totalAmountPaise: calculation.totalAmountPaise,
        })
        .returning({ id: bills.id });

      if (!insertedBill) {
        throw new Error("The bill insert did not return an ID.");
      }

      await transaction.insert(floorReadings).values(
        calculation.allocations.map((reading) => ({
          billId: insertedBill.id,
          floorNumber: reading.floorNumber,
          previousReading: reading.previousReading,
          currentReading: reading.currentReading,
          unitsConsumed: reading.unitsConsumed,
          allocatedAmountPaise: reading.allocatedAmountPaise,
        })),
      );

      return insertedBill.id;
    });

    return {
      status: "success",
      message: "Bill saved successfully.",
      billId,
    };
  } catch (error) {
    if (hasDatabaseCode(error, "23505")) {
      return {
        status: "error",
        message: "A bill already exists for this billing period.",
      };
    }

    console.error("Failed to save bill", error);
    return {
      status: "error",
      message: "The bill could not be saved. Try again.",
    };
  }
}
