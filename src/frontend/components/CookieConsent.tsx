"use client";

import { useState, useEffect } from "react";
import { Button } from "@/frontend/components/ui/button";
import { useTranslations } from "next-intl";

export function CookieConsent() {
    const t = useTranslations("CookieConsent");
    const [show, setShow] = useState(false);

    useEffect(() => {
        const consent = localStorage.getItem("cookie_consent");
        if (!consent) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setShow(true);
        }
    }, []);

    const dismiss = (choice: "accepted" | "declined") => {
        localStorage.setItem("cookie_consent", choice);
        setShow(false);
    };

    if (!show) return null;

    return (
        <div className="fixed inset-x-6 bottom-6 z-50 mx-auto max-w-xl rounded-[20px] border border-line bg-white p-6 shadow-lift dark:bg-surface">
            <h2 className="mb-2 text-lg font-semibold text-ink">{t("title")}</h2>
            <p className="text-sm text-ink-muted">{t("body")}</p>
            <div className="mt-5 flex flex-wrap items-center justify-end gap-2">
                <Button variant="ghost" size="sm" onClick={() => dismiss("declined")}>
                    {t("decline")}
                </Button>
                <Button variant="default" size="sm" onClick={() => dismiss("accepted")}>
                    {t("accept")}
                </Button>
            </div>
        </div>
    );
}
