# watched-together-web
Web client for Watched Together - a shared watch tracker built with React, Supabase and GitHub Pages.

## Development

Built with React + TypeScript + Vite (React Compiler enabled).

```bash
npm install
npm run dev      # start dev server
npm run build    # type-check and build to dist/
npm run lint     # run oxlint
```

### Environment variables

Movies and TV shows come from [TheTVDB](https://thetvdb.com/) (API v4), and
accounts are handled by [Supabase](https://supabase.com/). Create a `.env.local`
file in the project root:

```bash
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_TVDB_PROXY_URL=https://svzsxjhqgxwtlwuebivd.supabase.co/functions/v1/tvdb-proxy
```

**Do not put the TheTVDB key here.** Anything named `VITE_*` is embedded in the
browser bundle. The key lives in Supabase Edge Function secrets; see the
[`watched-together-supabase`](../watched-together-supabase) project for the
`tvdb-proxy` function and setup commands. The anon key is public by design —
protect your data with Row Level Security.

Values are read by the client at build time, so restart the dev server (and
rebuild before deploying) after changing them. `.env.local` is gitignored.

If email confirmation is enabled in Supabase, new users confirm their address
before signing in; otherwise registration signs them in immediately.

## Publishing to GitHub Pages

The site is served from the `gh-pages` branch.

1. In the repository settings, open **Pages → Build and deployment**, select
   **Deploy from a branch**, choose the `gh-pages` branch with `/ (root)` as the
   folder, and save.
2. From the repository root, run:

   ```bash
   npm run deploy
   ```

This builds the production bundle into `dist/` (via `predeploy`) and pushes it to
the `gh-pages` branch. The push requires write access to `origin`.

Site URL: https://watched-together.github.io/
