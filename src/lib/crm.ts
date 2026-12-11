import "server-only";

export type CrmLead = {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  form: string;
};

export async function sendToCrm(lead: CrmLead) {
  const url = process.env.CRM_FORM_URL;
  const key = process.env.CRM_FORM_KEY;
  if (!url || !key) return false;

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-form-key": key },
      body: JSON.stringify(lead),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      console.error("[crm] lead not saved", res.status, await res.text());
    }
    return res.ok;
  } catch (error) {
    console.error("[crm] lead not saved", error);
    return false;
  }
}
