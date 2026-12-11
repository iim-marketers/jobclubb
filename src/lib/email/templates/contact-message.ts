import "server-only";

import { renderEmail } from "@/lib/email/layout";

export function contactMessageInternalEmail({
  name,
  email,
  phone,
  topicLabel,
  message,
}: {
  name: string;
  email: string;
  phone: string;
  topicLabel: string;
  message: string;
}) {
  return renderEmail({
    subject: `Contact form: ${topicLabel} — ${name}`,
    preheader: `${name} sent a message about ${topicLabel.toLowerCase()}.`,
    eyebrow: "Contact form",
    heading: "New message from the website",
    greeting: "Dear Team,",
    paragraphs: [`${name} wrote:`, ...message.split(/\n+/).filter((line) => line.trim())],
    details: [
      { label: "Name", value: name },
      { label: "Email", value: email, href: `mailto:${email}` },
      { label: "Phone", value: phone, href: `tel:${phone.replace(/[\s-]/g, "")}` },
      { label: "Topic", value: topicLabel },
    ],
    closing: ["Reply to this email to answer them directly."],
    footer: "Internal notification from the JobClubb contact page.",
  });
}
