import { error, fail } from "@sveltejs/kit";
import prisma from "$lib/server/prisma";
import { logger } from "$lib/utils/logger";
import { message, superValidate } from "sveltekit-superforms";
import { valibot } from "sveltekit-superforms/adapters";
import * as v from "valibot";
import type { Actions, PageServerLoad } from "./$types";

const minDeletionDate = new Date();
minDeletionDate.setMonth(minDeletionDate.getMonth() + 1);
const formSchema = v.object({
  name: v.pipe(v.string(), v.trim(), v.minLength(2)),
  description: v.nullish(v.string()), // nullable vs optional
  deletionDate: v.pipe(v.date(), v.minValue(minDeletionDate))
});

export const load: PageServerLoad = async ({ params }) => {
  const groupId = params.groupId;
  const group = await prisma.group.findUnique({
    where: {
      id: groupId
    }
  });

  if (!group) {
    throw error(404);
  }

  const form = await superValidate(group, valibot(formSchema));

  return {
    groupId,
    form
  };
};

export const actions: Actions = {
  default: async ({ request, params }) => {
    const form = await superValidate(request, valibot(formSchema));
    logger.info(form);
    if (!form.valid) {
      return fail(400, { form });
    }

    const groupId = params.groupId;
    const result = await prisma.group.update({
      where: {
        id: groupId
      },
      data: {
        name: form.data.name,
        description: form.data.description,
        deletionDate: form.data.deletionDate
      }
    });

    logger.info(result);

    return message(form, "Form posted successfully!");
  }
};
