import { parseRupees } from "@/lib/placements";

// "franchise" was a cheaper plan for franchise-code sign-ups. It is no longer sold,
// but invoices issued under it still need its name.
export const PAID_PLANS = ["member", "franchise"] as const;
export type PaidPlan = (typeof PAID_PLANS)[number];

export const MEMBERSHIP_PLANS = [...PAID_PLANS, "emporium"] as const;
export type MembershipPlan = (typeof MEMBERSHIP_PLANS)[number];

export const PLAN_DETAILS: Record<MembershipPlan, { name: string; badge: string }> = {
  member: { name: "JobClubb Membership", badge: "Member" },
  franchise: { name: "Franchise Membership", badge: "Member" },
  emporium: { name: "Emporium Membership", badge: "Emporium" },
};

// Paise. Set from the admin panel; read it with getMembershipPricing().
export type MembershipPricing = { amount: number; listAmount: number | null };

export function priceLabel(paise: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: paise % 100 ? 2 : 0,
  }).format(paise / 100);
}

export function checkoutLabel(amount: number, renewal: boolean) {
  if (amount === 0) return renewal ? "Renew for free" : "Activate for free";
  return `${renewal ? "Renew for" : "Pay"} ${priceLabel(amount)}`;
}

export const MEMBERSHIP_DAYS = 365;

export const RENEWAL_REMINDER_DAYS = 15;

export const CHECKOUT_PATH = "/onboarding/membership";

export const INTERVIEW_GRACE_DAYS = 3;

export const MEMBER_FEATURES = [
  "Full job details and employer info",
  "Unlimited one-click apply",
  "3 guaranteed employer interviews",
  "AI-built, ATS-approved resume",
  "Priority support till you're hired",
];

export function isMembershipPlan(value: unknown): value is MembershipPlan {
  return MEMBERSHIP_PLANS.includes(value as MembershipPlan);
}

export const CHECKOUT_PLAN: PaidPlan = "member";

export function isMembershipActive(expiresAt: string | null | undefined) {
  return !!expiresAt && new Date(expiresAt).getTime() > Date.now();
}

export function validateMembershipPricing(formData: FormData) {
  const field = (name: string) => String(formData.get(name) ?? "").trim();
  const errors: Partial<Record<"amount" | "listAmount", string>> = {};

  const rawAmount = field("amount");
  const amount = /^0+(\.0{1,2})?$/.test(rawAmount) ? 0 : parseRupees(rawAmount);
  if (amount === null)
    errors.amount = rawAmount
      ? "Enter 0 for free, or an amount from ₹1, like 1499."
      : "Enter the price. Use 0 to make membership free.";

  const rawList = field("listAmount");
  const listAmount = rawList ? parseRupees(rawList) : null;
  if (rawList && listAmount === null)
    errors.listAmount = "Enter an amount in rupees, like 4999, or leave it empty.";
  else if (listAmount !== null && amount !== null && listAmount <= amount)
    errors.listAmount = "The original price must be higher than the price.";

  return { values: { amount: amount ?? 0, listAmount }, errors };
}
