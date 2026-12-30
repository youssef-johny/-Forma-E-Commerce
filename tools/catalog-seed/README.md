# Catalog seed

The seed uses the existing catalog HTTP API and its SQL Server persistence. It does not connect directly to SQL Server, run migrations, delete records, or replace existing products.

## Before running

The backend and its database schema must agree. `CompleteCommerce` converts `Items.Price` from float to decimal(18,2) with a loss-prevention check. Review and apply the required migrations to the intended database before seeding. The seed never applies migrations.

## Run

Requires Node.js 20 or later and a running backend. From the repository root

```powershell
node tools/catalog-seed/seed.mjs
node tools/catalog-seed/seed.mjs --apply
```

Use `--base-url http://localhost:5170` to select the backend address. The first command is a read-only dry run. The second performs the printed plan. The script stops before any writes if it cannot read the full existing catalog or validate the local photos.

Categories are matched by normalized name. An exact test category is renamed only if it has no linked products and the destination does not already exist. Other existing categories and all existing products are preserved. Products are matched by normalized name and skipped if already present. New products receive their corresponding category ID, JPEG and active flag. Each created product is read back for verification. If a run stops partway through, run the dry run again before retrying. Avoid concurrent runs against the same database because the API has no uniqueness constraint for names.

The current Item model has no inventory quantity field. Availability is represented by `isActive`. This seed does not invent or persist stock counts.

Photos are bundled for repeatable offline seeding. See [photo credits](PHOTO-CREDITS.md). `download-images.mjs` can refresh the selected source images if needed.
