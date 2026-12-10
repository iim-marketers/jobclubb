"use server";

import { revalidatePath } from "next/cache";

import { validateMembershipPricing } from "@/lib/membership";
import type { FieldErrors } from "@/lib/sign-up-validation";
import { requireAdmin } from "@/server/admin/session";
import { setMembershipPricing } from "@/server/candidates/pricing";

export type PricingFormState = { errors?: FieldErrors; error?: string; ok?: boolean };

export async function savePricing(
  _prev: PricingFormState,
  formData: FormData,
): Promise<PricingFormState> {
  await requireAdmin();
  const { values, errors } = validateMembershipPricing(formData);
  if (Object.keys(errors).length > 0) return { errors };

  try {
    await setMembershipPricing(values);
  } catch (error) {
    console.error("Saving membership pricing failed", error);
    return { error: "Something went wrong. Please try again." };
  }
  revalidatePath("/", "layout");
  return { ok: true };
}
