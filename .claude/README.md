# skills-claude

Konfigurasi Claude Code (plugin + skills) untuk projek WeReadQuran.

## Plugin (dipasang automatik melalui `.claude/settings.json`)

- **supabase**: skill `supabase`, `supabase-postgres-best-practices` + MCP
- **netlify**: skill Netlify (deploy, functions, forms, identity, dll.)
- **21st**: skill `21st-ui` + MCP 21st.dev (perlukan API key dari 21st.dev/mcp)
- **security-guidance** (Anthropic): semakan keselamatan kod
- **superpowers** (obra/superpowers-marketplace)
- **example-skills** (anthropics/skills): termasuk `webapp-testing` dan `web-artifacts-builder`

Bila repo ini dibuka dalam Claude Code, anda akan diminta untuk mempercayai folder dan memasang plugin di atas.

## Skills (dalam `.claude/skills/`)

- `vercel-react-best-practices` (vercel-labs/agent-skills)
- `accessibility`, `best-practices`, `core-web-vitals`, `performance`, `seo`, `web-quality-audit` (addyosmani/web-quality-skills)

## Next.js

`next-best-practices` sudah tidak wujud sebagai skill. Untuk Next.js 16.3+, `next dev` menjana `AGENTS.md`/`CLAUDE.md` secara automatik. Untuk versi lama:

```bash
npx @next/codemod@canary agents-md
```

## Guna dalam projek website

Salin folder `.claude/` ke akar repo website anda dan commit.
