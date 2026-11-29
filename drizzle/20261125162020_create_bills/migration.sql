CREATE TABLE "bills" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "bills_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"billing_year" integer NOT NULL,
	"period_start_month" integer NOT NULL,
	"total_amount_paise" bigint NOT NULL,
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "bills_period_unique" UNIQUE("billing_year","period_start_month"),
	CONSTRAINT "bills_valid_year" CHECK ("billing_year" between 1 and 9999),
	CONSTRAINT "bills_valid_start_month" CHECK ("period_start_month" in (1, 3, 5, 7, 9, 11)),
	CONSTRAINT "bills_valid_amount" CHECK ("total_amount_paise" between 1 and 9007199254740991)
);
