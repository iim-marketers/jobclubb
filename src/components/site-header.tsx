import Image from "next/image";
import Link from "next/link";
import { LayoutDashboard, Plus } from "lucide-react";

import { CANDIDATE_HOME, candidateNav } from "@/components/candidate/nav";
import { CompanyAvatar } from "@/components/company-avatar";
import { HomeLink } from "@/components/home-link";
import {
  COMPANY_HOME,
  COMPANY_JOBS,
  COMPANY_NAV,
} from "@/components/company/nav";
import { FRANCHISE_NAV } from "@/components/franchise/nav";
import { MobileNav } from "@/components/mobile-nav";
import { ScrollFlag } from "@/components/scroll-flag";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  getCandidateSession,
  getLapsedAccess,
  getMembershipView,
} from "@/server/auth/current-candidate";
import { getCompanySession } from "@/server/auth/current-company";
import { FRANCHISE_HOME } from "@/lib/franchise";
import { getFranchiseSession } from "@/server/franchises/current";

const NAV_LINKS = [
  { label: "Jobs", href: "/jobs" },
  { label: "Companies", href: "/companies" },
  { label: "Membership", href: "/membership" },
  { label: "Franchise", href: "/franchise" },
  { label: "About", href: "/about" },
  { label: "Contact Us", href: "/contact" },
];

const memberNavLinks = (lapsed: boolean) => [
  { label: "Jobs", href: "/jobs" },
  ...candidateNav(lapsed)
    .flatMap((g) => g.items)
    .filter(
      (item) =>
        item.href !== CANDIDATE_HOME &&
        !item.href.endsWith("/membership") &&
        !item.href.endsWith("/settings"),
    )
    .map(({ label, href }) => ({ label, href })),
];

const COMPANY_NAV_LINKS = COMPANY_NAV[0].items
  .filter((item) => item.href !== COMPANY_HOME)
  .map(({ label, href }) => ({ label, href }));

const FRANCHISE_NAV_LINKS = FRANCHISE_NAV[0].items
  .filter((item) => item.href !== FRANCHISE_HOME)
  .map(({ label, href }) => ({ label, href }));

export async function SiteHeader({ search }: { search?: React.ReactNode }) {
  const candidate = await getCandidateSession();
  const company = candidate ? null : await getCompanySession();
  const franchise = candidate || company ? null : await getFranchiseSession();
  const view = candidate ? await getMembershipView() : null;
  const lapsed = view?.kind === "unpaid" && !!(await getLapsedAccess());
  const links = company
    ? COMPANY_NAV_LINKS
    : franchise
      ? FRANCHISE_NAV_LINKS
      : view?.kind === "member" || lapsed
      ? memberNavLinks(lapsed)
      : NAV_LINKS;

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/85 backdrop-blur-md transition-[background-color,border-color,backdrop-filter] duration-300 hero-top:border-transparent hero-top:bg-transparent hero-top:backdrop-blur-none">
      <ScrollFlag />
      <div className="mx-auto flex h-16 max-w-300 items-center gap-3 px-4 sm:px-6 lg:h-[72px] lg:gap-6 xl:gap-8">
        <HomeLink
          aria-label="JobClubb — home"
          className="flex min-w-0 flex-none items-center rounded-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none"
        >
          <Image
            src="/brand/jobclubb-logo.png"
            alt="JobClubb"
            width={142}
            height={26}
            priority
            className="h-5 w-auto object-contain sm:h-6.5 sm:w-35.5 dark:hidden hero-top:hidden"
          />
          <Image
            src="/brand/jobclubb-logo-dark.png"
            alt=""
            aria-hidden
            width={142}
            height={26}
            priority
            className="hidden h-5 w-auto object-contain sm:h-6.5 sm:w-35.5 dark:block hero-top:block"
          />
        </HomeLink>

        {search ? (
          <div className="min-w-0 flex-1 lg:max-w-xl">{search}</div>
        ) : (
          <nav className="hidden flex-1 items-center gap-4 xl:gap-7 transition-[opacity,visibility] duration-300 lg:flex hero-top:invisible hero-top:opacity-0">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="relative py-2 font-head text-sm font-semibold whitespace-nowrap text-muted-foreground transition-colors outline-none hover:text-brand focus-visible:text-brand after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:origin-right after:scale-x-0 after:rounded-full after:bg-brand after:transition-transform after:duration-300 after:ease-out hover:after:origin-left hover:after:scale-x-100 focus-visible:after:origin-left focus-visible:after:scale-x-100 motion-reduce:after:transition-none"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        )}

        <div className="ml-auto flex flex-none items-center gap-2 sm:gap-3">
          {candidate ? (
            <Link
              href="/candidate/dashboard"
              className="hidden items-center gap-2 rounded-full border border-border bg-card py-1 pr-3.5 pl-1 font-head text-sm font-semibold transition-colors hover:border-brand/40 hover:text-brand focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none sm:flex"
            >
              <span className="flex size-7 items-center justify-center rounded-full bg-linear-to-br from-brand to-brand-accent text-[11px] font-extrabold text-white">
                {candidate.firstName[0]}
                {candidate.lastName[0]}
              </span>
              <LayoutDashboard className="size-4 text-muted-foreground" />
              Dashboard
            </Link>
          ) : company ? (
            <>
              <Button
                size="sm"
                className={cn(
                  "hidden bg-brand font-head whitespace-nowrap text-brand-foreground hover:bg-brand-dark",
                  search ? "md:inline-flex" : "sm:inline-flex",
                )}
                nativeButton={false}
                render={<Link href={`${COMPANY_JOBS}/new`} />}
              >
                <Plus className="size-4" />
                Post a job
              </Button>
              <Link
                href={COMPANY_HOME}
                className="hidden items-center gap-2 rounded-full border border-border bg-card py-1 pr-3.5 pl-1 font-head text-sm font-semibold transition-colors hover:border-brand/40 hover:text-brand focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none sm:flex"
              >
                <CompanyAvatar
                  name={company.name}
                  logoUrl={company.logoUrl}
                  className="size-7 text-[11px]"
                />
                <LayoutDashboard className="size-4 text-muted-foreground" />
                Dashboard
              </Link>
            </>
          ) : franchise ? (
            <Link
              href={FRANCHISE_HOME}
              className="hidden items-center gap-2 rounded-full border border-border bg-card py-1 pr-3.5 pl-1 font-head text-sm font-semibold transition-colors hover:border-brand/40 hover:text-brand focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none sm:flex"
            >
              <CompanyAvatar name={franchise.name} logoUrl={null} className="size-7 text-[11px]" />
              <LayoutDashboard className="size-4 text-muted-foreground" />
              Dashboard
            </Link>
          ) : (
            <>
              <Button
                variant="ghost"
                size="sm"
                className="hidden font-head lg:inline-flex hero-top:text-white hero-top:hover:bg-white/10 hero-top:hover:text-white"
                nativeButton={false}
                render={<Link href="/sign-in" />}
              >
                Sign in
              </Button>
              <Button
                size="sm"
                className={cn(
                  "hidden bg-brand font-head whitespace-nowrap text-brand-foreground hover:bg-brand-dark",
                  search ? "md:inline-flex" : "sm:inline-flex",
                )}
                nativeButton={false}
                render={<Link href="/membership" />}
              >
                Become a Member
              </Button>
            </>
          )}
          <MobileNav
            links={links}
            account={
              candidate
                ? { kind: "candidate", ...candidate }
                : company
                  ? { kind: "company", ...company }
                  : franchise
                    ? { kind: "franchise", ...franchise, logoUrl: null }
                    : null
            }
            alwaysVisible={Boolean(search)}
          />
        </div>
      </div>
    </header>
  );
}
