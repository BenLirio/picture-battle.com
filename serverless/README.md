# Picture Battle Serverless API

A minimal AWS Serverless Framework v4 (Node.js 20 + TypeScript) service scaffold.

## Features

- AWS Lambda + HTTP API (API Gateway v2)
- TypeScript build (tsc) with source maps
- Local dev via `serverless offline` / `serverless dev`
- Arm64 runtime (cheaper + faster cold starts)
- Image upload endpoint -> S3 (returns object URL; bucket policy controls public access)

## Quick Start

```bash
# Install global CLI (if not already)
npm install -g serverless

# Install project deps
npm install

# Build TypeScript
npm run build

# Run locally (offline emulation)
npm run offline
# or enhanced dev mode (needs AWS creds for some features)
npm run dev

# Deploy to AWS (ensure AWS creds configured)
npm run deploy

# Remove stack
npm run remove
```

### AWS Credentials

Configure via environment variables (`AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_DEFAULT_REGION`) or run `aws configure` using the AWS CLI. For stages, deploy with `serverless deploy --stage prod`.

### Invoke & Logs

```bash
serverless invoke -f hello
serverless logs -f hello --tail

```

### Image Upload Endpoint

`POST /images`

Request body (JSON):

```json
{
  "filename": "cat.png", // optional original filename
  "contentType": "image/png", // required, one of image/png|image/jpeg|image/jpg|image/gif|image/webp
  "data": "<base64-bytes>" // required base64 encoded image
}
```

Response (200):

```json
{
  "success": true,
  "data": {
    "url": "https://<bucket>.s3.<region>.amazonaws.com/uploads/...",
    "key": "uploads/...",
    "bucket": "...",
    "contentType": "image/png",
    "size": 12345
  }
}
```

Errors return `{ "success": false, "error": "message" }` with appropriate status codes (400, 413, 415, 500).

#### Curl Example

```bash
IMG_FILE=./cat.png
BASE64_DATA=$(base64 -w 0 "$IMG_FILE")
curl -X POST "http://localhost:3000/images" \
	-H 'Content-Type: application/json' \
	-d "{\n  \"filename\": \"cat.png\",\n  \"contentType\": \"image/png\",\n  \"data\": \"$BASE64_DATA\"\n}" | jq
```

### Configuration

The S3 bucket name is set via env var `S3_BUCKET` (defaults to `picture-battle-uploads-<stage>`). Ensure the bucket exists (create manually or extend `serverless.yml` resources). Uploaded objects are stored under the `uploads/` prefix. No ACL is applied (compatible with buckets that have ACLs disabled). If you need public read access, attach a bucket policy or expose via CloudFront. Prefer presigned URLs for controlled access.

#### Enabling Public Read with ACLs

If you prefer using `ACL: public-read` (the handler supports it) you must:

```bash
export BUCKET=picture-battle-uploads-dev

# 1. Allow ACL usage (ObjectOwnership must NOT be BucketOwnerEnforced)
aws s3api put-bucket-ownership-controls \
  --bucket "$BUCKET" \
  --ownership-controls 'Rules=[{ObjectOwnership=ObjectWriter}]'

# 2. Disable all public access blocks (only if you truly want public objects)
aws s3api put-public-access-block \
  --bucket "$BUCKET" \
  --public-access-block-configuration BlockPublicAcls=false,IgnorePublicAcls=false,BlockPublicPolicy=false,RestrictPublicBuckets=false

# 3. Add a bucket policy for anonymous GetObject
aws s3api put-bucket-policy --bucket "$BUCKET" --policy "$(cat <<'JSON'
{
  \"Version\": \"2012-10-17\",
  \"Statement\": [
    {
      \"Sid\": \"PublicReadGetObject\",
      \"Effect\": \"Allow\",
      \"Principal\": \"*\",
      \"Action\": \"s3:GetObject\",
      \"Resource\": \"arn:aws:s3:::$BUCKET/*\"
    }
  ]
}
JSON
)"
```

Security note: Public buckets are broadly accessible. For many production scenarios a safer alternative is to keep objects private and return a presigned URL.

### Tests

Upload image handler test:

```bash
export S3_BUCKET=picture-battle-uploads-dev   # or your bucket
npm run test:upload
```

The script builds the project then invokes the Lambda handler directly with the sample `test_data/image.png`.

```

### Project Structure

```

serverless.yml # Service / functions / infra config
src/handlers/hello.ts

```

### Next Steps

- Add more functions under `src/handlers` and map them in `serverless.yml`.
- Add infrastructure (DynamoDB tables, S3 buckets) under `resources:` section or separate IaC.
- Introduce a response helper / validation layer (e.g. Zod) as complexity grows.

---

Generated scaffold. Expand as needed for Picture Battle domain logic.
```
