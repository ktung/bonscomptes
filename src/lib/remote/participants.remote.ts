import { query } from "$app/server";
import prisma from "$lib/server/prisma";
import * as v from "valibot";

export const getParticipants = query(v.string(), async (groupId) => {
  return await prisma.participant.findMany({
    where: {
      groupId: groupId
    },
    select: {
      id: true,
      name: true
    }
  });
});
