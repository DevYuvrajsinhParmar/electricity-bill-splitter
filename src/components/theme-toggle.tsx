"use client";

import { MoonIcon, SunIcon } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      aria-label="Toggle color theme"
      title="Toggle color theme"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
    >
      <SunIcon
        aria-hidden="true"
        className="scale-100 transition-transform motion-reduce:transition-none dark:scale-0"
      />
      <MoonIcon
        aria-hidden="true"
        className="absolute scale-0 transition-transform motion-reduce:transition-none dark:scale-100"
      />
    </Button>
  );
}
