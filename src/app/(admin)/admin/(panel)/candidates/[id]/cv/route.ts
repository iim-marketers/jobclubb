import { cvLabels, isSameName, uploadedCvPath } from "@/lib/candidate-cv";
import { createAdminClient } from "@/lib/supabase/server";
import { isAdmin } from "@/server/admin/session";

export async function GET(_request: Request, ctx: RouteContext<"/admin/candidates/[id]/cv">) {
  if (!(await isAdmin())) return new Response("Please sign in again.", { status: 401 });

  const { id } = await ctx.params;
  const admin = createAdminClient();
  const { data: candidate } = await admin
    .from("candidates")
    .select("id, first_name, last_name, created_at, candidate_resumes (uploaded_pdf_path)")
    .eq("id", id)
    .maybeSingle();
  const path = uploadedCvPath(candidate?.candidate_resumes);
  if (!candidate || !path) return new Response("CV not found.", { status: 404 });

  const [{ data: namesakes }, { data: pdf }] = await Promise.all([
    admin
      .from("candidates")
      .select("id, first_name, last_name, created_at")
      .ilike("last_name", `%${escapeLike(candidate.last_name.trim())}%`),
    admin.storage.from("candidate-resumes").download(path),
  ]);
  if (!pdf) return new Response("CV not found.", { status: 404 });

  const label =
    cvLabels((namesakes ?? []).filter((c) => isSameName(c, candidate))).get(candidate.id) ??
    cvLabels([candidate]).get(candidate.id)!;
  const ascii = label.replace(/[^\x20-\x7e]/g, "_").replace(/["\\]/g, "");

  return new Response(pdf, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${ascii}.pdf"; filename*=UTF-8''${encodeURIComponent(`${label}.pdf`)}`,
      "Cache-Control": "private, no-store",
    },
  });
}

const escapeLike = (value: string) => value.replace(/[\\%_]/g, (c) => `\\${c}`);
