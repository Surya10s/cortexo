import { formatINR } from "./constants";
import { colors, spellName } from "../theme/theme.config"; // email brand colors follow the site theme
import { orderRef } from "./orderLinks";
import type { EmailMessage, NotificationKind } from "./email";

export type OrderForEmail = {
  id: string; accessToken: string; orderNumber: number; customerName: string;
  subtotal: number; discount: number; prepaidDiscount: number; shippingFee: number; total: number;
  addressLine1: string; addressLine2: string | null; city: string; state: string; pincode: string;
  trackingCarrier: string | null; trackingNumber: string | null;
  items: { name: string; price: number; quantity: number }[];
  giftNote?: string | null;
};

type Env = Record<string, string | undefined>;

export const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

/** Header-safe single line (subjects must not contain line breaks). */
const oneLine = (s: string) => s.replace(/[\r\n\t]+/g, " ").replace(/ {2,}/g, " ").trim();

const firstName = (name: string) => oneLine(name.trim().split(/\s+/)[0] ?? "") || "there";

/**
 * Public site address used in every email link. Order: NEXT_PUBLIC_SITE_URL, SITE_URL, Vercel's production domain,
 * and only then localhost (local development). Read at send time, so changing the env var fixes queued emails too.
 */
export function siteUrl(env: Env = process.env) {
  const vercel = env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  const raw = env.NEXT_PUBLIC_SITE_URL?.trim() || env.SITE_URL?.trim() || (vercel ? `https://${vercel}` : "") || "http://localhost:3000";
  return raw.replace(/\/+$/, "");
}

/** True when links would point at this computer instead of the live shop (never acceptable in production emails). */
export function isLocalSiteUrl(url: string) {
  try {
    const h = new URL(url).hostname;
    return h === "localhost" || h === "0.0.0.0" || h === "::1" || h === "[::1]" || h.startsWith("127.") || h.endsWith(".local");
  } catch {
    return true;
  }
}

const storeName = (env: Env) => oneLine(spellName(env.NEXT_PUBLIC_STORE_NAME || "Shop"));

const reviewTarget = (names: string[]) =>
  names.length === 0 ? "your order" : names.length === 1 ? names[0] : `${names[0]} and ${names.length - 1} more`;

type Block = { html: string; text: string };

function layout(env: Env, o: { heading: string; intro: string; blocks: Block[]; button?: { label: string; url: string } }): { html: string; text: string } {
  const store = escapeHtml(storeName(env));
  const support = env.NEXT_PUBLIC_SUPPORT_EMAIL?.trim();
  const btn = o.button
    ? `<p style="margin:24px 0"><a href="${escapeHtml(o.button.url)}" style="display:inline-block;background:${colors.primary};color:${colors.onPrimary};text-decoration:none;font-weight:600;padding:12px 22px;border-radius:8px">${escapeHtml(o.button.label)}</a></p>`
    : "";
  const html = `<!doctype html><html><body style="margin:0;background:#FAF7F0;font-family:Arial,Helvetica,sans-serif;color:#292824">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#FAF7F0"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fff;border-radius:12px;overflow:hidden">
<tr><td style="background:#ffffff;padding:20px 24px 4px;font-size:20px;font-weight:700;color:#292824"><img src="${escapeHtml(siteUrl(env))}/brand/logo.png" width="160" alt="${store}" style="display:block;width:160px;max-width:100%;height:auto;border:0;color:#292824;font-size:20px;font-weight:700"></td></tr>
<tr><td style="padding:28px 24px;font-size:15px;line-height:1.6">
<h1 style="margin:0 0 12px;font-size:22px;line-height:1.3">${escapeHtml(o.heading)}</h1>
<p style="margin:0 0 16px">${escapeHtml(o.intro)}</p>
${o.blocks.map((b) => b.html).join("\n")}${btn}
<p style="margin:24px 0 0;font-size:13px;color:#6B6861">${support ? `Questions? Reply to this email or write to <a href="mailto:${escapeHtml(support)}" style="color:#6B6861">${escapeHtml(support)}</a>.` : "Questions? Just reply to this email."}</p>
</td></tr></table></td></tr></table></body></html>`;
  const text = [o.heading, "", o.intro, "", ...o.blocks.map((b) => b.text), ...(o.button ? ["", `${o.button.label}: ${o.button.url}`] : []), "", support ? `Questions? Write to ${support}.` : "Questions? Just reply to this email."].join("\n");
  return { html, text };
}

function itemsBlock(o: OrderForEmail, withTotals: boolean): Block {
  const rows = o.items.map((i) => `<tr><td style="padding:6px 0;border-bottom:1px solid #EAE6DD">${escapeHtml(i.name)} <span style="color:#6B6861">x ${i.quantity}</span></td><td align="right" style="padding:6px 0;border-bottom:1px solid #EAE6DD;white-space:nowrap">${escapeHtml(formatINR(i.price * i.quantity))}</td></tr>`).join("");
  const line = (label: string, value: string, bold = false) =>
    `<tr><td style="padding:3px 0;${bold ? "font-weight:700;padding-top:8px" : "color:#4A4842"}">${escapeHtml(label)}</td><td align="right" style="padding:3px 0;${bold ? "font-weight:700;padding-top:8px" : ""}">${escapeHtml(value)}</td></tr>`;
  const totals = withTotals
    ? [
        line("Subtotal", formatINR(o.subtotal)),
        ...(o.discount > 0 ? [line("Discount", `-${formatINR(o.discount)}`)] : []),
        line("Shipping", o.shippingFee === 0 ? "Free" : formatINR(o.shippingFee)),
        ...(o.prepaidDiscount > 0 ? [line("Prepaid discount", `-${formatINR(o.prepaidDiscount)}`)] : []),
        line("Total paid", formatINR(o.total), true),
      ]
    : [];
  const textLines = [
    ...o.items.map((i) => `- ${oneLine(i.name)} x ${i.quantity}: ${formatINR(i.price * i.quantity)}`),
    ...(withTotals ? [`Total paid: ${formatINR(o.total)}`] : []),
  ];
  return {
    html: `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;margin:0 0 16px">${rows}${totals.join("")}</table>`,
    text: textLines.join("\n"),
  };
}

function addressBlock(o: OrderForEmail): Block {
  const lines = [o.customerName, o.addressLine1, o.addressLine2, `${o.city}, ${o.state} ${o.pincode}`].filter((x): x is string => !!x && !!x.trim());
  return {
    html: `<p style="margin:0 0 4px;font-weight:700">Delivering to</p><p style="margin:0 0 16px;color:#4A4842">${lines.map(escapeHtml).join("<br>")}</p>`,
    text: `Delivering to:\n${lines.join("\n")}`,
  };
}

function giftBlock(o: OrderForEmail): Block[] {
  const note = o.giftNote?.trim();
  if (!note) return [];
  return [{
    html: `<p style="margin:0 0 4px;font-weight:700">Your gift message</p><p style="margin:0 0 16px;color:#4A4842">${escapeHtml(note).replace(/\n/g, "<br>")}</p>`,
    text: `Your gift message:\n${note}`,
  }];
}

export function buildEmail(kind: NotificationKind, o: OrderForEmail, env: Env = process.env): EmailMessage {
  const base = siteUrl(env);
  const name = firstName(o.customerName);
  const ref = orderRef(o);
  const store = storeName(env);
  switch (kind) {
    case "ORDER_CONFIRMED": {
      const l = layout(env, {
        heading: `Thanks, ${name}! Your order is confirmed`,
        intro: `We have received your payment for order #${o.orderNumber} and we are getting it ready.`,
        blocks: [itemsBlock(o, true), addressBlock(o), ...giftBlock(o)],
        button: { label: "View your order", url: `${base}/o/${encodeURIComponent(ref)}` },
      });
      return { subject: `Order #${o.orderNumber} confirmed | ${store}`, ...l };
    }
    case "ORDER_SHIPPED": {
      const carrier = oneLine(o.trackingCarrier ?? "") || "our courier partner";
      const number = oneLine(o.trackingNumber ?? "");
      const tracking: Block = {
        html: `<p style="margin:0 0 4px;font-weight:700">Tracking</p><p style="margin:0 0 16px;color:#4A4842">${escapeHtml(carrier)}${number ? `<br>Tracking number: <strong>${escapeHtml(number)}</strong>` : "<br>Tracking details will be shared soon."}</p>`,
        text: `Tracking: ${carrier}${number ? `, number ${number}` : " (details will be shared soon)"}`,
      };
      const l = layout(env, {
        heading: `Good news, ${name}! Your order is on its way`,
        intro: `Order #${o.orderNumber} has been shipped.`,
        blocks: [tracking, itemsBlock(o, false), addressBlock(o)],
        button: { label: "Track your order", url: `${base}/o/${encodeURIComponent(ref)}` },
      });
      return { subject: `Order #${o.orderNumber} has shipped | ${store}`, ...l };
    }
    case "REVIEW_REQUEST": {
      const what = reviewTarget(o.items.map((i) => oneLine(i.name)));
      const l = layout(env, {
        heading: `How did you like it, ${name}?`,
        intro: `Your order #${o.orderNumber} should have reached you. We would love to hear what you think of ${what}. A short review helps other shoppers and takes under a minute.`,
        blocks: [],
        button: { label: "Write a review", url: `${base}/r/${encodeURIComponent(ref)}` },
      });
      return { subject: `How was your order #${o.orderNumber}? | ${store}`, ...l };
    }
  }
}
