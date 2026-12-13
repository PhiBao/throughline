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

export async function restListDatapacks(limit = 100): Promise<DatapackSummary[]> {
  const json = await request<{ data?: { items?: DatapackSummary[] } }>(`/datapacks?limit=${limit}`);
  return json.data?.items ?? [];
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

export async function restDescribeDatapack(datapackId: string): Promise<DatapackCounts> {
  const json = await request<{ data?: DatapackCounts }>(`/datapacks/${datapackId}`);
  if (!json.data) throw new Error("Meko returned no datapack");
  return json.data;
}
