import type {
  APIGatewayProxyEventV2,
  APIGatewayProxyResultV2,
} from "aws-lambda";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { randomUUID } from "crypto";
import { s3 } from "../libs/s3.js";
import { ok } from "../libs/response.js";

interface UploadRequestBody {
  contentType: string;
  data: string;
}

export const handler = async (
  event: APIGatewayProxyEventV2
): Promise<APIGatewayProxyResultV2> => {
  const body = JSON.parse(event.body!) as UploadRequestBody;
  const { contentType, data } = body;
  const buffer = Buffer.from(data, "base64");

  const bucket = process.env.S3_BUCKET!;

  const ext = contentType.split("/")[1]!;
  const id = randomUUID();
  const key = `uploads/${id}.${ext}`;

  await s3().send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: buffer,
      ContentType: contentType,
      ACL: "public-read",
    })
  );

  const region = process.env.AWS_REGION!;
  const url = `https://${bucket}.s3.${region}.amazonaws.com/${key}`;

  return ok({ url });
};
