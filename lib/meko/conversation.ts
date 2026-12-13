import type { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { createConversation, type MekoContext, type NewConversation } from "./tools";

/**
 * Runs one agent turn inside its own Meko conversation, so every retrieval,
 * memory write and reasoning step is attributed and traceable.
 */
export async function runInConversation<T>(
  client: Client,
  input: NewConversation,
  fn: (ctx: MekoContext) => Promise<T>,
): Promise<{ result: T; conversationId: string }> {
  const conversationId = await createConversation(client, input);
  const result = await fn({
    datapackId: input.datapackId,
    agentId: input.agentId,
    conversationId,
  });
  return { result, conversationId };
}
