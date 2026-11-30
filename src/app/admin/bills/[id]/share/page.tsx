import { Suspense } from "react";
import Link from "next/link";
import { io } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { buttonVariants } from "@/components/ui/button";
import { getBillById } from "@/db/queries/get-bill-by-id";
import { ShareBill } from "@/features/bills/share-bill";
import { formatPaiseAsRupees } from "@/lib/billing/money";

const PERIOD_NAMES: Record<number, string> = {
  1: "January–February",
  3: "March–April",
  5: "May–June",
  7: "July–August",
  9: "September–October",
  11: "November–December",
};

export default function ShareBillPage({
  params,
}: PageProps<"/admin/bills/[id]/share">) {
  return (
    <main
      id="main-content"
      className="mx-auto w-full max-w-xl px-4 py-10 sm:px-6 sm:py-14"
    >
      <Suspense
        fallback={<p className="text-muted-foreground">Loading bill…</p>}
      >
        <ShareBillDetails params={params} />
      </Suspense>
    </main>
  );
}

async function ShareBillDetails({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await io();
  const session = await auth();

  if (!session?.user) {
    redirect("/admin/sign-in");
  }

  const { id } = await params;
  const billId = Number(id);

  if (!Number.isSafeInteger(billId) || billId <= 0) {
    notFound();
  }

  const bill = await getBillById(billId);

  if (
    !bill ||
    bill.readings.length !== 3 ||
    bill.readings.some((reading, index) => reading.floorNumber !== index + 1)
  ) {
    notFound();
  }

  const periodLabel = `${PERIOD_NAMES[bill.periodStartMonth]} ${bill.billingYear}`;

  return (
    <>
      <header className="border-b pb-6">
        <Link
          href="/admin/bills"
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          Back to bills
        </Link>
        <h1 className="mt-6 text-3xl font-semibold tracking-tight text-balance">
          Share {periodLabel}
        </h1>
        <p className="text-muted-foreground mt-2 max-w-lg leading-7">
          Send the family summary and public breakdown link, with an optional
          bill photo from this device.
        </p>
      </header>

      <div className="mt-8">
        <ShareBill
          periodLabel={periodLabel}
          totalLabel={formatPaiseAsRupees(bill.totalAmountPaise)}
          floorShares={bill.readings.map((reading) => ({
            floorNumber: reading.floorNumber,
            amountLabel: formatPaiseAsRupees(reading.allocatedAmountPaise),
          }))}
          publicPath={`/bills/${bill.id}`}
        />
      </div>
    </>
  );
}
