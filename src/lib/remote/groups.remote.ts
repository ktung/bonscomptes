import { query } from "$app/server";
import prisma from "$lib/server/prisma";
import z from "zod";

const idListSchema = z.array(z.string());
export const getGroupsName = query(idListSchema, async (groupIds) => {
  const result = await prisma.group.findMany({
    where: {
      id: {
        in: groupIds
      }
    },
    select: {
      id: true,
      name: true
    }
  });

  return result;
});
