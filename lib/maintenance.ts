import { reconcileUnpaidOrders } from "./orders";
import { afterResponse, processOutbox } from "./notifications";

/** Retries due emails and looks for payments from the last hour whose webhook was missed. */
export async function runMaintenance() {
  const payments = await reconcileUnpaidOrders({ olderThanMin: 10, newerThanMin: 70 });
  return { ...payments, ...(await processOutbox()) };
}

const EVERY_MS = 3 * 60 * 1000;
let last = 0;
/**
 * Runs the same work after a normal request has been answered, at most every 3 minutes per server. Vercel's free plan only
 * schedules daily jobs, so shop and admin activity keeps retries moving in between. An external 5-minute scheduler is still better.
 */
export function maintenanceInBackground() {
  if (Date.now() - last < EVERY_MS) return;
  last = Date.now();
  afterResponse(runMaintenance);
}
