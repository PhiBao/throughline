# Deployment

- **Production:** https://throughline-one-delta.vercel.app
- **Repository:** https://github.com/PhiBao/throughline
- **Vercel project:** `throughline` (scope `kiters-projects-e9e82f9c`)
- **Protection:** Vercel Authentication is disabled so judges can open the app logged out.

## Environment variables (names only, set in Vercel for production and preview)

`MEKO_API_KEY`, `MEKO_MCP_URL`, `MEKO_API_BASE_URL`, `LLM_API_KEY`, `LLM_BASE_URL`, `LLM_MODEL`

Values are never in the repository. Locally they live in `.env` (gitignored).

## Commands

```bash
vercel link --project throughline
vercel --prod --yes
```

## Health

`GET /api/health` on production:

```json
{"app":"throughline","meko":"ok","llm":"configured","memoryKey":"configured"}
```

## Notes

- The pnpm 11 install needs `allowBuilds: { esbuild: true }` in `pnpm-workspace.yaml`; without it Vercel fails the install with `ERR_PNPM_IGNORED_BUILDS`.
- Meko REST is rate limited per token; datapack resolution is cached in-process for 120 seconds.
- `throughline.vercel.app` belongs to another project; the project's own alias is `throughline-one-delta.vercel.app`.
