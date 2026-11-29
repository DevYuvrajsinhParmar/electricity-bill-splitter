import { desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { bills, floorReadings } from "@/db/schema";

export async function getBillHistory() {
  return db
    .select({
      id: bills.id,
      billingYear: bills.billingYear,
      periodStartMonth: bills.periodStartMonth,
      totalAmountPaise: bills.totalAmountPaise,
      totalUnits:
        sql<number>`coalesce(sum(${floorReadings.unitsConsumed}), 0)`.mapWith(
          Number,
        ),
    })
    .from(bills)
    .innerJoin(floorReadings, eq(floorReadings.billId, bills.id))
    .groupBy(
      bills.id,
      bills.billingYear,
      bills.periodStartMonth,
      bills.totalAmountPaise,
    )
    .orderBy(desc(bills.billingYear), desc(bills.periodStartMonth));
}
