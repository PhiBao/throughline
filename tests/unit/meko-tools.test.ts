import { describe, expect, it, vi } from "vitest";
import type { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { callMeko } from "../../lib/meko/transport";
import { addMemory, createConversation, searchMemory } from "../../lib/meko/tools";

function fakeClient(reply: unknown) {
  return {
    callTool: vi.fn(async () => ({
      content: [{ type: "text", text: typeof reply === "string" ? reply : JSON.stringify(reply) }],
      isError: false,
    })),
  } as unknown as Client;
}

const ctx = { datapackId: "dp-1", agentId: "agent-1", conversationId: "conv-1" };

describe("Meko tool layer", () => {
  it("normalises conversation_create's top-level id", async () => {
    const client = fakeClient({ id: "conv-9", title: "run" });
    await expect(
      createConversation(client, { datapackId: "dp-1", agentId: "a", title: "run" }),
    ).resolves.toBe("conv-9");
  });

  it("normalises memory_add results into ids", async () => {
    const client = fakeClient({ results: [{ id: "mem-1" }, { id: "mem-2" }] });
    await expect(addMemory(client, ctx, "A fact", { kind: "memory" })).resolves.toEqual([
      "mem-1",
      "mem-2",
    ]);
  });

  it("sends metadata as a JSON string, not an object", async () => {
    const client = fakeClient({ results: [] });
    await addMemory(client, ctx, "A fact", { kind: "memory", n: 2 });
    const call = (client.callTool as ReturnType<typeof vi.fn>).mock.calls[0][0];
    expect(typeof call.arguments.metadata).toBe("string");
    expect(JSON.parse(call.arguments.metadata)).toEqual({ kind: "memory", n: 2 });
  });

  it("returns memory search rows", async () => {
    const client = fakeClient({ results: [{ id: "mem-1", memory: "Warm paper", score: 0.9 }] });
    const rows = await searchMemory(client, ctx, "visual direction");
    expect(rows[0].memory).toBe("Warm paper");
  });

  it("maps Meko's error envelope instead of throwing a transport error", async () => {
    const client = fakeClient({ error: { code: "LIMIT_REACHED", detail: "quota exceeded" } });
    const result = await callMeko(client, "memory_search", { query: "x" });
    expect(result.ok).toBe(false);
    expect(result.error?.code).toBe("LIMIT_REACHED");
    expect(result.error?.retryable).toBe(false);
  });

  it("marks rate-limit errors as retryable", async () => {
    const client = fakeClient({ error: { code: "RATE_LIMITED", detail: "slow down" } });
    const result = await callMeko(client, "memory_search", { query: "x" });
    expect(result.error?.retryable).toBe(true);
  });
});
