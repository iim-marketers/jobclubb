import "server-only";

import { SUPPORT_EMAIL } from "@/lib/company-change-requests";
import { renderEmail } from "@/lib/email/layout";
import { formatIst } from "@/lib/interviews";

type ContactMessage = {
  name: string;
  email: string;
  phone: string;
  topicLabel: string;
  message: string;
  sentAt: string;
};

const sentOn = (iso: string) =>
  `${formatIst(iso, { day: "numeric", month: "long", year: "numeric" })}, ${formatIst(iso, { hour: "numeric", minute: "2-digit" })} IST`;

export function contactMessageInternalEmail({
  name,
  email,
  phone,
  topicLabel,
  message,
  sentAt,
}: ContactMessage) {
  return renderEmail({
    subject: `New enquiry: ${topicLabel} — ${name}`,
    preheader: `${name} sent a message about ${topicLabel.toLowerCase()}.`,
    eyebrow: "Contact form",
    heading: "New message from the website",
    greeting: "Dear Team,",
    paragraphs: [
      `${name} sent a message about ${topicLabel.toLowerCase()}. Reply to this email to answer them directly.`,
    ],
    details: [
      { label: "Name", value: name },
      { label: "Email", value: email, href: `mailto:${email}` },
      { label: "Phone", value: phone, href: `tel:+91${phone.replace(/\D/g, "").slice(-10)}` },
      { label: "Topic", value: topicLabel },
      { label: "Sent on", value: sentOn(sentAt) },
    ],
    quote: { label: "Message", text: message },
    footer: "Internal notification from the JobClubb contact page.",
  });
}

// The sender's address is unverified, so this deliberately doesn't echo their message back.
export function contactMessageReceivedEmail({
  name,
  topicLabel,
  sentAt,
}: Pick<ContactMessage, "name" | "topicLabel" | "sentAt">) {
  return renderEmail({
    subject: "We've received your message",
    preheader: "We'll reply within one working day.",
    eyebrow: "Contact JobClubb",
    heading: "Thanks for getting in touch",
    greeting: `Dear ${name.split(" ")[0]},`,
    paragraphs: [
      "We've received your message and will reply by email within one working day.",
    ],
    details: [
      { label: "Topic", value: topicLabel },
      { label: "Sent on", value: sentOn(sentAt) },
    ],
    closing: ["Want to add something? Just reply to this email."],
    fineprint: [
      [
        "Didn't contact us? You can ignore this email, or let us know at ",
        { label: SUPPORT_EMAIL, href: `mailto:${SUPPORT_EMAIL}` },
        ".",
      ],
    ],
    footer: "You're receiving this because this address was used on the JobClubb contact page.",
  });
}
