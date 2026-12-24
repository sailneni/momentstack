/**
 * Run once to configure CORS on the R2 bucket so browsers can PUT files directly.
 * Usage: node scripts/setup-r2-cors.mjs
 *
 * Requires R2_ACCOUNT_ID, R2_BUCKET_NAME, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY
 * in .env.local (loaded automatically via dotenv below).
 */
import { createRequire } from "module";
import { readFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));

// Load .env.local manually (no dotenv dependency required)
try {
  const env = readFileSync(join(__dirname, "../.env.local"), "utf8");
  for (const line of env.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
    if (key && !process.env[key]) process.env[key] = val;
  }
} catch {
  // .env.local missing — env vars must already be set
}

const { S3Client, PutBucketCorsCommand } = await import("@aws-sdk/client-s3");

const { R2_ACCOUNT_ID, R2_BUCKET_NAME, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY } = process.env;

if (!R2_ACCOUNT_ID || !R2_BUCKET_NAME || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY) {
  console.error("Missing R2 env vars. Set them in .env.local.");
  process.exit(1);
}

const r2 = new S3Client({
  region: "auto",
  endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: { accessKeyId: R2_ACCESS_KEY_ID, secretAccessKey: R2_SECRET_ACCESS_KEY },
});

await r2.send(
  new PutBucketCorsCommand({
    Bucket: R2_BUCKET_NAME,
    CORSConfiguration: {
      CORSRules: [
        {
          // Allow direct browser → R2 PUT for presigned uploads from any origin.
          // Tighten AllowedOrigins to your production domain once live.
          AllowedOrigins: ["*"],
          AllowedMethods: ["PUT", "GET", "HEAD"],
          AllowedHeaders: ["content-type", "content-length", "*"],
          ExposeHeaders:  ["ETag"],
          MaxAgeSeconds:  3600,
        },
      ],
    },
  })
);

console.log(`CORS configured on bucket "${R2_BUCKET_NAME}". Browsers can now PUT files directly.`);
