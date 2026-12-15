type NamedCandidate = {
  id: string;
  first_name: string;
  last_name: string;
  created_at: string;
};

const nameKey = (c: NamedCandidate) =>
  `${c.first_name} ${c.last_name}`.trim().replace(/\s+/g, " ").toLowerCase();

// Rank by join date among every same-name candidate, not just those with a CV,
// so a label never changes when someone else uploads one.
export function cvLabels(candidates: NamedCandidate[]) {
  const sorted = [...candidates].sort(
    (a, b) => a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id),
  );
  const seen = new Map<string, number>();
  const labels = new Map<string, string>();
  for (const c of sorted) {
    const key = nameKey(c);
    const rank = (seen.get(key) ?? 0) + 1;
    seen.set(key, rank);
    const name = `${c.first_name} ${c.last_name}`.trim().replace(/\s+/g, " ");
    labels.set(c.id, rank === 1 ? `${name}-CV` : `${name} (${rank})-CV`);
  }
  return labels;
}

export const isSameName = (a: NamedCandidate, b: NamedCandidate) => nameKey(a) === nameKey(b);

type ResumeEmbed = { uploaded_pdf_path: string | null };

export const uploadedCvPath = (embed: ResumeEmbed | ResumeEmbed[] | null | undefined) =>
  (Array.isArray(embed) ? embed[0] : embed)?.uploaded_pdf_path ?? null;
