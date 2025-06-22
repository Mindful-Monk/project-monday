
// components/theme-toggle.tsx
'use client';

import { Switch } from "@/components/ui/switch";
import { useEffect, useState } from "react";

const DarkModeBtn = () => {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    // On mount, check localStorage or system preference
    const storedTheme = localStorage.getItem("theme");
    if (storedTheme === "dark" || (!storedTheme && window.matchMedia("(prefers-color-scheme: dark)").matches)) {
      document.documentElement.classList.add("dark");
      setIsDark(true);
    }
  }, []);

  const toggleTheme = (checked: boolean) => {
    setIsDark(checked);
    if (checked) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  };

  return (
    <div className="flex items-center space-x-2">
      <Switch checked={isDark} onCheckedChange={toggleTheme} />
      <span className="text-sm text-muted-foreground">
        {isDark ? "Dark" : "Light"} Mode
      </span>
    </div>
  );
}

export default DarkModeBtn
