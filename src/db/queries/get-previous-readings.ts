import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { bills, floorReadings } from "@/db/schema";

export async function getPreviousReadings(
  billingYear: number,
  periodStartMonth: number,
) {
  if (!Number.isInteger(billingYear) || billingYear < 1 || billingYear > 9999) {
    throw new RangeError("Enter a billing year between 1 and 9999.");
  }
  if (![1, 3, 5, 7, 9, 11].includes(periodStartMonth)) {
    throw new RangeError("Choose the starting month of a two-month bill.");
  }

  const previousYear = periodStartMonth === 1 ? billingYear - 1 : billingYear;
  const previousMonth = periodStartMonth === 1 ? 11 : periodStartMonth - 2;

  return db
    .select({
      floorNumber: floorReadings.floorNumber,
      previousReading: floorReadings.currentReading,
    })
    .from(bills)
    .innerJoin(floorReadings, eq(floorReadings.billId, bills.id))
    .where(
      and(
        eq(bills.billingYear, previousYear),
        eq(bills.periodStartMonth, previousMonth),
      ),
    )
    .orderBy(floorReadings.floorNumber);
}
