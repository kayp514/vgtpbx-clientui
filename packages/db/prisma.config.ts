import 'dotenv/config'
import { defineConfig } from 'prisma/config';

// `prisma generate` never connects to the database, so DATABASE_URL is only
// required by the commands that do (migrate, seed, studio). Builds such as the
// Vercel one run `db:generate` without it (VGT-66).
const url = process.env.DATABASE_URL;

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx prisma/seed.ts',
  },
  ...(url ? { datasource: { url } } : {}),
});
