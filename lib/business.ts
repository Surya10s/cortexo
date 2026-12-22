/**
 * YOUR BUSINESS DETAILS - fill in what is true, leave the rest as null.
 *
 * Shoppers never see an empty field: anything null is simply left out of the live site. On your own computer and on preview
 * deployments a dashed "To add" note marks each gap, and Admin > Dashboard lists them all.
 * Only write what you can prove. Never add a certificate, material or safety claim without the document.
 */
export const business = {
  /** Registered or trading name, e.g. "Littel Leap (Proprietor: A. Kumar)" */
  legalName: null as string | null,
  /** Full postal address, one string */
  address: null as string | null,
  /** Customer phone number, e.g. "+91 98765 43210" */
  phone: null as string | null,
  /** e.g. "Monday to Saturday, 10 am to 6 pm" */
  supportHours: null as string | null,
  gstin: null as string | null,
  /** India's e-commerce rules ask shops to name a grievance officer */
  grievanceOfficer: null as { name: string; email: string; phone?: string } | null,

  founder: {
    name: null as string | null,
    /** Two or three sentences in your own words: why you started, how you choose toys. Photo: public/banners/founder.jpg */
    story: null as string | null,
  },

  /** Days a customer has to ask for a return. Also shown to Google. NEXT_PUBLIC_RETURN_DAYS overrides this. */
  returnDays: null as number | null,
  /** e.g. ["Unused and in the original box", "Return shipping is paid by us if the toy arrived damaged"] */
  returnConditions: [] as string[],
  /** Shown on product pages, at checkout and on the info page */
  dispatchTime: "1–3 business days",
};

export function returnDays(): number | null {
  const env = Number(process.env.NEXT_PUBLIC_RETURN_DAYS);
  const n = Number.isInteger(env) && env > 0 ? env : business.returnDays;
  return n && n > 0 ? n : null;
}

/** Everything still missing, in plain words (Admin > Dashboard). */
export function missingBusinessInfo(b: typeof business = business, days: number | null = returnDays()): string[] {
  return [
    !b.legalName && "Business name", !b.address && "Postal address", !b.phone && "Phone number",
    !b.grievanceOfficer && "Grievance officer", !days && "Return period in days", b.returnConditions.length === 0 && "Return conditions",
    !b.founder.name && "Founder name", !b.founder.story && "Founder story",
  ].filter((x): x is string => !!x);
}

/**
 * A toy's BIS licence, read from a "BIS licence: CM/L-1234567" line in its Specifications. The ISI badge appears only when the line
 * holds a real licence number, so the claim can always be checked.
 */
export function bisLicence(specs: [string, string][]): string | null {
  const row = specs.find(([k]) => /^(bis|isi)\b/i.test(k));
  const m = row && /\bCM\/L[-\s]?\d{7,10}\b/i.exec(row[1]);
  return m ? m[0].toUpperCase().replace(/\s/, "-") : null;
}
