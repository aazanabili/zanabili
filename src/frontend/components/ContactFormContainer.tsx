"use client";

import dynamic from "next/dynamic";

const ContactForm = dynamic(
  () => import("./ContactForm").then((mod) => mod.ContactForm),
  { ssr: false }
);

export function ContactFormContainer() {
  return <ContactForm />;
}
