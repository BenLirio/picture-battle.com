import type {
  APIGatewayProxyEventV2,
  APIGatewayProxyResultV2,
} from "aws-lambda";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { s3 } from "../libs/s3.js";
import { ok, fail } from "../libs/response.js";

interface UploadRequestBody {
  filename?: string; // original filename (optional)
  contentType?: string; // MIME type like image/png
  data?: string; // base64 encoded image bytes
}

// Simple validation for allowed image MIME types
const ALLOWED_IMAGE_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/gif",
  "image/webp",
]);

function parseBody(
  event: APIGatewayProxyEventV2
): UploadRequestBody | undefined {
  if (!event.body) return undefined;
  try {
    return JSON.parse(event.body) as UploadRequestBody;
  } catch {
    return undefined;
  }
}

export const handler = async (
  event: APIGatewayProxyEventV2
): Promise<APIGatewayProxyResultV2> => {
  const body = parseBody(event);
  if (!body) return fail("Invalid JSON body", 400);

  const { filename, contentType, data } = body;
  if (!data) return fail("Missing base64 data field", 400);
  if (!contentType) return fail("Missing contentType", 400);
  if (!ALLOWED_IMAGE_TYPES.has(contentType)) {
    return fail("Unsupported contentType", 415);
  }

  let buffer: Buffer;
  try {
    buffer = Buffer.from(data, "base64");
  } catch {
    return fail("data field must be valid base64", 400);
  }

  if (buffer.length === 0) return fail("Image data empty", 400);
  if (buffer.length > 5 * 1024 * 1024) {
    return fail("Image exceeds 5MB limit", 413);
  }

  const bucket = process.env.S3_BUCKET;
  if (!bucket) return fail("Server misconfiguration: missing S3_BUCKET", 500);

  // Generate object key
  const safeName = (filename || `upload_${Date.now()}`).replace(
    /[^a-zA-Z0-9_.-]/g,
    "_"
  );
  const ext = contentType.split("/")[1] || "bin";
  const key = `uploads/${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 10)}-${safeName}.${ext}`;

  try {
    await s3().send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        Body: buffer,
        ContentType: contentType,
        ACL: "public-read",
      })
    );
  } catch (err) {
    console.error("S3 upload failed", err);
    return fail("Failed to upload image", 500);
  }

  const region = process.env.AWS_REGION || "us-east-1";
  const url = `https://${bucket}.s3.${region}.amazonaws.com/${key}`;

  return ok({ url, key, bucket, contentType, size: buffer.length });
};
