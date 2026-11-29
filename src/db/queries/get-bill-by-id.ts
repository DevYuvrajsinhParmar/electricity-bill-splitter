import { eq } from "drizzle-orm";
import { db } from "@/db";
import { bills, floorReadings } from "@/db/schema";

export async function getBillById(id: number) {
  if (!Number.isSafeInteger(id) || id <= 0) {
    return null;
  }

  const rows = await db
    .select({
      id: bills.id,
      billingYear: bills.billingYear,
      periodStartMonth: bills.periodStartMonth,
      totalAmountPaise: bills.totalAmountPaise,
      floorNumber: floorReadings.floorNumber,
      previousReading: floorReadings.previousReading,
      currentReading: floorReadings.currentReading,
      unitsConsumed: floorReadings.unitsConsumed,
      allocatedAmountPaise: floorReadings.allocatedAmountPaise,
    })
    .from(bills)
    .innerJoin(floorReadings, eq(floorReadings.billId, bills.id))
    .where(eq(bills.id, id))
    .orderBy(floorReadings.floorNumber);

  const firstRow = rows[0];

  if (!firstRow) {
    return null;
  }

  return {
    id: firstRow.id,
    billingYear: firstRow.billingYear,
    periodStartMonth: firstRow.periodStartMonth,
    totalAmountPaise: firstRow.totalAmountPaise,
    readings: rows.map((row) => ({
      floorNumber: row.floorNumber,
      previousReading: row.previousReading,
      currentReading: row.currentReading,
      unitsConsumed: row.unitsConsumed,
      allocatedAmountPaise: row.allocatedAmountPaise,
    })),
  };
}
