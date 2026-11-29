import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main
      id="main-content"
      className="mx-auto w-full max-w-xl px-4 py-16 sm:px-6"
    >
      <section className="border-primary border-l-4 pl-5">
        <h1 className="text-2xl font-semibold tracking-tight">
          Page not found
        </h1>
        <p className="text-muted-foreground mt-3 leading-7">
          This page may have moved, or the requested bill may no longer exist.
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          <Link href="/" className={buttonVariants()}>
            Public dashboard
          </Link>
          <Link
            href="/admin/bills"
            className={buttonVariants({ variant: "outline" })}
          >
            Admin
          </Link>
        </div>
      </section>
    </main>
  );
}
