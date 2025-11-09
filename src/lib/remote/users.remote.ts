import { query } from "$app/server";
import prisma from "$lib/server/prisma";

export const countUsers = query(() => {
  return prisma.participant.count();
});
