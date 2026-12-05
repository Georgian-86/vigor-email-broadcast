"use client";

import * as React from "react";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ICON } from "@/components/ui/icon";
import { Tooltip } from "@/components/ui/tooltip";
import { THEME_COOKIE, type Theme } from "@/lib/theme";

const YEAR = 60 * 60 * 24 * 365;

export function ThemeToggle({ initial }: { initial: Theme }) {
  const [theme, setTheme] = React.useState<Theme>(initial);
  const next: Theme = theme === "dark" ? "light" : "dark";
  const label = next === "light" ? "Switch to light theme" : "Switch to dark theme";

  function toggle() {
    const root = document.documentElement;
    if (next === "light") root.dataset.theme = "light";
    else delete root.dataset.theme;
    document.cookie = `${THEME_COOKIE}=${next}; path=/; max-age=${YEAR}; samesite=lax`;
    setTheme(next);
  }

  return (
    <Tooltip content={label}>
      <Button variant="ghost" size="icon-sm" aria-label={label} onClick={toggle}>
        {theme === "dark" ? <Sun {...ICON} /> : <Moon {...ICON} />}
      </Button>
    </Tooltip>
  );
}
