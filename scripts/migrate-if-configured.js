require("dotenv/config");
const { execSync } = require("node:child_process");

const url = process.env.POSTGRES_URL_NON_POOLING ?? process.env.DATABASE_URL;

if (url) {
  execSync("npx prisma migrate deploy", { stdio: "inherit" });
} else {
  console.log(
    "No database URL configured for this environment (POSTGRES_URL_NON_POOLING / DATABASE_URL unset) — skipping prisma migrate deploy.",
  );
}
