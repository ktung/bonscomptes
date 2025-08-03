import prisma from "$lib/server/prisma";
import { fail } from "@sveltejs/kit";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ params }) => {
  const groupId = params.groupId;

  const group = await prisma.group.findUnique({
    where: {
      id: groupId
    }
  });
  if (!group) {
    throw fail(404, { message: `Group ${groupId} not found` });
  }

  return {
    group
  };
};
