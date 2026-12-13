import { describe, expect, it, vi } from "vitest";

const roleRef = { value: "client" };

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (name === "tl_role" ? { value: roleRef.value } : undefined),
  }),
}));

vi.mock("@/lib/meko/transport", () => ({
  withMeko: vi.fn(() => {
    throw new Error("Meko must not be called before the role check");
  }),
}));

import { withMeko } from "@/lib/meko/transport";
import { POST as prepare } from "../../app/api/prepare/route";
import { POST as capture } from "../../app/api/capture/route";
import { POST as decide } from "../../app/api/decide/route";
import { POST as plan } from "../../app/api/plan/route";
import { POST as summary } from "../../app/api/client-summary/route";
import { POST as gaps } from "../../app/api/gaps/route";

function post(body: unknown): Request {
  return new Request("http://localhost/api/test", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("role routing on every write route", () => {
  it("prepare: the client view is refused with 403", async () => {
    roleRef.value = "client";
    const response = await prepare(post({ clientId: "maya" }));
    expect(response.status).toBe(403);
    expect(withMeko).not.toHaveBeenCalled();
  });

  it("capture: the client view is refused with 403", async () => {
    roleRef.value = "client";
    const response = await capture(post({ clientId: "maya", notes: "a".repeat(40) }));
    expect(response.status).toBe(403);
  });

  it("decide: the client view is refused with 403", async () => {
    roleRef.value = "client";
    const response = await decide(post({ clientId: "maya", proposalId: "p", action: "share", text: "t" }));
    expect(response.status).toBe(403);
  });

  it("plan: the client view is refused with 403", async () => {
    roleRef.value = "client";
    const response = await plan(post({ clientId: "maya" }));
    expect(response.status).toBe(403);
  });

  it("client summary: the client view is refused with 403", async () => {
    roleRef.value = "client";
    const response = await summary(post({ clientId: "maya", action: "draft" }));
    expect(response.status).toBe(403);
  });

  it("gaps: the client view is refused with 403", async () => {
    roleRef.value = "client";
    const response = await gaps(post({ clientId: "maya", logId: "l", fact: "a fact long enough" }));
    expect(response.status).toBe(403);
  });

  it("decide: an associate cannot promote to shared memory", async () => {
    roleRef.value = "associate";
    const response = await decide(post({ clientId: "maya", proposalId: "p", action: "share", text: "t" }));
    expect(response.status).toBe(403);
  });
});
