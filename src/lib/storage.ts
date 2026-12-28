import fs from "fs";
import path from "path";
import crypto from "crypto";

const ALLOWED_MIME: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

export interface SavedUploadResult {
  url: string;
  sha256Digest: string;
  bytes: number;
  storageMode: "local-demo" | "blob";
}

export async function saveProductImageUpload(file: File): Promise<SavedUploadResult> {
  const ext = ALLOWED_MIME[file.type];
  if (!ext) {
    throw new Error("Only JPEG, PNG, and WebP images are accepted.");
  }
  if (file.size <= 0 || file.size > MAX_BYTES) {
    throw new Error("Image size must be between 1 byte and 5 MB.");
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const sha256Digest = crypto.createHash("sha256").update(buffer).digest("hex");
  const filename = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;

  // Optional Vercel Blob REST integration when BLOB_READ_WRITE_TOKEN is configured
  const blobToken = process.env.BLOB_READ_WRITE_TOKEN?.trim();
  if (blobToken) {
    const res = await fetch(`https://blob.vercel-storage.com/taana/${filename}`, {
      method: "PUT",
      headers: {
        authorization: `Bearer ${blobToken}`,
        "content-type": file.type,
        "x-api-version": "7",
      },
      body: buffer,
    });
    if (!res.ok) {
      throw new Error(`Object storage upload failed (${res.status}).`);
    }
    const data = (await res.json()) as { url: string };
    return { url: data.url, sha256Digest, bytes: buffer.length, storageMode: "blob" };
  }

  // Local demonstration upload directory
  const uploadDir = path.join(process.cwd(), "public", "uploads");
  fs.mkdirSync(uploadDir, { recursive: true });
  const target = path.join(uploadDir, filename);
  fs.writeFileSync(target, buffer);

  return {
    url: `/uploads/${filename}`,
    sha256Digest,
    bytes: buffer.length,
    storageMode: "local-demo",
  };
}
