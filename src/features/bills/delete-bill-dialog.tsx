"use client";

import { useActionState, type ComponentProps } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { deleteBill, type DeleteBillState } from "./delete-bill";

const initialState: DeleteBillState = { message: "" };

export function DeleteBillDialog({
  billId,
  periodLabel,
  open,
  onOpenChange,
}: {
  billId: number;
  periodLabel: string;
  open: boolean;
  onOpenChange: ComponentProps<typeof AlertDialog>["onOpenChange"];
}) {
  const [state, action, isPending] = useActionState(
    deleteBill.bind(null, billId),
    initialState,
  );

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <form action={action}>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {periodLabel}?</AlertDialogTitle>
            <AlertDialogDescription>
              This permanently removes the bill and all three floor readings.
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {state.message && (
            <p className="text-destructive mt-3 text-sm" role="alert">
              {state.message}
            </p>
          )}
          <AlertDialogFooter className="mt-4">
            <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              type="submit"
              variant="destructive"
              disabled={isPending}
            >
              {isPending ? "Deleting…" : "Delete bill"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}
