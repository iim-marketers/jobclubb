import Link from "next/link";
import {
  ArrowRight,
  Check,
  Eye,
  FileText,
  LifeBuoy,
  Lock,
  Mail,
  Receipt,
} from "lucide-react";

import { DashboardHeader, Panel } from "@/components/candidate/dashboard-ui";
import { MembershipOverview } from "@/components/candidate/membership-overview";
import { CANDIDATE_HOME } from "@/components/candidate/nav";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  CHECKOUT_PATH,
  MEMBERSHIP_DAYS,
  PLAN_DETAILS,
  priceLabel,
} from "@/lib/membership";
import { cn } from "@/lib/utils";
import { requireMember } from "@/server/auth/current-candidate";
import { getMembershipPayments } from "@/server/candidates/membership";
import { getCandidateEmporiumBatch } from "@/server/emporium/batches";
import { batchLabel } from "@/lib/emporium";
import { getSavedResume } from "@/server/resume/ats-resume";

export const metadata = { title: "Membership — JobClubb" };

const SUPPORT_EMAIL = "support@jobclubb.com";

const formatDate = (d: Date) =>
  new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(d);

const formatAmount = (paise: number, currency: string) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(paise / 100);

export default async function MembershipPage() {
  const candidate = await requireMember(`${CANDIDATE_HOME}/membership`, {
    allowLapsed: true,
  });
  const emporium = candidate.membership_plan === "emporium";
  const [resume, payments, batch] = await Promise.all([
    getSavedResume(candidate.id),
    getMembershipPayments(candidate.id),
    emporium ? getCandidateEmporiumBatch(candidate.id) : null,
  ]);

  const plan = PLAN_DETAILS[candidate.membership_plan];
  const expiresAt = new Date(candidate.membership_expires_at);
  const startedAt = new Date(expiresAt);
  startedAt.setDate(startedAt.getDate() - MEMBERSHIP_DAYS);
  // A day's slack for the timezone the expiry was computed in.
  const termPayment = payments.find(
    (p) => new Date(p.paidAt).getTime() >= startedAt.getTime() - 86_400_000,
  );
  const daysLeft = Math.max(
    Math.ceil((expiresAt.getTime() - new Date().getTime()) / 86_400_000),
    0,
  );
  const locked = candidate.lapsed;

  return (
    <div className="space-y-6">
      <DashboardHeader
        title="Membership"
        description={
          locked
            ? "Your membership has expired. Renew to unlock everything again."
            : "Your plan, what it unlocks, and how much of it you've used."
        }
      />

      <MembershipOverview
        name={`${candidate.first_name} ${candidate.last_name}`}
        planName={plan.name}
        badge={plan.badge}
        price={
          batch
            ? `Included with ${batchLabel(batch.location, batch.batchNo)}`
            : emporium
              ? "Included"
              : priceLabel(termPayment?.amount ?? 0)
        }
        code={candidate.code}
        startedAt={startedAt}
        expiresAt={expiresAt}
        daysLeft={daysLeft}
        lapsedAccessUntil={candidate.lapsedAccessUntil}
      />

      <section aria-labelledby="benefits-heading">
        <div className="mb-4">
          <h2
            id="benefits-heading"
            className="font-head text-lg font-bold tracking-tight"
          >
            Your benefits
          </h2>
          <p className="text-sm text-muted-foreground">
            Everything your membership unlocks, and where you stand on each.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          <BenefitCard
            icon={FileText}
            title="AI-built ATS resume"
            description={
              resume
                ? `Tailored for ${resume.targetRole}.`
                : "Generate a resume that clears applicant tracking systems."
            }
            href={locked ? CHECKOUT_PATH : `${CANDIDATE_HOME}/resume`}
            cta={
              locked ? "Renew to unlock" : resume ? "View resume" : "Build resume"
            }
          >
            {locked ? (
              <LockedBadge />
            ) : (
              <span
                className={cn(
                  "inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-head text-xs font-bold",
                  resume
                    ? "bg-good/12 text-good"
                    : "bg-muted text-muted-foreground",
                )}
              >
                {resume && <Check className="size-3" strokeWidth={3} />}
                {resume ? "Generated" : "Not generated yet"}
              </span>
            )}
          </BenefitCard>

          <BenefitCard
            icon={Eye}
            title="Full job details"
            description="Salary, employer info and contact details on every listing."
            href={locked ? CHECKOUT_PATH : "/jobs"}
            cta={locked ? "Renew to unlock" : "Browse jobs"}
          >
            {locked ? (
              <LockedBadge />
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-good/12 px-2.5 py-1 font-head text-xs font-bold text-good">
                <Check className="size-3" strokeWidth={3} /> Unlocked
              </span>
            )}
          </BenefitCard>

          <BenefitCard
            icon={LifeBuoy}
            title="Priority support"
            description="Replies within 24 hours, until you're hired."
            href={`mailto:${SUPPORT_EMAIL}`}
            cta="Email support"
          >
            <p className="flex items-center gap-1.5 truncate text-sm font-medium">
              <Mail className="size-3.5 flex-none text-muted-foreground" />
              {SUPPORT_EMAIL}
            </p>
          </BenefitCard>
        </div>
      </section>

      <Panel title="Billing" description="Your payment history">
        {payments.length === 0 ? (
          <div className="flex flex-col items-center rounded-2xl border border-dashed border-border px-4 py-10 text-center">
            <span className="flex size-10 items-center justify-center rounded-xl bg-muted text-muted-foreground">
              <Receipt className="size-4.5" />
            </span>
            <p className="mt-3 font-head text-sm font-bold">No payments yet</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {emporium
                ? "Your membership is included with your Emporium batch. Renewals you pay for will show up here."
                : "Membership payments you make will show up here."}
            </p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-border">
            <Table>
              <TableHeader className="bg-muted/40">
                <TableRow className="hover:bg-transparent">
                  <TableHead className="h-11 px-3 text-xs font-semibold text-muted-foreground">
                    Invoice no.
                  </TableHead>
                  <TableHead className="h-11 px-3 text-xs font-semibold text-muted-foreground">
                    Date
                  </TableHead>
                  <TableHead className="hidden h-11 px-3 text-xs font-semibold text-muted-foreground md:table-cell">
                    Plan
                  </TableHead>
                  <TableHead className="hidden h-11 px-3 text-xs font-semibold text-muted-foreground lg:table-cell">
                    Payment ID
                  </TableHead>
                  <TableHead className="h-11 px-3 text-right text-xs font-semibold text-muted-foreground">
                    Amount
                  </TableHead>
                  <TableHead className="h-11 px-3 text-right text-xs font-semibold text-muted-foreground">
                    Status
                  </TableHead>
                  <TableHead className="h-11 px-3 text-right text-xs font-semibold text-muted-foreground">
                    Invoice
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments.map((payment) => (
                  <TableRow key={payment.invoiceNumber}>
                    <TableCell className="px-3 py-3.5 font-mono text-xs font-semibold whitespace-nowrap">
                      {payment.invoiceNumber}
                    </TableCell>
                    <TableCell className="px-3 py-3.5 whitespace-nowrap">
                      {formatDate(new Date(payment.paidAt))}
                    </TableCell>
                    <TableCell className="hidden px-3 py-3.5 font-head font-bold md:table-cell">
                      {PLAN_DETAILS[payment.plan].name}
                    </TableCell>
                    <TableCell className="hidden px-3 py-3.5 font-mono text-xs text-muted-foreground lg:table-cell">
                      {payment.amount ? payment.paymentId : "—"}
                    </TableCell>
                    <TableCell className="px-3 py-3.5 text-right font-head font-bold">
                      {payment.amount ? (
                        <>
                          {formatAmount(payment.amount, payment.currency)}
                          <span className="block text-[11px] font-normal text-muted-foreground">
                            incl. GST
                          </span>
                        </>
                      ) : (
                        "₹0"
                      )}
                    </TableCell>
                    <TableCell className="px-3 py-3.5 text-right">
                      <span className="inline-flex items-center gap-1 rounded-full bg-good/12 px-2.5 py-1 font-head text-xs font-bold text-good">
                        <Check className="size-3" strokeWidth={3} />{" "}
                        {payment.amount ? "Paid" : "Free"}
                      </span>
                    </TableCell>
                    <TableCell className="px-3 py-3.5 text-right">
                      <a
                        href={`/api/invoices/${payment.paymentId}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`View invoice ${payment.invoiceNumber}`}
                        className="inline-flex items-center gap-1 font-head text-xs font-bold text-brand hover:text-brand-dark hover:underline"
                      >
                        <Eye className="size-3.5" /> View
                      </a>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </Panel>
    </div>
  );
}

function LockedBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 font-head text-xs font-bold text-muted-foreground">
      <Lock className="size-3" strokeWidth={3} /> Locked
    </span>
  );
}

function BenefitCard({
  icon: Icon,
  title,
  description,
  href,
  cta,
  className,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  href: string;
  cta: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <article
      className={cn(
        "flex min-w-0 flex-col rounded-3xl border border-border bg-card p-5 sm:p-6",
        className,
      )}
    >
      <div className="flex items-start gap-3">
        <span className="flex size-10 flex-none items-center justify-center rounded-xl bg-brand/10 text-brand">
          <Icon className="size-4.5" />
        </span>
        <div className="min-w-0">
          <h3 className="font-head font-bold tracking-tight">{title}</h3>
          <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>
        </div>
      </div>
      <div className="mt-5 flex-1">{children}</div>
      <Link
        href={href}
        className="group mt-4 inline-flex items-center gap-1 self-start font-head text-sm font-bold text-brand hover:text-brand-dark"
      >
        {cta}
        <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
      </Link>
    </article>
  );
}
