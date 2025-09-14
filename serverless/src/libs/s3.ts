import { S3Client } from "@aws-sdk/client-s3";
let _s3: S3Client | undefined;

export function s3(): S3Client {
  if (!_s3) {
    _s3 = new S3Client({ region: process.env.AWS_REGION! });
  }
  return _s3;
}
