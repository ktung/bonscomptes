import { error } from "@sveltejs/kit";
import prisma from "$lib/server/prisma";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ params }) => {
  const groupId = params.groupId;

  const group = await prisma.group.findUnique({
    where: {
      id: groupId
    },
    select: {
      id: true,
      name: true
    }
  });
  if (!group) {
    throw error(404, { message: `Group ${groupId} not found` });
  }

  return {
    group: {
      id: group.id,
      name: group.name
    }
  };
};
