import disposableDomains from "disposable-email-domains";
import { normalizeEmail } from "./normalize";

export const ROLE_LOCAL_PARTS = [
  "info", "sales", "support", "admin", "contact", "hello", "office", "team",
  "marketing", "noreply", "no-reply", "billing", "hr", "jobs", "careers",
  "enquiries", "inquiries", "help", "accounts", "webmaster", "postmaster",
] as const;

const ROLE_SET = new Set<string>(ROLE_LOCAL_PARTS);
const DISPOSABLE = new Set<string>(disposableDomains);

export type RowClass = "ok" | "invalid" | "role" | "disposable";

export function classifyRow(email: string): RowClass {
  const e = normalizeEmail(email);
  if (!e) return "invalid";
  const [local, domain] = e.split("@");
  if (DISPOSABLE.has(domain)) return "disposable";
  if (ROLE_SET.has(local)) return "role";
  return "ok";
}
