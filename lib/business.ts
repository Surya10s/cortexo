/**
 * YOUR BUSINESS DETAILS - fill in what is true, leave the rest as null.
 *
 * Shoppers never see an empty field: anything null is simply left out of the live site. On your own computer and on preview
 * deployments a dashed "To add" note marks each gap, and Admin > Dashboard lists them all.
 * Only write what you can prove. Never add a certificate, material or safety claim without the document.
 */

export const business = {
  legalName: "Little Leap",
  address:
    "No. 8C, Pillaiyar Koil Street, Naduvankarai, Anna Nagar, Chennai, Tamil Nadu - 600040",
  phone: "+91 9361109264",
  supportHours: "10 am to 5pm",
  gstin: null as string | null,

  grievanceOfficer: null as {
    name: "surya";
    email: "kandansuryamass@gmail.com";
    phone?: "9361109264";
  } | null,

  founder: {
    name: "surya k",
    story: "just trying ",
  },

  returnDays: 7,

  returnConditions: [
    "Returns must be requested within 7 days of delivery.",
    "An unboxing video is mandatory for return or refund requests.",
    "Products must be unused and returned in their original packaging.",
    "Damaged, defective or incorrect products must be reported with supporting photos or video."
  ],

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
