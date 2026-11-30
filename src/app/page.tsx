import { Suspense } from "react";
import Link from "next/link";
import { io } from "next/cache";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getBillHistory } from "@/db/queries/get-bill-history";
import { AmountHistoryChart } from "@/features/dashboard/amount-history-chart";
import { UsageHistoryChart } from "@/features/dashboard/usage-history-chart";
import { formatPaiseAsRupees } from "@/lib/billing/money";

const PERIOD_NAMES: Record<number, string> = {
  1: "January–February",
  3: "March–April",
  5: "May–June",
  7: "July–August",
  9: "September–October",
  11: "November–December",
};

const SHORT_PERIOD_NAMES: Record<number, string> = {
  1: "Jan–Feb",
  3: "Mar–Apr",
  5: "May–Jun",
  7: "Jul–Aug",
  9: "Sep–Oct",
  11: "Nov–Dec",
};

export default function HomePage() {
  return (
    <main
      id="main-content"
      className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 sm:py-14"
    >
      <header className="border-primary border-l-4 pl-5">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Family electricity
        </h1>
        <p className="text-muted-foreground mt-2 max-w-xl leading-7">
          Two-month bill totals and the amount shared by each floor.
        </p>
      </header>

      <Suspense
        fallback={
          <p className="text-muted-foreground mt-10">Loading bill history…</p>
        }
      >
        <BillHistory />
      </Suspense>
    </main>
  );
}

async function BillHistory() {
  await io();
  const bills = await getBillHistory();
  const latestBill = bills[0];

  if (!latestBill) {
    return (
      <section className="mt-10 border-y py-10">
        <h2 className="text-xl font-semibold">No bills available yet</h2>
        <p className="text-muted-foreground mt-2">
          The first bill will appear here after it is added by the
          administrator.
        </p>
      </section>
    );
  }

  const latestPeriod = `${PERIOD_NAMES[latestBill.periodStartMonth]} ${latestBill.billingYear}`;
  const chartData = bills.toReversed().map((bill) => ({
    period: `${SHORT_PERIOD_NAMES[bill.periodStartMonth]} ${String(bill.billingYear).slice(-2)}`,
    units: bill.totalUnits,
    amountPaise: bill.totalAmountPaise,
  }));

  return (
    <>
      <section className="bg-card mt-10 grid gap-6 rounded-xl border p-5 sm:grid-cols-3 sm:p-6">
        <div>
          <p className="text-muted-foreground text-sm">Latest period</p>
          <p className="mt-1 text-xl font-semibold">{latestPeriod}</p>
        </div>
        <div className="sm:border-l sm:pl-6">
          <p className="text-muted-foreground text-sm">Bill total</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">
            {formatPaiseAsRupees(latestBill.totalAmountPaise)}
          </p>
        </div>
        <div className="sm:border-l sm:pl-6">
          <p className="text-muted-foreground text-sm">Submeter usage</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">
            {latestBill.totalUnits.toLocaleString("en-IN")} units
          </p>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-semibold">Usage over time</h2>
        <p className="text-muted-foreground mt-2 text-sm leading-6">
          Total submeter units used during each two-month billing period.
        </p>
        <UsageHistoryChart data={chartData} />
      </section>

      <section className="mt-10 border-t pt-10">
        <h2 className="text-xl font-semibold">Spending over time</h2>
        <p className="text-muted-foreground mt-2 text-sm leading-6">
          Total amount paid during each two-month billing period.
        </p>
        <AmountHistoryChart data={chartData} />
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-semibold">Bill history</h2>
        <p className="text-muted-foreground mt-2 text-sm leading-6">
          Select a period to see how the total was divided across all three
          floors.
        </p>

        <div className="bg-card mt-5 overflow-hidden rounded-xl border">
          <Table aria-label="Electricity bill history">
            <TableHeader>
              <TableRow>
                <TableHead>Billing period</TableHead>
                <TableHead className="text-right">Usage</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead className="text-right">
                  <span className="sr-only">Open bill</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {bills.map((bill) => (
                <TableRow key={bill.id}>
                  <TableCell className="font-medium">
                    {PERIOD_NAMES[bill.periodStartMonth]} {bill.billingYear}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {bill.totalUnits.toLocaleString("en-IN")} units
                  </TableCell>
                  <TableCell className="text-right font-medium tabular-nums">
                    {formatPaiseAsRupees(bill.totalAmountPaise)}
                  </TableCell>
                  <TableCell className="text-right">
                    <Link
                      href={`/bills/${bill.id}`}
                      className="text-primary focus-visible:ring-ring rounded-sm font-medium underline-offset-4 hover:underline focus-visible:underline focus-visible:ring-2 focus-visible:outline-none"
                    >
                      View
                      <span className="sr-only">
                        {` ${PERIOD_NAMES[bill.periodStartMonth]} ${bill.billingYear} bill`}
                      </span>
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </section>
    </>
  );
}
