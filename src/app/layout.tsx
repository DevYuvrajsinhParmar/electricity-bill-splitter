import type { Metadata, Viewport } from "next";
import { Geist_Mono, Inter } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { ThemeProvider } from "@/components/theme-provider";
import { cn } from "@/lib/utils";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Family Electricity",
    template: "%s · Family Electricity",
  },
  description: "Shared electricity usage and bill breakdowns for the family.",
};

export const viewport: Viewport = {
  themeColor: "#1447e6",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "h-full",
        "antialiased",
        geistMono.variable,
        "font-sans",
        inter.variable,
      )}
    >
      <body className="bg-background text-foreground flex min-h-full flex-col">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          enableColorScheme
          disableTransitionOnChange
        >
          <a
            href="#main-content"
            className="bg-background text-foreground focus-visible:ring-ring sr-only z-50 rounded-md px-3 py-2 font-medium focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus-visible:ring-2 focus-visible:outline-none"
          >
            Skip to main content
          </a>
          <SiteHeader />
          {children}
          <footer className="text-muted-foreground mt-auto border-t">
            <div className="mx-auto flex w-full max-w-5xl flex-col gap-1 px-4 py-5 text-xs sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <span>Family Electricity</span>
              <span>Read-only family history · Private admin controls</span>
            </div>
          </footer>
        </ThemeProvider>
      </body>
    </html>
  );
}
