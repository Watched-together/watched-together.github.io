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
