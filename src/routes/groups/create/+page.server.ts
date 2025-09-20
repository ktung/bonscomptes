import { redirect } from "@sveltejs/kit";
import { resolve } from "$app/paths";
import { create } from "$lib/server/db/group";
import { logger } from "$lib/utils/logger";
import { randomId } from "$lib/utils/randomid";
import type { Actions } from "./$types";

export const actions = {
  default: async ({ request }) => {
    const formData = await request.formData();
    logger.info(formData);

    const deletionDate = new Date();
    deletionDate.setFullYear(deletionDate.getFullYear() + 1);

    const groupData = {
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
    };
    const result = await create(groupData);

    throw redirect(303, resolve("/groups/[groupId=nanoid]", { groupId: result.id }));
  }
} satisfies Actions;
