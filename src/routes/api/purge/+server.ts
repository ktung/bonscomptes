import { purge } from "$lib/server/db/group";
import { logger } from "$lib/utils/logger";
import type { RequestHandler } from "./$types";

export const GET: RequestHandler = async () => {
  const groups = await purge();
  logger.info(`${groups.count} deleted`);

  return new Response();
};
