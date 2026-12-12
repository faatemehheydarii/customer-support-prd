import "server-only";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import type { MediaStoragePort } from "@/ports/media";

// MEDIA_PROVIDER=liara → Liara object storage (S3); otherwise the local .uploads folder (DEC-346).
export function getMedia(): MediaStoragePort {
  const e = process.env;
  if (e.MEDIA_PROVIDER === "liara" && e.MEDIA_ENDPOINT && e.MEDIA_BUCKET && e.MEDIA_ACCESS_KEY && e.MEDIA_SECRET_KEY) {
    const s3 = new S3Client({ region: "default", endpoint: e.MEDIA_ENDPOINT, forcePathStyle: true, credentials: { accessKeyId: e.MEDIA_ACCESS_KEY, secretAccessKey: e.MEDIA_SECRET_KEY } });
    const Bucket = e.MEDIA_BUCKET;
    return {
      async put(Key, Body, ContentType) {
        await s3.send(new PutObjectCommand({ Bucket, Key, Body, ContentType }));
      },
      async get(Key) {
        try {
          const r = await s3.send(new GetObjectCommand({ Bucket, Key }));
          return { body: await r.Body!.transformToByteArray(), contentType: r.ContentType ?? "image/webp" };
        } catch {
          return null;
        }
      },
      async remove(Key) {
        await s3.send(new DeleteObjectCommand({ Bucket, Key }));
      },
    };
  }
  const root = join(process.cwd(), ".uploads");
  return {
    async put(key, body) {
      await mkdir(dirname(join(root, key)), { recursive: true });
      await writeFile(join(root, key), body);
    },
    async get(key) {
      if (key.includes("..")) return null;
      try {
        return { body: await readFile(join(root, key)), contentType: "image/webp" };
      } catch {
        return null;
      }
    },
    async remove(key) {
      if (key.includes("..")) return;
      await rm(join(root, key), { force: true });
    },
  };
}
