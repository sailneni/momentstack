import {
  S3Client,
  ListObjectsV2Command,
  DeleteObjectsCommand,
  PutObjectCommand,
  GetObjectCommand,
  type _Object,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const ACCOUNT_ID  = process.env.R2_ACCOUNT_ID!;
const BUCKET      = process.env.R2_BUCKET_NAME!;
const PUBLIC_URL  = (process.env.R2_PUBLIC_URL ?? "").replace(/\/$/, "");

export const r2 = new S3Client({
  region: "auto",
  endpoint: `https://${ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId:     process.env.R2_ACCESS_KEY_ID!,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
  },
});

export type R2File = {
  key:          string;
  filename:     string;
  size:         number;
  lastModified: string;
  url:          string;
};

function fileUrl(key: string): string {
  return `${PUBLIC_URL}/${key}`;
}

export async function listOrderFiles(orderId: string): Promise<R2File[]> {
  const prefix = `uploads/${orderId}/`;
  const res = await r2.send(new ListObjectsV2Command({ Bucket: BUCKET, Prefix: prefix }));
  const contents: _Object[] = res.Contents ?? [];
  return contents.map((obj) => ({
    key:          obj.Key ?? "",
    filename:     (obj.Key ?? "").replace(prefix, ""),
    size:         obj.Size ?? 0,
    lastModified: obj.LastModified?.toISOString() ?? "",
    url:          fileUrl(obj.Key ?? ""),
  }));
}

export async function deleteOrderFiles(orderId: string): Promise<number> {
  const files = await listOrderFiles(orderId);
  if (files.length === 0) return 0;
  await r2.send(
    new DeleteObjectsCommand({
      Bucket: BUCKET,
      Delete: { Objects: files.map((f) => ({ Key: f.key })) },
    })
  );
  return files.length;
}

/** Presigned URL for a customer to PUT one file (expires 1 hour). */
export async function presignUpload(key: string, contentType: string): Promise<string> {
  return getSignedUrl(
    r2,
    new PutObjectCommand({ Bucket: BUCKET, Key: key, ContentType: contentType }),
    { expiresIn: 3600 }
  );
}

/** Server-side upload — avoids browser CORS requirements. */
export async function uploadBuffer(key: string, body: Buffer, contentType: string): Promise<void> {
  await r2.send(new PutObjectCommand({ Bucket: BUCKET, Key: key, Body: body, ContentType: contentType }));
}

/**
 * Stream-based upload — passes the ReadableStream directly to R2 without
 * buffering it all in memory first. Required for large files in edge runtimes.
 */
export async function uploadStream(
  key: string,
  body: ReadableStream,
  contentType: string,
  contentLength?: number,
): Promise<void> {
  await r2.send(
    new PutObjectCommand({
      Bucket: BUCKET,
      Key: key,
      // The AWS SDK v3 accepts a ReadableStream as Body in both Node.js and
      // Web Streams environments (Cloudflare Workers with nodejs_compat).
      Body: body as unknown as Parameters<typeof PutObjectCommand>[0]["Body"],
      ContentType: contentType,
      ...(contentLength !== undefined ? { ContentLength: contentLength } : {}),
    }),
  );
}

/** Presigned URL for admin to GET one file (expires 1 hour). */
export async function presignDownload(key: string): Promise<string> {
  return getSignedUrl(
    r2,
    new GetObjectCommand({ Bucket: BUCKET, Key: key }),
    { expiresIn: 3600 }
  );
}
