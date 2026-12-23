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
  supportHours: "10 am to 5 pm",
  /** The number behind the "Chat with us" button. Must be on WhatsApp and answered during supportHours. null hides the button. */
  whatsapp: "+91 9361109264" as string | null,
  gstin: null as string | null,

  /** Shown on the Contact section once filled in, e.g. { name: "Full name", email: "grievance@littelleap.in", phone: "+91 ..." } */
  grievanceOfficer: null as { name: string; email: string; phone?: string } | null,

founder: {
  name: "Surya K" as string | null,
  story:
    "I started Little Leap out of a concern about how much time children were spending on phones and screens, and a belief that childhood should be filled with more meaningful, hands-on experiences. I wanted to make it easier for parents to discover thoughtfully curated wooden and educational toys that encourage children to explore, imagine, build, think and develop through play.",
},
  returnDays: 7,

  /** Shown on /info#returns, one block each. Have it checked against Indian consumer-protection rules before relying on it. */
  returnConditions: [
    { title: "It arrived damaged", text: "Send us photos of the toy and the box. We will arrange a replacement if we have one, or a refund." },
    { title: "We sent the wrong toy", text: "Send us a photo of what arrived. We will arrange the right toy or a refund." },
    { title: "It doesn’t work as it should", text: "Tell us what is wrong, with photos or a short video. We will arrange a replacement if we have one, or a refund." },
    { title: "You changed your mind", text: "You can return a toy that is unused and in its original packaging." },
  ],

  dispatchTime: "1–3 business days",
};


/** What the shop stands for, used wherever the founder's own story is still missing. */
export const brandStory = [
  "Childhood deserves more than a screen. Children need time to touch, build, explore, experiment and let their imagination grow.",
  "At Little Leap, we keep our collection thoughtfully curated, choosing toys that encourage meaningful play, curiosity, creativity and problem-solving.",
];

/** WhatsApp chat link with a message already typed, or null when no number is set. */
export function whatsappUrl(message: string): string | null {
  const n = business.whatsapp?.replace(/\D/g, "");
  return n ? `https://wa.me/${n}?text=${encodeURIComponent(message)}` : null;
}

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
