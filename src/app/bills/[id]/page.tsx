import { Suspense } from "react";
import Link from "next/link";
import { io } from "next/cache";
import { notFound } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getBillById } from "@/db/queries/get-bill-by-id";
import { formatPaiseAsRupees } from "@/lib/billing/money";

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

export default function BillPage({ params }: PageProps<"/bills/[id]">) {
  return (
    <main
      id="main-content"
      className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-14"
    >
      <Suspense
        fallback={<p className="text-muted-foreground">Loading bill…</p>}
      >
        <BillBreakdown params={params} />
      </Suspense>
    </main>
  );
}

async function BillBreakdown({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const billId = Number(id);

  if (!Number.isSafeInteger(billId) || billId <= 0) {
    notFound();
  }

  await io();
  const bill = await getBillById(billId);

  if (!bill) {
    notFound();
  }

  const period = `${MONTH_NAMES[bill.periodStartMonth - 1]}–${MONTH_NAMES[bill.periodStartMonth]} ${bill.billingYear}`;
  const totalUnits = bill.readings.reduce(
    (sum, reading) => sum + reading.unitsConsumed,
    0,
  );

  return (
    <article>
      <header className="flex flex-col items-start justify-between gap-5 sm:flex-row">
        <div className="border-primary border-l-4 pl-5">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            {period}
          </h1>
          <p className="text-muted-foreground mt-2">
            Family electricity bill breakdown
          </p>
        </div>
        <Link href="/" className={buttonVariants({ variant: "outline" })}>
          Dashboard
        </Link>
      </header>

      <section className="bg-card mt-10 grid gap-6 rounded-xl border p-5 sm:grid-cols-2 sm:p-6">
        <div>
          <p className="text-muted-foreground text-sm">Total bill</p>
          <p className="mt-1 text-3xl font-semibold tabular-nums">
            {formatPaiseAsRupees(bill.totalAmountPaise)}
          </p>
        </div>
        <div className="sm:border-l sm:pl-6">
          <p className="text-muted-foreground text-sm">Total submeter usage</p>
          <p className="mt-1 text-3xl font-semibold tabular-nums">
            {totalUnits.toLocaleString("en-IN")} units
          </p>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-semibold">Floor breakdown</h2>
        <p className="text-muted-foreground mt-2 max-w-2xl text-sm leading-6">
          The complete bill is divided in proportion to each floor&apos;s
          submeter usage.
        </p>

        <div className="bg-card mt-5 overflow-hidden rounded-xl border">
          <Table aria-label={`Floor breakdown for ${period}`}>
            <TableHeader>
              <TableRow>
                <TableHead>Floor</TableHead>
                <TableHead>Readings</TableHead>
                <TableHead className="text-right">Usage</TableHead>
                <TableHead className="text-right">Share</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {bill.readings.map((reading) => (
                <TableRow key={reading.floorNumber}>
                  <TableCell className="font-medium">
                    Floor {reading.floorNumber}
                  </TableCell>
                  <TableCell className="tabular-nums">
                    {reading.previousReading.toLocaleString("en-IN")} →{" "}
                    {reading.currentReading.toLocaleString("en-IN")}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {reading.unitsConsumed.toLocaleString("en-IN")}
                  </TableCell>
                  <TableCell className="text-right font-medium tabular-nums">
                    {formatPaiseAsRupees(reading.allocatedAmountPaise)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
            <TableFooter>
              <TableRow>
                <TableCell colSpan={2}>Total</TableCell>
                <TableCell className="text-right tabular-nums">
                  {totalUnits.toLocaleString("en-IN")}
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {formatPaiseAsRupees(bill.totalAmountPaise)}
                </TableCell>
              </TableRow>
            </TableFooter>
          </Table>
        </div>
      </section>
    </article>
  );
}
