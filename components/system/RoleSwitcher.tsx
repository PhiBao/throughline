"use client";

import { useRouter } from "next/navigation";
import { ROLE_LABELS, ROLES } from "@/lib/auth/roles";
import type { Role } from "@/lib/types";

export function RoleSwitcher({ role }: { role: Role }) {
  const router = useRouter();
  return (
    <label className="flex items-center gap-2 text-ink-muted">
      <span className="micro">View as</span>
      <span className="relative">
        <select
          value={role}
          onChange={(event) => {
            document.cookie = `tl_role=${event.target.value}; path=/; max-age=31536000; samesite=lax`;
            router.refresh();
          }}
          className="appearance-none rounded-[3px] border border-line bg-paper-raised py-1 pl-2 pr-6 text-[13px] text-ink hover:border-line-strong focus-visible:outline-2 focus-visible:outline-evergreen"
        >
          {ROLES.map((item) => (
            <option key={item} value={item}>
              {ROLE_LABELS[item]}
            </option>
          ))}
        </select>
        <span aria-hidden className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-ink-faint">
          ▾
        </span>
      </span>
    </label>
  );
}
