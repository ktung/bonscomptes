https://www.prisma.io/docs/orm/reference/prisma-cli-reference

```sh
# Generate prisma types based on schema.prisma file
pnpx prisma generate --no-engine

# Validates the Prisma Schema Language of the Prisma schema file.
pnpx prisma validate

# Formats the Prisma schema file, which includes validating, formatting, and persisting the schema.
pnpx prisma format

# Start local
pnpx prisma dev

# For use in development environments only, requires shadow database
pnpx prisma migrate dev --name migration_name

# Reset db, apply migrations and run seed
pnpm exec prisma migrate reset
pnpm exec prisma db seed

# for prod
pnpx prisma migrate status
pnpx prisma migrate deploy

# Opens local studio
pnpx prisma studio
```
