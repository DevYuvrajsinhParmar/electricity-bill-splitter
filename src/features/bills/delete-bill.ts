"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/db";
import { bills } from "@/db/schema";

export type DeleteBillState = {
  message: string;
};

export async function deleteBill(
  billId: number,
  _previousState: DeleteBillState,
): Promise<DeleteBillState> {
  void _previousState;
  const session = await auth();

  if (!session?.user) {
    return { message: "Sign in as the administrator before deleting a bill." };
  }

  if (!Number.isSafeInteger(billId) || billId <= 0) {
    return { message: "Choose a valid bill to delete." };
  }

  try {
    const [deletedBill] = await db
      .delete(bills)
      .where(eq(bills.id, billId))
      .returning({ id: bills.id });

    if (!deletedBill) {
      return { message: "This bill no longer exists." };
    }
  } catch (error) {
    console.error("Failed to delete bill", error);
    return { message: "The bill could not be deleted. Try again." };
  }

  redirect("/admin/bills");
}
