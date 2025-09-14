import type {
  APIGatewayProxyEventV2,
  APIGatewayProxyResultV2,
} from "aws-lambda";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { s3 } from "../libs/s3.js";
import { ok } from "../libs/response.js";
import { DEFAULT_GEMINI_MODEL } from "../libs/constants.js";
import { gemini } from "../libs/gemini.js";

interface DescribeRequestBody {
  url: string;
}

function parseS3(urlStr: string) {
  const u = new URL(urlStr);
  const bucket = u.hostname.split(".")[0];
  const key = u.pathname.slice(1);
  return { bucket, key };
}

async function getObjectBytes(
  bucket: string,
  key: string
): Promise<{ bytes: Buffer; contentType?: string }> {
  const client = s3();
  const res = await client.send(
    new GetObjectCommand({ Bucket: bucket, Key: key })
  );
  const stream = res.Body as any as NodeJS.ReadableStream;
  const chunks: Buffer[] = [];
  await new Promise<void>((resolve, reject) => {
    stream.on("data", (c) =>
      chunks.push(Buffer.isBuffer(c) ? c : Buffer.from(c))
    );
    stream.on("error", reject);
    stream.on("end", () => resolve());
  });
  return { bytes: Buffer.concat(chunks), contentType: res.ContentType };
}

async function generateDescription(imageBytes: Buffer, mimeType: string) {
  const model = gemini().getGenerativeModel({ model: DEFAULT_GEMINI_MODEL });
  const inlineData = {
    inlineData: { data: imageBytes.toString("base64"), mimeType },
  } as const;
  const prompt = "Describe this image succinctly.";
  return (await model.generateContent([inlineData, prompt])).response
    .text()
    .trim();
}

export const handler = async (
  event: APIGatewayProxyEventV2
): Promise<APIGatewayProxyResultV2> => {
  const body = JSON.parse(event.body!) as DescribeRequestBody;
  const { url } = body;
  const { bucket, key } = parseS3(url);
  const decodedKey = decodeURIComponent(key);
  const obj = await getObjectBytes(bucket, decodedKey);
  const description = await generateDescription(obj.bytes, obj.contentType!);
  return ok({ description });
};

export default handler;
