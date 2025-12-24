"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { contactFormSchema, ContactFormValues } from "@/frontend/lib/validations/contact";
import { sendContactEmail } from "@/backend/actions/contact";
import { useTranslations } from "next-intl";
import { Button } from "@/frontend/components/ui/button";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/frontend/components/ui/form";
import { Input } from "@/frontend/components/ui/input";
import { Textarea } from "@/frontend/components/ui/textarea";

export function ContactForm() {
    const t = useTranslations("Common.actions");
    const tNav = useTranslations("Navigation");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const form = useForm<ContactFormValues>({
        resolver: zodResolver(contactFormSchema),
        defaultValues: {
            name: "",
            email: "",
            message: "",
        },
    });

    async function onSubmit(data: ContactFormValues) {
        setIsSubmitting(true);
        setSuccess(false);
        setError(null);
        try {
            const response = await sendContactEmail(data);
            if (response.success) {
                setSuccess(true);
                form.reset();
            } else {
                setError(response.error as string);
                console.error(response.error);
            }
        } catch (err) {
            console.error(err);
            setError("An unexpected error occurred.");
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <div className="w-full max-w-md mx-auto p-6 md:p-8 bg-card rounded-2xl border border-border/50 shadow-lg shadow-primary/5 transition-shadow hover:shadow-primary/10">
            <h2 className="text-3xl font-bold mb-6 text-center">{tNav("contact")}</h2>
            {success && (
                <div className="mb-4 p-3 bg-green-500/10 text-green-500 rounded-md text-sm">
                    {t("messageSent")}
                </div>
            )}
            {error && (
                <div className="mb-4 p-3 bg-red-500/10 text-red-500 rounded-md text-sm">
                    {error}
                </div>
            )}
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Name</FormLabel>
                                <FormControl>
                                    <Input placeholder="John Doe" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Email</FormLabel>
                                <FormControl>
                                    <Input placeholder="john@example.com" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="message"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Message</FormLabel>
                                <FormControl>
                                    <Textarea
                                        placeholder="Tell me about your project..."
                                        className="min-h-[120px]"
                                        {...field}
                                    />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <Button type="submit" className="w-full" disabled={isSubmitting}>
                        {isSubmitting ? t("sending") : t("submit")}
                    </Button>
                </form>
            </Form>
        </div>
    );
}
