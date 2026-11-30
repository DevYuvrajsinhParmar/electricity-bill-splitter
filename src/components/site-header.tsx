import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";

export function SiteHeader() {
  return (
    <header className="bg-background border-b">
      <div className="mx-auto flex w-full max-w-5xl flex-col items-start gap-3 px-4 py-3 sm:h-16 sm:flex-row sm:items-center sm:gap-6 sm:px-6 sm:py-0">
        <Link
          href="/"
          className="focus-visible:ring-ring rounded-sm text-base font-semibold tracking-tight focus-visible:ring-2 focus-visible:outline-none"
        >
          Family Electricity
        </Link>
        <nav
          aria-label="Primary navigation"
          className="flex w-full items-center gap-1 sm:ml-auto sm:w-auto"
        >
          <Link
            href="/"
            className="text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-ring rounded-md px-3 py-2 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none"
          >
            Dashboard
          </Link>
          <Link
            href="/admin/bills"
            className="text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-ring rounded-md px-3 py-2 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none"
          >
            Admin
          </Link>
          <div className="ml-auto sm:ml-1">
            <ThemeToggle />
          </div>
        </nav>
      </div>
    </header>
  );
}
