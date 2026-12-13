import type { DatapackKind, Role } from "../types";

export const ROLES: Role[] = ["advisor", "associate", "compliance", "client"];

export const ROLE_LABELS: Record<Role, string> = {
  advisor: "Advisor",
  associate: "Associate",
  compliance: "Compliance",
  client: "Client view",
};

const readMatrix: Record<Role, DatapackKind[]> = {
  advisor: ["firm", "working", "shared"],
  associate: ["firm", "working", "shared"],
  compliance: ["firm", "working", "shared"],
  client: ["shared"],
};

const writeMatrix: Record<Role, DatapackKind[]> = {
  advisor: ["firm", "working", "shared"],
  associate: ["working"],
  compliance: [],
  client: [],
};

export function isRole(value: unknown): value is Role {
  return typeof value === "string" && (ROLES as string[]).includes(value);
}

export function canRead(role: Role, kind: DatapackKind): boolean {
  return readMatrix[role].includes(kind);
}

export function canWrite(role: Role, kind: DatapackKind): boolean {
  return writeMatrix[role].includes(kind);
}

/** The client view agent is only ever constructed with these datapack kinds. */
export function allowedDatapackKinds(role: Role): DatapackKind[] {
  return readMatrix[role];
}
