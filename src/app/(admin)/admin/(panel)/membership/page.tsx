import { MembershipPricingForm } from "@/components/admin/membership-pricing";
import { requireAdmin } from "@/server/admin/session";
import { getMembershipPricing } from "@/server/candidates/pricing";

export const metadata = { title: "Membership — JobClubb admin" };

export default async function AdminMembershipPage() {
  await requireAdmin();
  const pricing = await getMembershipPricing();

  return (
    <div className="flex-1 space-y-6 px-4 py-6">
      <div>
        <h1 className="font-head text-2xl font-extrabold tracking-tight">
          Membership
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          The price candidates see and pay for a year of membership. At ₹0 they
          activate it without paying.
        </p>
      </div>
      <MembershipPricingForm pricing={pricing} />
    </div>
  );
}
