import { cookies } from "next/headers";
import { isRole } from "./roles";
import type { Role } from "../types";

export async function currentRole(): Promise<Role> {
  const store = await cookies();
  const raw = store.get("tl_role")?.value;
  return isRole(raw) ? raw : "advisor";
}
