import { describe, expect, it } from "vitest";
import { ROLES, canRead, canWrite } from "../../lib/auth/roles";
import type { DatapackKind, Role } from "../../lib/types";

const kinds: DatapackKind[] = ["firm", "working", "shared"];

const expectedRead: Record<Role, DatapackKind[]> = {
  advisor: ["firm", "working", "shared"],
  associate: ["firm", "working", "shared"],
  compliance: ["firm", "working", "shared"],
  client: ["shared"],
};

const expectedWrite: Record<Role, DatapackKind[]> = {
  advisor: ["firm", "working", "shared"],
  associate: ["working"],
  compliance: [],
  client: [],
};

describe("role -> datapack matrix", () => {
  it("matches the documented matrix for all 4 roles x 3 datapack kinds", () => {
    for (const role of ROLES) {
      for (const kind of kinds) {
        expect(canRead(role, kind), `read ${role} ${kind}`).toBe(expectedRead[role].includes(kind));
        expect(canWrite(role, kind), `write ${role} ${kind}`).toBe(expectedWrite[role].includes(kind));
      }
    }
  });

  it("never lets the client view read or write working memory", () => {
    expect(canRead("client", "working")).toBe(false);
    expect(canWrite("client", "working")).toBe(false);
  });

  it("never lets compliance write", () => {
    for (const kind of kinds) expect(canWrite("compliance", kind)).toBe(false);
  });
});
