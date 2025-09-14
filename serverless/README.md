# Picture Battle Serverless API

A minimal AWS Serverless Framework v4 (Node.js 20 + TypeScript) service scaffold.

## Features

- AWS Lambda + HTTP API (API Gateway v2)
- TypeScript build (tsc) with source maps
- Local dev via `serverless offline` / `serverless dev`
- Arm64 runtime (cheaper + faster cold starts)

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

### Project Structure

```
serverless.yml      # Service / functions / infra config
src/handlers/hello.ts
```

### Next Steps

- Add more functions under `src/handlers` and map them in `serverless.yml`.
- Add infrastructure (DynamoDB tables, S3 buckets) under `resources:` section or separate IaC.
- Introduce a response helper / validation layer (e.g. Zod) as complexity grows.

---

Generated scaffold. Expand as needed for Picture Battle domain logic.
