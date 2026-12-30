# Forma storefront

A responsive React storefront for the existing ASP.NET Core catalog. Built with JavaScript, Vite, React Router, Axios, and Lucide React.

## Run locally

Install Node.js 20.19+ or 22.12+ and pnpm. Start the existing backend using its HTTP development profile, then run

```powershell
cd Frontend
pnpm install
pnpm dev
```

Open the URL printed by Vite. The development server proxies `/api` to `http://localhost:5170` by default. To use another backend address, create a local `.env.local` containing

```text
BACKEND_URL=http://localhost:5170
```

This setting is used by the Vite proxy. For deployment, serve the built files with an SPA fallback to `index.html` and route `/api` to the backend on the same origin.

## Build

```powershell
pnpm build
pnpm preview
```

## Features

- Home, catalog, category and product detail views
- Server-backed search, category filtering, sorting and pagination
- Cart with quantity controls, local persistence and calculated totals
- Checkout review and a not-found page
- Responsive navigation, loading and error states, and lazy product images

Product information comes from the API. The decorative hero artwork is a locally generated illustration. The storefront displays prices in USD as a presentation assumption because the current API does not supply a currency.

## Current limitations

Checkout submission, account screens, customer order history, and the admin dashboard are not included. The existing order flow depends on account integration, and the backend does not yet implement customer-specific order assignment or history. No authorization capabilities are assumed.

The catalog requires a running backend with a working database. A failed request displays a retry state. No sample products are substituted.

## Structure

- `src/components` — reusable UI
- `src/pages` — route views
- `src/services` — catalog API client
- `src/context` — cart state
- `src/hooks` — request lifecycle
- `src/layouts` — storefront shell
- `src/styles` — responsive styling
- `src/utils` — formatting
- `src/assets` — artwork source generator
- `public` — optimized hero artwork
