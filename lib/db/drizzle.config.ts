import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";
import path from "path";

config({ path: path.resolve(process.cwd(), "../../.env") });

const url = process.env.DATABASE_URL ?? "";
if (url) {
  console.log(`[drizzle] target database host: ${new URL(url).host}`);
}

export default defineConfig({
  schema: path.join(__dirname, "./src/schema/index.ts"),
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: { url },
  migrations: { table: "__drizzle_migrations", schema: "drizzle" },
});
