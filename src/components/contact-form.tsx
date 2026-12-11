"use client";

import { useActionState, useState } from "react";
import { CircleCheck, Send } from "lucide-react";

import {
  submitContactForm,
  type ContactFormState,
} from "@/app/(site)/contact/actions";
import { SubmitButton, submitManually } from "@/components/candidate/settings-forms";
import {
  Field,
  FieldError,
  SelectField,
  useFieldErrors,
} from "@/components/sign-up/fields";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  CONTACT_TOPICS,
  MAX_MESSAGE_LENGTH,
  MAX_NAME_LENGTH,
} from "@/lib/contact-form";

export function ContactForm() {
  const [round, setRound] = useState(0);
  return (
    <div className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-8">
      <ContactFormRound key={round} onReset={() => setRound((r) => r + 1)} />
    </div>
  );
}

function ContactFormRound({ onReset }: { onReset: () => void }) {
  const [state, formAction, pending] = useActionState<ContactFormState, FormData>(
    submitContactForm,
    {},
  );
  const { errors, formError, clear, onChange } = useFieldErrors(
    state,
    state.errors,
    state.error,
  );

  if (state.ok) {
    return (
      <div role="status" className="flex flex-col items-center py-6 text-center sm:py-10">
        <span className="flex size-14 items-center justify-center rounded-full bg-brand/10 text-brand">
          <CircleCheck className="size-7" />
        </span>
        <h2 className="mt-5 font-head text-xl font-bold">Message sent</h2>
        <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
          Thanks for reaching out. We&apos;ll reply by email within one working day.
        </p>
        <Button variant="outline" onClick={onReset} className="mt-6 h-10 px-5">
          Send another message
        </Button>
      </div>
    );
  }

  return (
    <>
      <h2 className="font-head text-lg font-bold sm:text-xl">Send us a message</h2>

      <form
        noValidate
        onSubmit={submitManually(formAction)}
        onChange={onChange}
        className="mt-4 grid gap-4 sm:mt-6 sm:grid-cols-2 sm:gap-5"
      >
        <Field
          id="name"
          label="Name"
          required
          autoComplete="name"
          maxLength={MAX_NAME_LENGTH}
          error={errors.name}
        />
        <Field
          id="email"
          type="email"
          label="Email"
          required
          autoComplete="email"
          inputMode="email"
          error={errors.email}
        />
        <Field
          id="phone"
          type="tel"
          label="Phone"
          required
          autoComplete="tel"
          inputMode="tel"
          error={errors.phone}
        />
        <SelectField
          id="topic"
          label="Topic"
          required
          placeholder="Choose a topic"
          options={CONTACT_TOPICS}
          onValueChange={() => clear("topic")}
          error={errors.topic}
        />

        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="message">
            Message<span className="text-destructive">*</span>
          </Label>
          <Textarea
            id="message"
            name="message"
            rows={4}
            maxLength={MAX_MESSAGE_LENGTH}
            placeholder="How can we help?"
            aria-invalid={!!errors.message}
            aria-describedby={errors.message ? "message-error" : undefined}
            className="min-h-28 bg-card sm:min-h-32"
          />
          <FieldError id="message-error" message={errors.message} />
        </div>

        <div aria-hidden className="absolute -left-[9999px] size-px overflow-hidden">
          <label htmlFor="company_website">Leave this empty</label>
          <input id="company_website" name="company_website" tabIndex={-1} autoComplete="off" />
        </div>

        <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center">
          <SubmitButton pending={pending}>
            {!pending && <Send className="size-4" />}
            {pending ? "Sending…" : "Send message"}
          </SubmitButton>
          {formError && (
            <p role="alert" className="text-sm text-destructive">
              {formError}
            </p>
          )}
        </div>
      </form>
    </>
  );
}
