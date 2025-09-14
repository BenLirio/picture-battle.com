import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";

let _doc: DynamoDBDocumentClient | undefined;

export function ddb() {
  if (_doc) return _doc;
  const client = new DynamoDBClient({});
  _doc = DynamoDBDocumentClient.from(client, {
    marshallOptions: { removeUndefinedValues: true },
  });
  return _doc;
}
