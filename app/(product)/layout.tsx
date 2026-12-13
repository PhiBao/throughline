import Link from "next/link";
import { cookies } from "next/headers";
import { RoleSwitcher } from "@/components/system/RoleSwitcher";
import { isRole } from "@/lib/auth/roles";
import type { Role } from "@/lib/types";

export default async function ProductLayout({ children }: { children: React.ReactNode }) {
  const store = await cookies();
  const raw = store.get("tl_role")?.value;
  const role: Role = isRole(raw) ? raw : "advisor";
  return (
    <div className="min-h-dvh">
      <header className="border-b border-line">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-6 px-6">
          <Link href="/practice" className="flex items-baseline gap-3 no-underline">
            <span className="title tracking-tight text-ink">Throughline</span>
            <span className="micro hidden text-ink-faint sm:inline">Client memory for advisors</span>
          </Link>
          <RoleSwitcher role={role} />
        </div>
      </header>
      {children}
    </div>
  );
}
