"use client";

import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";

import {
  savePricing,
  type PricingFormState,
} from "@/app/(admin)/admin/(panel)/membership/actions";
import {
  FormStatus,
  SubmitButton,
  submitManually,
} from "@/components/candidate/settings-forms";
import { MembershipPrice } from "@/components/membership-price";
import { Field, useFieldErrors } from "@/components/sign-up/fields";
import {
  CHECKOUT_PLAN,
  validateMembershipPricing,
  type MembershipPricing,
} from "@/lib/membership";

const rupees = (paise: number | null) => (paise === null ? "" : String(paise / 100));

export function MembershipPricingForm({ pricing }: { pricing: MembershipPricing }) {
  const [state, formAction, pending] = useActionState<PricingFormState, FormData>(
    savePricing,
    {},
  );
  const { errors, formError, clearAll, onChange } = useFieldErrors(
    state,
    state.errors,
    state.error,
  );
  const [preview, setPreview] = useState(pricing);
  const [valid, setValid] = useState(true);
  const changed =
    !valid ||
    preview.amount !== pricing.amount ||
    preview.listAmount !== pricing.listAmount;

  useEffect(() => {
    if (state.ok) toast.success("Membership price saved");
  }, [state]);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <form
        onSubmit={(e) => {
          clearAll();
          submitManually(formAction)(e);
        }}
        onChange={(e) => {
          onChange(e);
          const { values, errors } = validateMembershipPricing(new FormData(e.currentTarget));
          setValid(Object.keys(errors).length === 0);
          if (Object.keys(errors).length === 0) setPreview(values);
        }}
        noValidate
        className="space-y-4 rounded-2xl border border-border bg-card p-5"
      >
        <Field
          id="amount"
          label="Price (₹, GST included)"
          required
          inputMode="decimal"
          maxLength={12}
          hint="Enter 0 to make membership free."
          defaultValue={rupees(pricing.amount)}
          error={errors.amount}
        />
        <Field
          id="listAmount"
          label="Original price (₹)"
          optional
          inputMode="decimal"
          maxLength={12}
          hint="Shown struck through next to the price."
          defaultValue={rupees(pricing.listAmount)}
          error={errors.listAmount}
        />
        <div className="flex items-center justify-between gap-3">
          <FormStatus error={formError} />
          <SubmitButton pending={pending} disabled={!changed}>
            Save price
          </SubmitButton>
        </div>
      </form>

      <div className="rounded-2xl border border-border bg-card p-5">
        <p className="text-xs font-semibold text-muted-foreground">Preview</p>
        <MembershipPrice plan={CHECKOUT_PLAN} pricing={preview} className="mt-3" />
      </div>
    </div>
  );
}
