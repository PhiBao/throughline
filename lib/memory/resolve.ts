export type ResolvableMemory = { id: string; text: string; note?: string; date?: string };
export type ResolvableDocument = { id: string; name: string };

export type ResolvedSource = {
  id: string;
  kind: "memory" | "document" | "conversation";
  label: string;
  text: string;
  note?: string;
};

/**
 * Resolves the source ids cited by an agent into displayable sources.
 * Unknown ids are returned as unavailable, never invented.
 */
export function resolveSources(input: {
  memoryIds: string[];
  documentIds: string[];
  conversationIds: string[];
  memories: ResolvableMemory[];
  documents: ResolvableDocument[];
}): ResolvedSource[] {
  const memoryById = new Map(input.memories.map((memory) => [memory.id, memory]));
  const documentById = new Map(input.documents.map((doc) => [doc.id, doc]));
  const out: ResolvedSource[] = [];
  for (const id of input.memoryIds) {
    const memory = memoryById.get(id);
    out.push({
      id,
      kind: "memory",
      label: "memory",
      text: memory?.text ?? "Memory unavailable (it may have been removed).",
      note: memory?.note,
    });
  }
  for (const id of input.documentIds) {
    const doc = documentById.get(id);
    out.push({
      id,
      kind: "document",
      label: doc?.name ?? "document",
      text: doc ? `Passage from ${doc.name}` : "Document unavailable.",
    });
  }
  for (const id of input.conversationIds) {
    out.push({ id, kind: "conversation", label: "run", text: `Past agent run ${id}` });
  }
  return out;
}
