import allowedEmails from "./admin-allowlist.json";

const ADMIN_EMAILS = new Set(allowedEmails.map((email) => email.toLowerCase()));

export function isAllowedAdminEmail(email: string): boolean {
  return ADMIN_EMAILS.has(email.trim().toLowerCase());
}

export { allowedEmails };
