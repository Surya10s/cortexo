import { TimeoutError } from "./errors";

/** Stop waiting for a slow dependency (payment gateway etc.). The underlying call cannot be cancelled. */
export function withTimeout<T>(p: Promise<T>, ms: number, label: string): Promise<T> {
  let t: ReturnType<typeof setTimeout>;
  const timer = new Promise<never>((_, rej) => { t = setTimeout(() => rej(new TimeoutError(label)), ms); });
  return Promise.race([p, timer]).finally(() => clearTimeout(t));
}
