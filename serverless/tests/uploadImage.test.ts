// @ts-nocheck
import { readFileSync } from "fs";
import { resolve } from "path";
import type {
  APIGatewayProxyEventV2,
  APIGatewayProxyResultV2,
} from "aws-lambda";
import { handler as uploadHandler } from "../src/handlers/uploadImage.js";

async function main() {
  const bucket = process.env.S3_BUCKET;
  if (!bucket) {
    console.error(
      "S3_BUCKET env var not set. Export it before running the test."
    );
    process.exit(1);
  }

  const imgPath = resolve("test_data", "image.png");
  const bytes = readFileSync(imgPath);
  const b64 = bytes.toString("base64");

  const event: Partial<APIGatewayProxyEventV2> = {
    body: JSON.stringify({
      filename: "image.png",
      contentType: "image/png",
      data: b64,
    }),
    isBase64Encoded: false,
    requestContext: { http: { method: "POST", path: "/images" } } as any,
  };

  console.log("Invoking uploadImage handler...");
  const raw: any = await uploadHandler(event as APIGatewayProxyEventV2);
  const result = raw as APIGatewayProxyResultV2;
  console.log("Lambda Response:\n", result);

  if (result.statusCode !== 200) {
    console.error(
      "Test failed: non-200 statusCode",
      result.statusCode,
      result.body
    );
    process.exit(1);
  }

  try {
    const body = JSON.parse(result.body || "{}");
    if (!body.success || !body.data?.url) {
      console.error("Test failed: success flag or url missing", body);
      process.exit(1);
    }
    console.log("Upload successful URL:", body.data.url);
  } catch (e) {
    console.error("Failed to parse response body", e);
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("Unhandled error in test", err);
  process.exit(1);
});
