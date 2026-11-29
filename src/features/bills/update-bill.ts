"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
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

export async function updateBill(
  billId: number,
  _previousState: SaveBillState,
  formData: FormData,
): Promise<SaveBillState> {
  const session = await auth();

  if (!session?.user) {
    return {
      status: "error",
      message: "Sign in as the administrator before updating a bill.",
    };
  }

  if (!Number.isSafeInteger(billId) || billId <= 0) {
    return { status: "error", message: "Choose a valid bill to update." };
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
    await db.transaction(async (transaction) => {
      const [updatedBill] = await transaction
        .update(bills)
        .set({
          billingYear: parsed.data.billingYear,
          periodStartMonth: parsed.data.periodStartMonth,
          totalAmountPaise: calculation.totalAmountPaise,
          updatedAt: new Date(),
        })
        .where(eq(bills.id, billId))
        .returning({ id: bills.id });

      if (!updatedBill) {
        throw new Error("The bill no longer exists.");
      }

      await transaction
        .delete(floorReadings)
        .where(eq(floorReadings.billId, billId));

      await transaction.insert(floorReadings).values(
        calculation.allocations.map((reading) => ({
          billId,
          floorNumber: reading.floorNumber,
          previousReading: reading.previousReading,
          currentReading: reading.currentReading,
          unitsConsumed: reading.unitsConsumed,
          allocatedAmountPaise: reading.allocatedAmountPaise,
        })),
      );
    });
  } catch (error) {
    if (hasDatabaseCode(error, "23505")) {
      return {
        status: "error",
        message: "A bill already exists for this billing period.",
      };
    }

    console.error("Failed to update bill", error);
    return {
      status: "error",
      message: "The bill could not be updated. Try again.",
    };
  }

  redirect("/admin/bills");
}
