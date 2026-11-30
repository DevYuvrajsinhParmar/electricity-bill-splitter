"use client";

import { useState } from "react";
import Link from "next/link";
import {
  EllipsisIcon,
  EyeIcon,
  PencilIcon,
  Share2Icon,
  Trash2Icon,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DeleteBillDialog } from "./delete-bill-dialog";

export function BillActions({
  billId,
  periodLabel,
}: {
  billId: number;
  periodLabel: string;
}) {
  const [deleteOpen, setDeleteOpen] = useState(false);

  return (
    <>
      <div className="hidden justify-end gap-2 md:flex">
        <Button
          type="button"
          variant="destructive"
          size="sm"
          onClick={() => setDeleteOpen(true)}
        >
          Delete
          <span className="sr-only"> {periodLabel} bill</span>
        </Button>
        <Link
          href={`/admin/bills/${billId}/share`}
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          Share
          <span className="sr-only"> {periodLabel} bill</span>
        </Link>
        <Link
          href={`/admin/bills/${billId}/edit`}
          className={buttonVariants({ size: "sm" })}
        >
          Edit
          <span className="sr-only"> {periodLabel} bill</span>
        </Link>
        <Link
          href={`/bills/${billId}`}
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          View
          <span className="sr-only"> {periodLabel} bill</span>
        </Link>
      </div>

      <div className="flex justify-end md:hidden">
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                type="button"
                variant="outline"
                size="icon-lg"
                aria-label={`Actions for ${periodLabel} bill`}
                title="Bill actions"
              />
            }
          >
            <EllipsisIcon aria-hidden="true" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuItem
              className="min-h-10 text-sm"
              render={<Link href={`/bills/${billId}`} />}
            >
              <EyeIcon aria-hidden="true" />
              View bill
            </DropdownMenuItem>
            <DropdownMenuItem
              className="min-h-10 text-sm"
              render={<Link href={`/admin/bills/${billId}/share`} />}
            >
              <Share2Icon aria-hidden="true" />
              Share bill
            </DropdownMenuItem>
            <DropdownMenuItem
              className="min-h-10 text-sm"
              render={<Link href={`/admin/bills/${billId}/edit`} />}
            >
              <PencilIcon aria-hidden="true" />
              Edit bill
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="destructive"
              className="min-h-10 text-sm"
              onClick={() => setDeleteOpen(true)}
            >
              <Trash2Icon aria-hidden="true" />
              Delete bill
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <DeleteBillDialog
        billId={billId}
        periodLabel={periodLabel}
        open={deleteOpen}
        onOpenChange={(open) => setDeleteOpen(open)}
      />
    </>
  );
}
