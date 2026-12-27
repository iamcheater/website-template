import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { ContactForm } from "@/components/ContactForm";
import { PATHNAMES } from "@/lib/constants";
import { pageAlternates } from "@/lib/metadata";

export async function generateMetadata(): Promise<Metadata> {
  return { alternates: pageAlternates(PATHNAMES.CONTACT, await getLocale()) };
}

export default async function ContactPage() {
  const t = await getTranslations("contact");

  return (
    <section className="section">
      <div className="container">
        <h1>{t("title")}</h1>
        <p className="lead">{t("description")}</p>
        <ContactForm />
      </div>
    </section>
  );
}
