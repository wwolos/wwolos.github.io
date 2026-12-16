<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Portfolio content (profile, timeline entries) lives in `src/data/portfolio.ts`; components only render it. Why: the owner replaces content without touching layout.
- three.js / React Three Fiber code is loaded with `React.lazy` behind `<ClientOnly>` (see `src/components/portfolio/Timeline.tsx`), never imported statically from a route. Why: routes are server-rendered and WebGL is browser-only.
- The site is static: every route is listed in `pages` in `vite.config.ts` and prerendered, and nothing may need a server at runtime (no server functions, server routes or database). Why: the owner wants a fully static site.
- Board models are GLB files in `public/models/`, referenced per project by `pcb.model` (`/models/<name>.glb`) in the content file; hover descriptions match parts by node name (`pcb.parts[].node`). Never draw a board in code. Why: the owner swaps the model for each PCB project.
- The site is deployed to GitHub Pages at the root of `<user>.github.io` by `.github/workflows/pages.yml` (publishes `.output/public`, where the build writes the site outside Lovable; inside Lovable it is `dist/client`). Everything the site loads must be in the repository or on a public URL: no Lovable-hosted assets (`.asset.json`, `/__l5e/`). Why: those paths do not exist on github.io.
