import Link from "next/link";

import { ContactForm } from "@/components/contact-form";
import { PageHeader } from "@/components/page-shell";
import { CONTACT_ITEMS } from "@/components/site-footer";

export const metadata = {
  title: "Contact Us — JobClubb",
  description: "Get in touch with the JobClubb team.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <>
      <PageHeader
        title="Contact Us"
        description="Questions about jobs, membership, payments or refunds? Send us a message and we'll get back to you within one working day."
      />

      <section className="px-4 py-6 sm:px-6 sm:py-12">
        <div className="mx-auto grid max-w-6xl gap-6 sm:gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-12">
          <ContactForm />

          <aside className="lg:sticky lg:top-24 lg:self-start">
            <h2 className="font-head text-xs font-bold tracking-[0.14em] text-muted-foreground uppercase">
              Or reach us directly
            </h2>
            <ul className="mt-3 space-y-2 sm:mt-4 sm:space-y-3">
              {CONTACT_ITEMS.map(({ icon: Icon, text, href }) => (
                <li
                  key={text}
                  className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3 sm:p-4"
                >
                  <span className="flex size-9 flex-none items-center justify-center rounded-full bg-brand/10 text-brand">
                    <Icon className="size-4" />
                  </span>
                  {href ? (
                    <Link
                      href={href}
                      className="text-sm font-medium break-all transition-colors hover:text-brand"
                    >
                      {text}
                    </Link>
                  ) : (
                    <span className="text-sm font-medium">{text}</span>
                  )}
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </section>
    </>
  );
}
