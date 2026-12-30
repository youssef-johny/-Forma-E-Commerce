# Forma E-Commerce

Forma is a portfolio-oriented e-commerce project with an ASP.NET Core API, SQL Server persistence, and a responsive React storefront. The repository includes the backend, storefront, automated order-rule checks, and a repeatable demo catalog seed.

## Project structure

| Folder | Purpose |
|---|---|
| `tsetRESTAPI/` | ASP.NET Core controllers, EF Core entities, models, and migrations |
| `Frontend/` | React and Vite storefront |
| `tsetRESTAPI.Tests/` | Order-rule checks and catalog integration script |
| `tools/catalog-seed/` | Demo catalog, photographs, credits, and API seed script |

## Technology

- .NET 10 and ASP.NET Core
- Entity Framework Core and SQL Server
- ASP.NET Core Identity and JWT integration
- React, Vite, React Router, Axios, and Lucide
- Node.js for the catalog seed

## Backend setup

Install the .NET 10 SDK and make a SQL Server database available. Supply the application's local configuration outside source control. The connection setting is `ConnectionStrings:myCon`. An example configuration with a placeholder is in `tsetRESTAPI/appsettings.example.json`.

Review and apply the EF Core migrations to the intended development database using Visual Studio Package Manager Console with the API project selected

```powershell
Update-Database
```

Start the API

```powershell
dotnet run --project tsetRESTAPI/tsetRESTAPI.csproj --launch-profile http
```

The development HTTP profile uses `http://localhost:5170`. Swagger is available at `/swagger` in Development.

## Storefront setup

Install Node.js 20.19+ or 22.12+ and pnpm. From the repository root

```powershell
cd Frontend
pnpm install
pnpm dev
```

The Vite development server proxies `/api` to the backend. To use a different address, set `BACKEND_URL` in `Frontend/.env.local`. Build with `pnpm build` and preview with `pnpm preview`.

The storefront includes catalog browsing, search, sorting, pagination, product details, a persistent cart, and checkout review. Account screens, checkout submission, customer history, and an admin dashboard are not included.

## Demo catalog

The optional seed uses the existing API and does not delete records. It includes 17 products and four target categories. Photo sources are listed in `tools/catalog-seed/PHOTO-CREDITS.md`.

With the API running, preview or apply the seed from the repository root

```powershell
node tools/catalog-seed/seed.mjs
node tools/catalog-seed/seed.mjs --apply
```

See [seed instructions](tools/catalog-seed/README.md) for behavior and limitations.

## Verification

```powershell
dotnet build tsetRESTAPI/tsetRESTAPI.csproj
dotnet run --project tsetRESTAPI.Tests/tsetRESTAPI.Tests.csproj
cd Frontend
pnpm build
```

Existing orders can have unknown historical status, quantity, and product-name snapshots. New order lines retain their product-name snapshot. The catalog model tracks active status and does not currently store inventory quantities.
