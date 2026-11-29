import { Suspense } from "react";
import Link from "next/link";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { buttonVariants } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getBillHistory } from "@/db/queries/get-bill-history";
import { formatPaiseAsRupees } from "@/lib/billing/money";

const PERIOD_NAMES: Record<number, string> = {
  1: "January–February",
  3: "March–April",
  5: "May–June",
  7: "July–August",
  9: "September–October",
  11: "November–December",
};

export default function AdminBillsPage() {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
      <Suspense
        fallback={<p className="text-muted-foreground">Loading bills…</p>}
      >
        <AdminBillList />
      </Suspense>
    </main>
  );
}

async function AdminBillList() {
  const session = await auth();

  if (!session?.user) {
    redirect("/admin/sign-in");
  }

  await io();
  const bills = await getBillHistory();

  return (
    <>
      <header className="flex flex-col gap-5 border-b pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">
            Manage bills
          </h1>
          <p className="text-muted-foreground mt-2">
            Review saved periods or add the next electricity bill.
          </p>
        </div>
        <Link
          href="/admin/bills/new"
          className={buttonVariants({ size: "lg" })}
        >
          Add bill
        </Link>
      </header>

      {bills.length === 0 ? (
        <section className="mt-10 border-y py-10">
          <h2 className="text-xl font-semibold">No bills saved yet</h2>
          <p className="text-muted-foreground mt-2">
            Add the first bill to begin the family history.
          </p>
        </section>
      ) : (
        <section className="mt-10">
          <h2 className="text-xl font-semibold">Saved bills</h2>
          <div className="mt-5 rounded-lg border">
            <Table aria-label="Saved electricity bills">
              <TableHeader>
                <TableRow>
                  <TableHead>Billing period</TableHead>
                  <TableHead className="text-right">Usage</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead className="text-right">
                    <span className="sr-only">Actions</span>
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
                        className={buttonVariants({
                          variant: "outline",
                          size: "sm",
                        })}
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
      )}
    </>
  );
}
