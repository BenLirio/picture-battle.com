import type {
  APIGatewayProxyEventV2,
  APIGatewayProxyResultV2,
} from "aws-lambda";
import { GetCommand } from "@aws-sdk/lib-dynamodb";
import { ddb } from "../libs/dynamodb.js";
import { ok, fail } from "../libs/response.js";
import type { PlayerItem } from "./createPlayer.js";

export const handler = async (
  event: APIGatewayProxyEventV2
): Promise<APIGatewayProxyResultV2> => {
  const id = event.pathParameters?.id;
  if (!id) return fail("Missing id", 400);

  const tableName = process.env.PLAYERS_TABLE!;
  const res = await ddb().send(
    new GetCommand({
      TableName: tableName,
      Key: { id },
    })
  );

  if (!res.Item) return fail("Not found", 404);

  // Ensure consistent output shape as createPlayer
  const dbItem = res.Item as PlayerItem & { [k: string]: any };
  const item: PlayerItem = {
    id: dbItem.id,
    imageUrl: dbItem.imageUrl,
    imageDescription: dbItem.imageDescription,
  };
  return ok(item);
};

export default handler;
