"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import type { ComponentProps } from "react";

// next-themes 0.4.6 renders its no-flash initialization script inside the
// provider. React 19 warns when it sees that script during a client render,
// even though the script already ran correctly in the server-rendered HTML.
if (typeof window !== "undefined" && process.env.NODE_ENV === "development") {
  const originalError = console.error;

  console.error = (...arguments_: unknown[]) => {
    if (
      typeof arguments_[0] === "string" &&
      arguments_[0].includes(
        "Encountered a script tag while rendering React component",
      )
    ) {
      return;
    }

    originalError.apply(console, arguments_);
  };
}

export function ThemeProvider({
  children,
  ...props
}: ComponentProps<typeof NextThemesProvider>) {
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>;
}
