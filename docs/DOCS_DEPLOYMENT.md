# Docs deployment (Cloudflare Pages)

The docs app (`apps/docs`) is a static Vite build and is deployed with Cloudflare Pages' Git integration. No secret is stored in GitHub.

## Cloudflare Pages settings

| Setting | Value |
|---|---|
| Production branch | `main` (updates on each release) |
| Preview branches | `develop` and pull requests (one preview URL each) |
| Root directory | repository root |
| Build command | `npm run build:pages` |
| Build output directory | `apps/docs/dist` |
| Node version | 20 (read from `.nvmrc`) |

Cloudflare runs `npm clean-install` itself before the build command. `build:pages` restores Rollup's Linux native package first (the lockfile was generated on Windows, npm/cli#4828; CI does the same), then runs `npm run build`, which builds `@digvation/ui` and then the docs. Routing is hash based, so no redirect rules are required.

## Custom domain

Pages project, Custom domains, add the chosen subdomain of the Digvation domain. Cloudflare issues the certificate and creates the DNS record when the domain is on Cloudflare.

## Restricting access (optional)

To keep the docs internal, add a Cloudflare Access application for the Pages domain (and `*.pages.dev` previews).
