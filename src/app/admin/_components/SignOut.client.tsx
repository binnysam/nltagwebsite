"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";

/** Ends this session and returns to the sign-in page. */
export function SignOut({ className }: { className?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button" className={className} disabled={busy}
      onClick={async () => {
        setBusy(true);
        await authClient.signOut();
        router.push("/en/sign-in");
      }}
    >
      Sign out
    </button>
  );
}
