import { redirect } from "@sveltejs/kit";
import prisma from "$lib/server/prisma";
import { logger } from "$lib/utils/logger";
import { randomId } from "$lib/utils/randomid";
import type { Actions } from "./$types";

export const actions = {
  default: async ({ request }) => {
    const formData = await request.formData();
    logger.info(formData);

    const deletionDate = new Date();
    deletionDate.setFullYear(deletionDate.getFullYear() + 1);

    const result = await prisma.group.create({
      data: {
        id: randomId(),
        name: formData.get("name") as string,
        description: formData.get("description") as string,
        deletionDate: deletionDate,
        participants: {
          createMany: {
            data: formData.getAll("participants").map((name) => {
              return {
                id: randomId(),
                name: name as string
              };
            })
          }
        }
      }
    });

    throw redirect(303, `/groups/${result.id}`);
  }
} satisfies Actions;
