import { sql } from "drizzle-orm";
import {
  bigint,
  check,
  integer,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
} from "drizzle-orm/pg-core";

export const bills = pgTable(
  "bills",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    billingYear: integer("billing_year").notNull(),
    periodStartMonth: integer("period_start_month").notNull(),
    totalAmountPaise: bigint("total_amount_paise", {
      mode: "number",
    }).notNull(),
    notes: text("notes"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (bill) => [
    unique("bills_period_unique").on(bill.billingYear, bill.periodStartMonth),
    check("bills_valid_year", sql`${bill.billingYear} between 1 and 9999`),
    check(
      "bills_valid_start_month",
      sql`${bill.periodStartMonth} in (1, 3, 5, 7, 9, 11)`,
    ),
    check(
      "bills_valid_amount",
      sql`${bill.totalAmountPaise} between 1 and 9007199254740991`,
    ),
  ],
);

export const floorReadings = pgTable(
  "floor_readings",
  {
    billId: integer("bill_id")
      .notNull()
      .references(() => bills.id, { onDelete: "cascade" }),
    floorNumber: integer("floor_number").notNull(),
    previousReading: bigint("previous_reading", { mode: "number" }).notNull(),
    currentReading: bigint("current_reading", { mode: "number" }).notNull(),
    unitsConsumed: bigint("units_consumed", { mode: "number" }).notNull(),
    allocatedAmountPaise: bigint("allocated_amount_paise", {
      mode: "number",
    }).notNull(),
  },
  (reading) => [
    primaryKey({ columns: [reading.billId, reading.floorNumber] }),
    check("floor_number_valid", sql`${reading.floorNumber} between 1 and 3`),
    check(
      "floor_readings_valid",
      sql`${reading.previousReading} >= 0 and ${reading.currentReading} between ${reading.previousReading} and 9007199254740991`,
    ),
    check(
      "floor_units_match",
      sql`${reading.unitsConsumed} = ${reading.currentReading} - ${reading.previousReading}`,
    ),
    check(
      "floor_allocation_valid",
      sql`${reading.allocatedAmountPaise} between 0 and 9007199254740991`,
    ),
  ],
);
