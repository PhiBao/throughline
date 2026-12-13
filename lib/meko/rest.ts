import { requireEnv } from "../env";

export type DatapackSummary = {
  datapack_id: string;
  datapack_name: string;
  description?: string;
  grant?: string;
};

export type DatapackCounts = {
  datapack_id: string;
  datapack_name: string;
  memory_count: number;
  collective_memory_count: number;
  knowledge_count: number;
  learnings_count: number;
  grant?: string;
};

function headers(): Record<string, string> {
  return {
    Authorization: `Bearer ${requireEnv("MEKO_API_KEY")}`,
    "User-Agent": "throughline/0.1",
    "Content-Type": "application/json",
  };
}

function baseUrl(): string {
  return (process.env.MEKO_API_BASE_URL ?? "https://api.mekodata.ai/api/v1").replace(/\/$/, "");
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${baseUrl()}${path}`, { ...init, headers: headers() });
  if (!response.ok) {
    const body = (await response.text()).slice(0, 300);
    throw new Error(`Meko REST ${init?.method ?? "GET"} ${path} failed ${response.status}: ${body}`);
  }
  return (await response.json()) as T;
}

let datapackCache: { at: number; items: DatapackSummary[] } | null = null;
const DATAPACK_CACHE_MS = 120_000;

/** Cached briefly: every page resolves datapack names, and the token is rate limited. */
export async function restListDatapacks(limit = 100): Promise<DatapackSummary[]> {
  if (datapackCache && Date.now() - datapackCache.at < DATAPACK_CACHE_MS && datapackCache.items.length) {
    return datapackCache.items;
  }
  const json = await request<{ data?: { items?: DatapackSummary[] } }>(`/datapacks?limit=${limit}`);
  const items = json.data?.items ?? [];
  datapackCache = { at: Date.now(), items };
  return items;
}

export async function restFindDatapack(name: string): Promise<DatapackSummary | undefined> {
  const items = await restListDatapacks(1000);
  return items.find((item) => item.datapack_name === name);
}

export async function restCreateDatapack(name: string, description: string): Promise<DatapackSummary> {
  const json = await request<{ data?: DatapackSummary }>("/datapacks", {
    method: "POST",
    body: JSON.stringify({ name, description }),
  });
  if (!json.data?.datapack_id) throw new Error("Meko did not return a datapack id");
  return json.data;
}

export type PromotedMemory = {
  id: string;
  conversation_id?: string;
  agent_id?: string;
  data: string;
  created_at?: string;
  promoted_to_kb_at?: string;
};

export async function restListPromotedMemories(datapackId: string): Promise<PromotedMemory[]> {
  const rows: PromotedMemory[] = [];
  for (let page = 1; page < 50; page++) {
    const json = await request<{ data?: { promoted_memories?: PromotedMemory[]; total?: number } }>(
      `/promoted-memories?datapack_id=${datapackId}&page=${page}&page_size=100`,
    );
    const batch = json.data?.promoted_memories ?? [];
    rows.push(...batch);
    if (!batch.length || rows.length >= (json.data?.total ?? 0)) break;
  }
  return rows;
}

export async function restDeletePromotedMemory(datapackId: string, memoryId: string): Promise<void> {
  await request(`/promoted-memories/${memoryId}?datapack_id=${datapackId}`, { method: "DELETE" });
}

export type MekoDocument = {
  id: string;
  document_name: string;
  status: string;
  size_bytes?: number;
  uploaded_at?: string;
};

export async function restListDocuments(datapackId: string): Promise<MekoDocument[]> {
  const json = await request<{ data?: { items?: MekoDocument[] } }>(
    `/datapacks/${datapackId}/knowledge-bases/documents?page=1&page_size=200`,
  );
  return json.data?.items ?? [];
}

export async function restDescribeDatapack(datapackId: string): Promise<DatapackCounts> {
  const json = await request<{ data?: DatapackCounts }>(`/datapacks/${datapackId}`);
  if (!json.data) throw new Error("Meko returned no datapack");
  return json.data;
}
