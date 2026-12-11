"use server";

import { after } from "next/server";

import { SUPPORT_EMAIL } from "@/lib/company-change-requests";
import { contactTopicLabel, validateContactForm } from "@/lib/contact-form";
import { sendEmail } from "@/lib/email/mailer";
import {
  contactMessageInternalEmail,
  contactMessageReceivedEmail,
} from "@/lib/email/templates/contact-message";
import type { FieldErrors } from "@/lib/sign-up-validation";

export type ContactFormState = {
  ok?: boolean;
  error?: string;
  errors?: FieldErrors;
};

export async function submitContactForm(
  _prev: ContactFormState,
  formData: FormData,
): Promise<ContactFormState> {
  // Honeypot: only bots fill this field.
  if (String(formData.get("company_website") ?? "")) return { ok: true };

  const { values, errors } = validateContactForm(formData);
  if (Object.keys(errors).length > 0) return { errors };

  const message = {
    ...values,
    topicLabel: contactTopicLabel(values.topic),
    sentAt: new Date().toISOString(),
  };

  // Not in after(): the email is the only record, so failures must reach the sender.
  try {
    await sendEmail({
      to: SUPPORT_EMAIL,
      replyTo: values.email,
      ...contactMessageInternalEmail(message),
    });
  } catch (error) {
    console.error("Sending contact form email failed", error);
    return {
      error: `We couldn't send your message. Please try again or email ${SUPPORT_EMAIL}.`,
    };
  }

  after(() =>
    sendEmail({
      to: values.email,
      replyTo: SUPPORT_EMAIL,
      ...contactMessageReceivedEmail(message),
    }).catch((error) => console.error("Sending contact form confirmation failed", error)),
  );

  return { ok: true };
}
