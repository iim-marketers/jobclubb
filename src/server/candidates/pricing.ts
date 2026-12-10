import "server-only";

import { cache } from "react";

import type { MembershipPricing } from "@/lib/membership";
import { createAdminClient } from "@/lib/supabase/server";

export const getMembershipPricing = cache(async (): Promise<MembershipPricing> => {
  const { data, error } = await createAdminClient()
    .from("membership_pricing")
    .select("amount, list_amount")
    .single();
  if (error) throw error;
  return { amount: data.amount, listAmount: data.list_amount };
});

export async function setMembershipPricing({ amount, listAmount }: MembershipPricing) {
  const { error } = await createAdminClient()
    .from("membership_pricing")
    .update({ amount, list_amount: listAmount, updated_at: new Date().toISOString() })
    .eq("id", true);
  if (error) throw error;
}
