import { Suspense } from "react";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { getPreviousReadings } from "@/db/queries/get-previous-readings";
import { BillForm } from "@/features/bills/bill-form";
import type { FloorNumber } from "@/lib/billing";

type BillPeriodSearchParams = Promise<{
  period?: string | string[];
  year?: string | string[];
}>;

export default function NewBillPage({
  searchParams,
}: {
  searchParams: BillPeriodSearchParams;
}) {
  return (
    <main className="mx-auto w-full max-w-xl space-y-6 px-4 py-8">
      <h1 className="text-2xl font-semibold">Add bill</h1>
      <Suspense fallback={<p>Loading bill form...</p>}>
        <BillFormWithCurrentPeriod searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function BillFormWithCurrentPeriod({
  searchParams,
}: {
  searchParams: BillPeriodSearchParams;
}) {
  const session = await auth();

  if (!session?.user) {
    redirect("/admin/sign-in");
  }

  const query = await searchParams;
  await io();

  const parts = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    month: "numeric",
    year: "numeric",
  }).formatToParts(new Date());
  const calendarMonth = Number(
    parts.find((part) => part.type === "month")?.value,
  );
  const currentYear = Number(parts.find((part) => part.type === "year")?.value);
  const currentPeriodStartMonth = Math.floor((calendarMonth - 1) / 2) * 2 + 1;
  const requestedPeriod =
    typeof query.period === "string" ? Number(query.period) : NaN;
  const requestedYear =
    typeof query.year === "string" ? Number(query.year) : NaN;
  const periodStartMonth = [1, 3, 5, 7, 9, 11].includes(requestedPeriod)
    ? requestedPeriod
    : currentPeriodStartMonth;
  const year =
    Number.isInteger(requestedYear) &&
    requestedYear >= 1 &&
    requestedYear <= 9999
      ? requestedYear
      : currentYear;
  const previousReadingRows = await getPreviousReadings(year, periodStartMonth);
  const previousReadings: Partial<Record<FloorNumber, number>> = {};

  for (const row of previousReadingRows) {
    if (
      row.floorNumber === 1 ||
      row.floorNumber === 2 ||
      row.floorNumber === 3
    ) {
      previousReadings[row.floorNumber] = row.previousReading;
    }
  }

  return (
    <BillForm
      key={`${year}-${periodStartMonth}`}
      month={periodStartMonth}
      year={year}
      previousReadings={previousReadings}
    />
  );
}
