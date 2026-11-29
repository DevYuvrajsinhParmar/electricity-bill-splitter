"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";

export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error("Route rendering failed", error);
  }, [error]);

  return (
    <main
      id="main-content"
      className="mx-auto w-full max-w-xl px-4 py-16 sm:px-6"
    >
      <section className="border-destructive border-l-4 pl-5">
        <h1 className="text-2xl font-semibold tracking-tight">
          Bill information is unavailable
        </h1>
        <p className="text-muted-foreground mt-3 leading-7">
          The page could not retrieve the bill information. Try again, or return
          to the public dashboard.
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          <Button type="button" onClick={retry}>
            Try again
          </Button>
          <Link href="/" className={buttonVariants({ variant: "outline" })}>
            Public dashboard
          </Link>
        </div>
      </section>
    </main>
  );
}
