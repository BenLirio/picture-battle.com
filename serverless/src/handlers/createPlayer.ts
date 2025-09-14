import type {
  APIGatewayProxyEventV2,
  APIGatewayProxyResultV2,
} from "aws-lambda";
import { randomUUID } from "crypto";
import { PutCommand } from "@aws-sdk/lib-dynamodb";
import { ddb } from "../libs/dynamodb.js";
import { ok, fail } from "../libs/response.js";

interface CreatePlayerBody {
  imageUrl: string;
  imageDescription: string;
}

export interface PlayerItem {
  id: string;
  imageUrl: string;
  imageDescription: string;
}

function validate(body: any): body is CreatePlayerBody {
  return (
    body &&
    typeof body.imageUrl === "string" &&
    body.imageUrl.length > 0 &&
    typeof body.imageDescription === "string" &&
    body.imageDescription.length > 0
  );
}

export const handler = async (
  event: APIGatewayProxyEventV2
): Promise<APIGatewayProxyResultV2> => {
  if (!event.body) return fail("Missing body");
  let parsed: any;
  try {
    parsed = JSON.parse(event.body);
  } catch (e) {
    return fail("Invalid JSON body");
  }
  if (!validate(parsed)) return fail("Invalid input");

  const id = randomUUID();
  const item: PlayerItem = {
    id,
    imageUrl: parsed.imageUrl,
    imageDescription: parsed.imageDescription,
  };

  const tableName = process.env.PLAYERS_TABLE!;
  await ddb().send(
    new PutCommand({
      TableName: tableName,
      Item: item,
      ConditionExpression: "attribute_not_exists(id)",
    })
  );

  return ok(item);
};

export default handler;
