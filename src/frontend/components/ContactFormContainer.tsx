"use client";

import { ContactForm } from "./ContactForm";

/**
 * Thin client boundary around the contact form.
 *
 * The form is rendered on the server as well (no `ssr: false` dynamic import),
 * so the closing contact block is complete in the initial HTML and never
 * depends on a scroll animation to become usable.
 */
export function ContactFormContainer() {
  return <ContactForm />;
}
