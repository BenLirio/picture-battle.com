import type { APIGatewayProxyResultV2 } from "aws-lambda";

export interface JsonBody<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export function json<T>(
  statusCode: number,
  body: JsonBody<T>
): APIGatewayProxyResultV2 {
  return {
    statusCode,
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify(body),
  };
}

export function ok<T>(data: T): APIGatewayProxyResultV2 {
  return json(200, { success: true, data });
}

export function fail(
  message: string,
  statusCode = 400
): APIGatewayProxyResultV2 {
  return json(statusCode, { success: false, error: message });
}
