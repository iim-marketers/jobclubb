import { CHECKOUT_PLAN, isMembershipActive } from "@/lib/membership";
import { getCurrentCandidate } from "@/server/auth/current-candidate";
import { startMembership } from "@/server/candidates/membership";
import { getMembershipPricing } from "@/server/candidates/pricing";
import { franchiseCollecting } from "@/server/franchises/membership";
import { RazorpayError } from "@/server/payments/razorpay";

export async function POST() {
  const candidate = await getCurrentCandidate();
  if (!candidate)
    return Response.json({ error: "Please sign in again." }, { status: 401 });
  if (isMembershipActive(candidate.membership_expires_at))
    return Response.json(
      { error: "Your membership is already active." },
      { status: 409 },
    );

  try {
    const pricing = await getMembershipPricing();
    const franchise = pricing.amount > 0 && (await franchiseCollecting(candidate));
    if (franchise)
      return Response.json(
        { error: `${franchise.name} collects your membership at their outlet. Visit them to complete it.` },
        { status: 403 },
      );

    const order = await startMembership({ ...candidate, plan: CHECKOUT_PLAN }, pricing);
    if (!order)
      return Response.json(
        { error: "We couldn't start the payment. Please try again." },
        { status: 500 },
      );
    if (order.kind === "activated")
      return Response.json({
        activated: true,
        invoice_number: order.invoiceNumber,
        paid_at: order.paidAt,
        expires_at: order.expiresAt,
      });

    return Response.json({
      order_id: order.orderId,
      amount: order.amount,
      currency: order.currency,
    });
  } catch (err) {
    if (err instanceof RazorpayError && err.status !== 500) {
      return Response.json(
        {
          error:
            err.status === 401
              ? "Payments are misconfigured. Please contact us."
              : err.message,
        },
        { status: err.status },
      );
    }
    console.error("Creating membership order failed", err);
    return Response.json(
      { error: "We couldn't start the payment. Please try again." },
      { status: 500 },
    );
  }
}
