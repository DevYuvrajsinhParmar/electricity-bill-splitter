CREATE TABLE "floor_readings" (
	"bill_id" integer,
	"floor_number" integer,
	"previous_reading" bigint NOT NULL,
	"current_reading" bigint NOT NULL,
	"units_consumed" bigint NOT NULL,
	"allocated_amount_paise" bigint NOT NULL,
	CONSTRAINT "floor_readings_pkey" PRIMARY KEY("bill_id","floor_number"),
	CONSTRAINT "floor_number_valid" CHECK ("floor_number" between 1 and 3),
	CONSTRAINT "floor_readings_valid" CHECK ("previous_reading" >= 0 and "current_reading" between "previous_reading" and 9007199254740991),
	CONSTRAINT "floor_units_match" CHECK ("units_consumed" = "current_reading" - "previous_reading"),
	CONSTRAINT "floor_allocation_valid" CHECK ("allocated_amount_paise" between 0 and 9007199254740991)
);
--> statement-breakpoint
ALTER TABLE "floor_readings" ADD CONSTRAINT "floor_readings_bill_id_bills_id_fkey" FOREIGN KEY ("bill_id") REFERENCES "bills"("id") ON DELETE CASCADE;