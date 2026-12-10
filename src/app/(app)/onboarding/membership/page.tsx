import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  CalendarCheck,
  Check,
  LogOut,
  MapPin,
  Phone,
  RotateCcw,
  Store,
} from "lucide-react";

import { CANDIDATE_HOME } from "@/components/candidate/nav";
import { MembershipCheckout } from "@/components/membership-checkout";
import { MembershipPrice } from "@/components/membership-price";
import { SignOutDialog } from "@/components/sign-out-dialog";
import {
  CHECKOUT_PATH,
  MEMBER_FEATURES,
  PLAN_DETAILS,
  isMembershipActive,
  CHECKOUT_PLAN,
  checkoutLabel,
  priceLabel,
} from "@/lib/membership";
import {
  getCurrentCandidate,
  getLapsedAccessUntil,
  requireCandidate,
} from "@/server/auth/current-candidate";
import { getMembershipPricing } from "@/server/candidates/pricing";
import { franchiseCollecting } from "@/server/franchises/membership";

const formatDate = (d: Date) =>
  new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(d);

export async function generateMetadata() {
  const candidate = await getCurrentCandidate();
  return {
    title: candidate?.membership_expires_at
      ? "Renew your membership — JobClubb"
      : "Complete your membership — JobClubb",
  };
}

export default async function CheckoutPage() {
  const candidate = await requireCandidate(CHECKOUT_PATH);
  if (isMembershipActive(candidate.membership_expires_at))
    redirect("/candidate/dashboard");

  const details = PLAN_DETAILS[CHECKOUT_PLAN];
  const expiresAt = candidate.membership_expires_at as string | null;
  const renewal = !!expiresAt;
  const pricing = await getMembershipPricing();
  const free = pricing.amount === 0;
  const [accessUntil, franchise] = await Promise.all([
    expiresAt ? getLapsedAccessUntil(candidate.id, expiresAt) : null,
    free ? null : franchiseCollecting(candidate),
  ]);

  return (
    <div className="flex min-h-dvh flex-1 flex-col bg-linear-to-b from-muted/70 to-background">
      <header className="flex h-16 items-center justify-between px-4 sm:px-6">
        <Image
          src="/brand/jobclubb-logo.png"
          alt="JobClubb"
          width={130}
          height={24}
          priority
          className="h-5.5 w-auto object-contain dark:hidden"
        />
        <Image
          src="/brand/jobclubb-logo-dark.png"
          alt="JobClubb"
          width={130}
          height={24}
          priority
          className="hidden h-5.5 w-auto object-contain dark:block"
        />
        <SignOutDialog
          render={
            <button
              type="button"
              className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-head text-sm font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            />
          }
        >
          <LogOut className="size-4" />
          Sign out
        </SignOutDialog>
      </header>

      <main className="flex flex-1 flex-col items-center px-4 pt-6 pb-16 sm:px-6 sm:pt-10">
        {expiresAt ? (
          <div className="flex max-w-xl flex-col items-center text-center">
            <p className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-3 py-1 font-head text-xs font-bold text-amber-600">
              <RotateCcw className="size-3.5" />
              Membership expired on {formatDate(new Date(expiresAt))}
            </p>
            <h1 className="mt-3 font-head text-3xl font-extrabold tracking-tight sm:text-4xl">
              Welcome back, {candidate.first_name}
            </h1>
            <p className="mt-3 text-muted-foreground">
              Renew for another year to unlock full job details, one-click apply
              and your resume tools again.
            </p>
            {accessUntil && (
              <div className="mt-6 flex w-full flex-wrap items-center gap-3 rounded-2xl border border-border bg-card p-4 text-left">
                <span className="flex size-9 flex-none items-center justify-center rounded-xl bg-brand/10 text-brand">
                  <CalendarCheck className="size-4.5" />
                </span>
                <p className="min-w-0 flex-1 basis-48 text-sm leading-6 text-muted-foreground">
                  You have interviews scheduled after your membership ended, so
                  you can still view your applications and interviews until{" "}
                  <span className="font-semibold text-foreground">
                    {formatDate(accessUntil)}
                  </span>
                  .
                </p>
                <Link
                  href={`${CANDIDATE_HOME}/interviews`}
                  className="inline-flex flex-none items-center gap-1.5 font-head text-sm font-semibold text-brand hover:underline"
                >
                  My interviews
                  <ArrowRight className="size-4" />
                </Link>
              </div>
            )}
          </div>
        ) : (
          <div className="max-w-xl text-center">
            <p className="font-head text-sm font-semibold text-brand">
              Your email is verified
            </p>
            <h1 className="mt-2 font-head text-3xl font-extrabold tracking-tight sm:text-4xl">
              One last step, {candidate.first_name}
            </h1>
            <p className="mt-3 text-muted-foreground">
              {franchise
                ? `${franchise.name} collects your membership at their outlet. Once it's paid, you can see full job details, apply to employers and get your guaranteed interviews.`
                : "Activate your membership to see full job details, apply to employers and get your guaranteed interviews."}
            </p>
          </div>
        )}

        <div className="mt-10 grid grid-cols-1 w-full max-w-4xl gap-5 md:grid-cols-[minmax(0,1fr)_20rem]">
          <section className="rounded-3xl border border-border bg-card p-7 sm:p-8">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-head text-lg font-bold tracking-tight">
                {details.name}
              </h2>
              {renewal && (
                <span className="rounded-full bg-brand/10 px-2.5 py-0.5 font-head text-xs font-bold text-brand">
                  Renewal
                </span>
              )}
            </div>
            <MembershipPrice plan={CHECKOUT_PLAN} pricing={pricing} className="mt-4" />

            <ul className="mt-6 grid grid-cols-1 gap-3 border-t border-border pt-6 sm:grid-cols-2">
              {MEMBER_FEATURES.map((feature) => (
                <li key={feature} className="flex items-start gap-2.5 text-sm">
                  <Check className="mt-0.5 size-4 flex-none text-good" />
                  {feature}
                </li>
              ))}
            </ul>
          </section>

          <aside className="flex flex-col rounded-3xl border border-border bg-card p-6">
            <h2 className="font-head font-bold tracking-tight">
              Order summary
            </h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Plan</dt>
                <dd className="text-right font-medium">{details.name}</dd>
              </div>
              {expiresAt && (
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Previous plan ended</dt>
                  <dd className="text-right font-medium">
                    {formatDate(new Date(expiresAt))}
                  </dd>
                </div>
              )}
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Validity</dt>
                <dd className="text-right font-medium">
                  {renewal ? "1 year from today" : "1 year"}
                </dd>
              </div>
              {pricing.listAmount && (
                <>
                  <div className="flex justify-between gap-4">
                    <dt className="text-muted-foreground">Price</dt>
                    <dd className="text-right font-medium text-muted-foreground line-through">
                      {priceLabel(pricing.listAmount)}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-muted-foreground">Limited-time offer</dt>
                    <dd className="text-right font-medium text-good">
                      −{priceLabel(pricing.listAmount - pricing.amount)}
                    </dd>
                  </div>
                </>
              )}
              <div className="flex justify-between gap-4 border-t border-border pt-3">
                <dt className="font-head font-bold">Total</dt>
                <dd className="font-head text-lg font-extrabold">
                  {priceLabel(pricing.amount)}
                </dd>
              </div>
            </dl>

            {franchise ? (
              <div className="mt-auto pt-5">
                <div className="rounded-2xl bg-brand/8 p-4 text-sm">
                  <p className="flex items-start gap-2 font-head leading-6 font-bold">
                    <Store className="mt-1 size-4 flex-none text-brand" />
                    Pay at {franchise.name}
                  </p>
                  <p className="mt-2 flex items-start gap-2 leading-6 text-muted-foreground">
                    <MapPin className="mt-1 size-3.5 flex-none" />
                    {franchise.outletAddress}
                  </p>
                  <a
                    href={`tel:${franchise.phone}`}
                    className="mt-1 flex items-center gap-2 font-semibold text-brand hover:underline"
                  >
                    <Phone className="size-3.5 flex-none" />
                    {franchise.phone}
                  </a>
                </div>
                <p className="mt-3 text-xs leading-5 text-muted-foreground">
                  They pay it to JobClubb online for you, and we email you the
                  receipt.
                </p>
              </div>
            ) : (
              <div className="mt-auto pt-5">
                <MembershipCheckout
                  label={checkoutLabel(pricing.amount, renewal)}
                  free={free}
                  planName={details.name}
                  prefill={{
                    name: `${candidate.first_name} ${candidate.last_name}`,
                    email: candidate.email,
                    contact: candidate.phone,
                  }}
                />
              </div>
            )}
          </aside>
        </div>

        <p className="mt-4 flex max-w-4xl items-start gap-2 text-sm leading-6 text-muted-foreground">
          {free ? "No payment needed." : "Pay securely via Razorpay."}{" "}
          We&apos;ll remind you 15 days before it ends, and you can renew once
          it does.
        </p>
      </main>
    </div>
  );
}
