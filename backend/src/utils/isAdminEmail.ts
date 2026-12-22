// isAdminEmail — true when the email is listed in the ADMIN_EMAILS env var.
//
// ADMIN_EMAILS is a comma-separated list, e.g. "me@example.com, friend@example.com".
// Admins sign in like any other user; this list is what unlocks the moderation page.
//
// The match is EXACT (only the spaces around each list entry are ignored).
// Registration stores an email exactly as typed and does not verify it, so
// "Admin@Example.com" is a different account from "admin@example.com" — treating
// them as the same would let anyone register a look-alike address and become admin.
// List each admin exactly as their (already registered) account email is written.
export const isAdminEmail = (email: string): boolean => {
  const adminEmails = (process.env.ADMIN_EMAILS || '')
    .split(',')
    .map((e) => e.trim())
    .filter(Boolean);

  return adminEmails.includes(email);
};
