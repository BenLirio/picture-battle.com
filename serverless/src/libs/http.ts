import type { APIGatewayProxyEventV2 } from "aws-lambda";
export function parseJsonBody<T>(event: APIGatewayProxyEventV2): T | undefined {
  if (!event.body) return undefined;
  try {
    return JSON.parse(event.body) as T;
  } catch {
    return undefined;
  }
}
