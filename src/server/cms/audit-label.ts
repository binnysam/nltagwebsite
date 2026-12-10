/**
 * Who an audit row shows. The log stores the account id; the screen shows the account's display
 * name, or its email address when the name is empty (accounts made through the mailbox-first
 * sign-up have no name), and "System" (null here) only when no account did it.
 */
export function auditActorLabel(name: string | null | undefined, email: string | null | undefined): string | null {
  const n = name?.trim();
  if (n) return n;
  const e = email?.trim();
  return e ? e : null;
}
