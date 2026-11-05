"use strict";
import * as React from "react";
import { ThemeProvider as NextThemesProvider } from "next-themes";

export function ThemeProvider({
    children,
    ...props
}: React.ComponentProps<typeof NextThemesProvider>) {
    const safeProps = { ...props };

    // Check if localStorage is available to prevent SecurityError
    // This check must happen safely
    if (typeof window !== 'undefined') {
        try {
            // Touching the property throws when storage is blocked.
            void window.localStorage;
        } catch {
            // Access denied (e.g. strict blocking), force theme to disable storage usage
            safeProps.forcedTheme = props.defaultTheme || 'light';
        }
    }

    return <NextThemesProvider {...safeProps}>{children}</NextThemesProvider>;
}
