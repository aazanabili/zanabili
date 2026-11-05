"use client";

import * as React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/frontend/components/ui/button";

// Hydration-safe "mounted" flag: false during SSR/hydration, true on the client.
// (Avoids setState-in-effect while keeping the same render-once-client behavior.)
const subscribeNoop = () => () => {};

export function ThemeToggle() {
    const { theme, setTheme } = useTheme();
    const mounted = React.useSyncExternalStore(subscribeNoop, () => true, () => false);

    if (!mounted) {
        return (
            <Button variant="ghost" size="icon" className="relative">
                <Sun className="size-5" />
                <span className="sr-only">Toggle theme</span>
            </Button>
        );
    }

    return (
        <Button
            variant="ghost"
            size="icon"
            className="relative"
            onClick={() => setTheme(theme === "light" ? "dark" : "light")}
        >
            <Sun className="size-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute size-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            <span className="sr-only">Toggle theme</span>
        </Button>
    );
}
