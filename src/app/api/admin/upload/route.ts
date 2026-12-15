import { createHash, createHmac, randomUUID } from "crypto";
import { mkdir, unlink, writeFile } from "fs/promises";
import path from "path";
import sharp from "sharp";
import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { recordAuditLog } from "@/lib/security/audit";
import { isStorageConfigured } from "@/lib/env";

export const runtime = "nodejs";

const MAX_IMAGE_UPLOAD_BYTES = 4 * 1024 * 1024;
const MAX_IMAGE_STORED_BYTES = 250 * 1024;
const MAX_VIDEO_BYTES = 4 * 1024 * 1024;
const MAX_VIDEO_DURATION_SECONDS = 15;
const ALLOWED: Record<string, { ext: string; signature: (b: Buffer) => boolean }> = {
  "image/jpeg": { ext: "jpg", signature: (b) => b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  "image/png": { ext: "png", signature: (b) => b.length > 8 && b.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) },
  "image/webp": { ext: "webp", signature: (b) => b.length > 12 && b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP" },
  "image/gif": { ext: "gif", signature: (b) => ["GIF87a", "GIF89a"].includes(b.toString("ascii", 0, 6)) },
  "image/avif": { ext: "avif", signature: (b) => b.length > 12 && b.toString("ascii", 4, 8) === "ftyp" && /avif|avis/.test(b.toString("ascii", 8, 32)) },
};

function mp4DurationSeconds(buffer: Buffer): number | null {
  function box(type: string, start: number, end: number): number | null {
    let offset = start;
    while (offset + 8 <= end) {
      let size = buffer.readUInt32BE(offset);
      const name = buffer.toString("ascii", offset + 4, offset + 8);
      let header = 8;
      if (size === 1) { if (offset + 16 > end) return null; const large = buffer.readBigUInt64BE(offset + 8); if (large > BigInt(Number.MAX_SAFE_INTEGER)) return null; size = Number(large); header = 16; }
      else if (size === 0) size = end - offset;
      if (size < header || offset + size > end) return null;
      if (name === type) return offset;
      if (name === "moov" || name === "mvhd") { const nested = box(type, offset + header, offset + size); if (nested !== null) return nested; }
      offset += size;
    }
    return null;
  }
  const mvhd = box("mvhd", 0, buffer.length);
  if (mvhd === null || mvhd + 28 > buffer.length) return null;
  const version = buffer[mvhd + 8];
  const timescaleOffset = version === 1 ? mvhd + 28 : mvhd + 20;
  const durationOffset = version === 1 ? mvhd + 32 : mvhd + 24;
  if (timescaleOffset + 4 > buffer.length || durationOffset + (version === 1 ? 8 : 4) > buffer.length) return null;
  const timescale = buffer.readUInt32BE(timescaleOffset);
  const duration = version === 1 ? Number(buffer.readBigUInt64BE(durationOffset)) : buffer.readUInt32BE(durationOffset);
  return timescale > 0 ? duration / timescale : null;
}

async function optimizeImage(buffer: Buffer, animated: boolean): Promise<Buffer> {
  const settings = [
    { size: 1400, quality: 78 },
    { size: 1200, quality: 74 },
    { size: 1000, quality: 70 },
    { size: 800, quality: 66 },
    { size: 640, quality: 62 },
  ];

  for (const setting of settings) {
    const output = await sharp(buffer, { animated, limitInputPixels: 40_000_000 })
      .rotate()
      .resize({ width: setting.size, height: setting.size, fit: "inside", withoutEnlargement: true })
      .webp({ quality: setting.quality, effort: 4, smartSubsample: true, minSize: animated })
      .toBuffer();
    if (output.length <= MAX_IMAGE_STORED_BYTES) return output;
  }

  throw new Error("IMAGE_TOO_COMPLEX_TO_COMPRESS");
}

const sha256 = (value: string | Buffer) => createHash("sha256").update(value).digest("hex");
const hmac = (key: Buffer | string, value: string) => createHmac("sha256", key).update(value).digest();

function s3Signature(date: string, region: string, service: string, stringToSign: string) {
  const dateKey = hmac(`AWS4${process.env.OBJECT_STORAGE_SECRET_KEY}`, date);
  const regionKey = hmac(dateKey, region);
  const serviceKey = hmac(regionKey, service);
  const signingKey = hmac(serviceKey, "aws4_request");
  return createHmac("sha256", signingKey).update(stringToSign).digest("hex");
}

async function objectRequest(method: "PUT" | "DELETE", key: string, body?: Buffer, contentType?: string) {
  const endpointValue = process.env.OBJECT_STORAGE_ENDPOINT?.trim();
  const bucket = process.env.OBJECT_STORAGE_BUCKET?.trim();
  const accessKey = process.env.OBJECT_STORAGE_ACCESS_KEY?.trim();
  const secretKey = process.env.OBJECT_STORAGE_SECRET_KEY?.trim();
  const region = process.env.OBJECT_STORAGE_REGION?.trim() || "us-east-1";
  if (!endpointValue || !bucket || !accessKey || !secretKey) throw new Error("OBJECT_STORAGE_NOT_CONFIGURED");

  const endpoint = new URL(endpointValue);
  if (endpoint.protocol !== "https:" && process.env.NODE_ENV === "production") {
    throw new Error("OBJECT_STORAGE_REQUIRES_HTTPS");
  }
  const objectPath = `${endpoint.pathname.replace(/\/$/, "")}/${bucket}/${key}`;
  const url = new URL(objectPath, endpoint.origin);
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const dateStamp = amzDate.slice(0, 8);
  const payloadHash = sha256(body ?? "");
  const headers: Record<string, string> = {
    host: url.host,
    "x-amz-content-sha256": payloadHash,
    "x-amz-date": amzDate,
  };
  if (contentType) headers["content-type"] = contentType;
  const signedHeaders = Object.keys(headers).sort().join(";");
  const canonicalHeaders = Object.keys(headers).sort().map((name) => `${name}:${headers[name].trim()}\n`).join("");
  const canonicalRequest = [method, url.pathname, "", canonicalHeaders, signedHeaders, payloadHash].join("\n");
  const scope = `${dateStamp}/${region}/s3/aws4_request`;
  const stringToSign = ["AWS4-HMAC-SHA256", amzDate, scope, sha256(canonicalRequest)].join("\n");
  const signature = s3Signature(dateStamp, region, "s3", stringToSign);
  const authorization = `AWS4-HMAC-SHA256 Credential=${accessKey}/${scope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;
  const response = await fetch(url, {
    method,
    headers: { ...headers, Authorization: authorization },
    body: body as BodyInit | undefined,
  });
  if (!response.ok) throw new Error(`OBJECT_STORAGE_${method}_FAILED_${response.status}`);
  return url;
}

function fileUrl(objectUrl: URL, key: string) {
  const publicBase = process.env.OBJECT_STORAGE_PUBLIC_URL?.trim();
  if (!publicBase) return objectUrl.toString();
  return `${publicBase.replace(/\/$/, "")}/${key.split("/").map(encodeURIComponent).join("/")}`;
}

function errorResponse(err: unknown) {
  const message = err instanceof Error ? err.message : "Upload failed";
  const status = message === "UNAUTHORIZED" ? 401 : message === "FORBIDDEN" ? 403 : message === "OBJECT_STORAGE_NOT_CONFIGURED" ? 503 : 400;
  const error = message === "OBJECT_STORAGE_NOT_CONFIGURED"
    ? "Persistent image storage is not configured. Set the S3-compatible storage variables before uploading in production."
    : message === "IMAGE_TOO_COMPLEX_TO_COMPRESS"
      ? "This image could not be optimized below 250 KB. Please crop it or upload a simpler image."
    : message;
  return NextResponse.json({ error }, { status });
}

export async function POST(req: Request) {
  try {
    const session = await requireAdminSession(["SUPER_ADMIN", "ADMIN", "CONTENT_MANAGER"]);
    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) return NextResponse.json({ error: "A file is required" }, { status: 400 });
    const isVideo = form.get("mediaType") === "video";
    const format = isVideo && file.type === "video/mp4"
      ? { ext: "mp4", signature: (b: Buffer) => b.length > 12 && b.toString("ascii", 4, 8) === "ftyp" }
      : ALLOWED[file.type];
    if (!format) return NextResponse.json({ error: "Unsupported media. Photos: JPG, PNG, WebP, GIF or AVIF. Video: MP4 only." }, { status: 400 });
    const maxBytes = isVideo ? MAX_VIDEO_BYTES : MAX_IMAGE_UPLOAD_BYTES;
    if (file.size < 1 || file.size > maxBytes) return NextResponse.json({ error: "Images and videos must be 4 MB or smaller before upload." }, { status: 400 });

    const buffer = Buffer.from(await file.arrayBuffer());
    if (!format.signature(buffer)) return NextResponse.json({ error: "The file contents do not match the selected media type." }, { status: 400 });
    if (isVideo) {
      const duration = mp4DurationSeconds(buffer);
      if (duration === null) return NextResponse.json({ error: "Could not read MP4 duration. Please export a standard MP4 and try again." }, { status: 400 });
      if (duration > MAX_VIDEO_DURATION_SECONDS) return NextResponse.json({ error: "Product videos must be 15 seconds or shorter." }, { status: 400 });
    }
    const storedBuffer = isVideo ? buffer : await optimizeImage(buffer, file.type === "image/gif");
    const storedExt = isVideo ? format.ext : "webp";
    const storedMimeType = isVideo ? file.type : "image/webp";
    const key = `kpink/${randomUUID()}.${storedExt}`;
    let url: string;
    if (isStorageConfigured()) {
      const objectUrl = await objectRequest("PUT", key, storedBuffer, storedMimeType);
      url = fileUrl(objectUrl, key);
    } else {
      if (process.env.NODE_ENV === "production") throw new Error("OBJECT_STORAGE_NOT_CONFIGURED");
      const safeName = path.basename(key);
      const uploadDir = path.join(process.cwd(), "public", "uploads");
      await mkdir(uploadDir, { recursive: true });
      await writeFile(path.join(uploadDir, safeName), storedBuffer, { flag: "wx" });
      url = `/uploads/${safeName}`;
    }

    const altText = String(form.get("alt") || "").slice(0, 240) || null;
    const storedFileName = isVideo ? file.name : `${file.name.replace(/\.[^.]+$/, "") || "image"}.webp`;
    const asset = await prisma.mediaAsset.create({
      data: { fileName: storedFileName.slice(0, 200), url, mimeType: storedMimeType, sizeBytes: storedBuffer.length, altText: isVideo ? `${altText || file.name} [video]` : altText },
    });
    await recordAuditLog({ userId: session.userId, action: "UPLOAD_MEDIA", entity: "MediaAsset", entityId: asset.id, details: { fileName: storedFileName, originalSizeBytes: file.size, storedSizeBytes: storedBuffer.length } });
    return NextResponse.json(asset, { status: 201 });
  } catch (err) {
    return errorResponse(err);
  }
}

export async function DELETE(req: Request) {
  try {
    const session = await requireAdminSession(["SUPER_ADMIN", "ADMIN", "CONTENT_MANAGER"]);
    const id = new URL(req.url).searchParams.get("id");
    if (!id) return NextResponse.json({ error: "id is required" }, { status: 400 });
    const asset = await prisma.mediaAsset.findUnique({ where: { id } });
    if (!asset) return NextResponse.json({ error: "Not found" }, { status: 404 });

    if (asset.url.startsWith("/uploads/")) {
      const filename = asset.url.slice("/uploads/".length);
      if (!filename || filename !== path.basename(filename)) return NextResponse.json({ error: "Invalid media path" }, { status: 400 });
      await unlink(path.join(process.cwd(), "public", "uploads", filename)).catch(() => {});
    } else if (isStorageConfigured()) {
      const publicBase = process.env.OBJECT_STORAGE_PUBLIC_URL?.replace(/\/$/, "");
      const objectPrefix = publicBase ? `${publicBase}/` : null;
      const parsed = new URL(asset.url);
      const endpoint = new URL(process.env.OBJECT_STORAGE_ENDPOINT!);
      const prefix = `${endpoint.pathname.replace(/\/$/, "")}/${process.env.OBJECT_STORAGE_BUCKET}/`;
      const rawKey = objectPrefix && asset.url.startsWith(objectPrefix)
        ? asset.url.slice(objectPrefix.length)
        : parsed.origin === endpoint.origin && parsed.pathname.startsWith(prefix)
          ? parsed.pathname.slice(prefix.length)
          : null;
      if (rawKey) await objectRequest("DELETE", rawKey.split("/").map(decodeURIComponent).join("/"));
    }

    await prisma.mediaAsset.delete({ where: { id } });
    await recordAuditLog({ userId: session.userId, action: "DELETE_MEDIA", entity: "MediaAsset", entityId: id });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return errorResponse(err);
  }
}
