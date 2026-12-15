import {
  CandidatesTable,
  type AdminCandidate,
} from "@/components/admin/candidates-table";
import { cvLabels, uploadedCvPath } from "@/lib/candidate-cv";
import { categoryOf } from "@/lib/placements";
import { createAdminClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/server/admin/session";

export const metadata = { title: "Candidates — JobClubb admin" };

export default async function AdminCandidatesPage() {
  await requireAdmin();

  const { data, error } = await createAdminClient()
    .from("candidates")
    .select(
      "id, uid, first_name, last_name, email, phone, city, industries, membership_plan, membership_expires_at, email_verified_at, created_at, emporium_batch_id, franchise_id, franchises (id, name, code), candidate_resumes (uploaded_pdf_path)",
    )
    .order("created_at", { ascending: false });
  if (error) throw error;

  const labels = cvLabels(data);
  const candidates: AdminCandidate[] = data.map((c) => ({
    id: c.id,
    uid: c.uid,
    name: `${c.first_name} ${c.last_name}`,
    email: c.email,
    phone: c.phone,
    city: c.city,
    industries: c.industries,
    plan: c.membership_plan,
    membershipExpiresAt: c.membership_expires_at,
    emailVerified: c.email_verified_at !== null,
    createdAt: c.created_at,
    category: categoryOf(c),
    franchise: c.franchises as unknown as AdminCandidate["franchise"],
    cvLabel: uploadedCvPath(c.candidate_resumes) ? labels.get(c.id)! : null,
  }));

  return (
    <div className="flex-1 space-y-6 px-4 py-6">
      <div>
        <h1 className="font-head text-2xl font-extrabold tracking-tight">
          Candidates
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Everyone who has registered as a candidate, newest first. Fresher
          candidates joined with an Emporium code; franchise candidates were
          registered by a franchise partner.
        </p>
      </div>
      <CandidatesTable candidates={candidates} />
    </div>
  );
}
