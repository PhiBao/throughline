# Spike results

Live Meko MCP smoke test, run 2026-12-13T20:19:43.910Z.

All eight operations passed: conversation_create, memory_add, memory_search, context_search,
conversation_add_message, artifact_put, artifact_get, REST datapack list.

IDs are not secrets; they identify the test run inside the default datapack.

```json
{
  "datapack_id": "8ac42813-efbc-47e1-8a16-33b9bf8fe4bf",
  "conversation_id": "f68f2f558d824b87aadf1e3cbf3d4cb4",
  "memory_add": "{\n  \"results\": [\n    {\n      \"id\": \"f8f72098-e546-44cc-ac93-277d9a35e54e\",\n      \"memory\": \"Spike finding: Throughline's visual direction is warm paper and evergreen ink, not a dark AI dashboard.\",\n      \"event\": \"ADD\",\n      \"actor_id\": null,\n      \"role\": \"user\"\n    }\n  ]\n}",
  "artifact_hash": "a10dada461778eb6cacd206fdd4933df5fec4d2fd0ac58b05e4420444eaca5d6"
}
```

The LLM smoke test is separate (`pnpm verify:llm`). The chosen model is
`Qwen/Qwen3-30B-A3B-Instruct-2507` on Nebius Token Factory: it returned valid schema JSON in
about 2.3s, while `zai-org/GLM-5.3-Flash` spent its whole token budget on reasoning.
