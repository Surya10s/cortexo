/** India Post lookup response -> { city, state }. Pure so it can be unit-tested. */
export type PinInfo = { city: string; state: string };

export const isPincode = (v: string) => /^[1-9]\d{5}$/.test(v);

export function parsePostalResponse(json: unknown): PinInfo | null {
  const first = Array.isArray(json) ? json[0] : null;
  if (!first || first.Status !== "Success" || !Array.isArray(first.PostOffice) || first.PostOffice.length === 0) return null;
  const po = first.PostOffice[0] as { District?: unknown; State?: unknown };
  const city = typeof po.District === "string" ? po.District.trim() : "";
  const state = typeof po.State === "string" ? po.State.trim() : "";
  return city && state ? { city: city.slice(0, 80), state: state.slice(0, 80) } : null;
}
