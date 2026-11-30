import { Suspense } from "react";
import Link from "next/link";
import { io } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { buttonVariants } from "@/components/ui/button";
import { getBillById } from "@/db/queries/get-bill-by-id";
import { BillForm } from "@/features/bills/bill-form";
import type { FloorNumber } from "@/lib/billing";
import { formatPaiseForInput } from "@/lib/billing/money";

export default function EditBillPage({
  params,
}: PageProps<"/admin/bills/[id]/edit">) {
  return (
    <main
      id="main-content"
      className="mx-auto w-full max-w-xl space-y-6 px-4 py-10 sm:px-6 sm:py-14"
    >
      <Suspense fallback={<p>Loading bill…</p>}>
        <EditBillForm params={params} />
      </Suspense>
    </main>
  );
}

async function EditBillForm({ params }: { params: Promise<{ id: string }> }) {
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

  if (!bill || bill.readings.length !== 3) {
    notFound();
  }

  const previousReadings: Partial<Record<FloorNumber, number>> = {};
  const currentReadings: Partial<Record<FloorNumber, number>> = {};

  for (const reading of bill.readings) {
    if (
      reading.floorNumber === 1 ||
      reading.floorNumber === 2 ||
      reading.floorNumber === 3
    ) {
      previousReadings[reading.floorNumber] = reading.previousReading;
      currentReadings[reading.floorNumber] = reading.currentReading;
    }
  }

  return (
    <>
      <header className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <h1 className="text-2xl font-semibold">Edit bill</h1>
        <Link
          href="/admin/bills"
          className={buttonVariants({ variant: "outline" })}
        >
          Manage bills
        </Link>
      </header>
      <BillForm
        billId={bill.id}
        month={bill.periodStartMonth}
        year={bill.billingYear}
        initialAmountInRupees={formatPaiseForInput(bill.totalAmountPaise)}
        previousReadings={previousReadings}
        currentReadings={currentReadings}
      />
    </>
  );
}
