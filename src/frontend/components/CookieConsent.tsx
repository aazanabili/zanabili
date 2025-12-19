"use client";

import { useState, useEffect } from "react";
import { Button } from "@/frontend/components/ui/button";
import { useTranslations } from "next-intl";

export function CookieConsent() {
    const [show, setShow] = useState(false);

    useEffect(() => {
        const consent = localStorage.getItem("cookie_consent");
        if (!consent) {
            // eslint-disable-next-line
            setShow(true);
        }
    }, []);

    const accept = () => {
        localStorage.setItem("cookie_consent", "true");
        setShow(false);
    };

    if (!show) return null;

    return (
        <div className="fixed bottom-4 right-4 z-50 p-6 bg-card border rounded-xl shadow-2xl max-w-sm">
            <h3 className="text-lg font-bold mb-2">Cookies & Privacy</h3>
            <p className="text-sm text-neutral-400 mb-4">
                We use cookies to ensure you get the best experience on our website.
            </p>
            <div className="flex gap-2 justify-end">
                <Button onClick={accept} size="sm">
                    Accept
                </Button>
            </div>
        </div>
    );
}
