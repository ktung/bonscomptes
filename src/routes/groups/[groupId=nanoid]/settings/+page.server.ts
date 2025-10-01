import { error, fail } from "@sveltejs/kit";
import prisma from "$lib/server/prisma";
import { logger } from "$lib/utils/logger";
import { randomId } from "$lib/utils/randomid";
import { message, superValidate } from "sveltekit-superforms";
import { valibot } from "sveltekit-superforms/adapters";
import * as v from "valibot";
import type { Actions, PageServerLoad } from "./$types";

const minDeletionDate = new Date();
minDeletionDate.setMonth(minDeletionDate.getMonth() + 1);
const formSchema = v.object({
  name: v.pipe(v.string(), v.trim(), v.minLength(2)),
  description: v.nullish(v.string()),
  deletionDate: v.pipe(v.date(), v.minValue(minDeletionDate)),
  participantIds: v.array(v.optional(v.string())),
  participants: v.array(v.string())
});

export const load: PageServerLoad = async ({ params }) => {
  const groupId = params.groupId;
  const group = await prisma.group.findUnique({
    where: {
      id: groupId
    },
    include: {
      participants: true
    }
  });

  if (!group) {
    throw error(404);
  }

  const form = await superValidate(
    {
      name: group.name,
      description: group.description,
      deletionDate: group.deletionDate,
      participantIds: group.participants.map((p) => p.id),
      participants: group.participants.map((p) => p.name)
    },
    valibot(formSchema)
  );

  return {
    groupId,
    form,
    group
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

    const currentGroup = await prisma.group.findUnique({
      where: {
        id: groupId
      },
      include: {
        participants: true
      }
    });
    if (!currentGroup) {
      return fail(400, "Group not found");
    }
    if (
      !currentGroup.participants
        .map((p) => p.id)
        .every((id) => form.data.participantIds.includes(id))
    ) {
      return fail(400, "Cannot delete existing users");
    }
    if (form.data.participantIds.length != form.data.participants.length) {
      return fail(400, "Participants lists invalid");
    }

    const participantsWithIds = form.data.participantIds.map((id, index) => ({
      id: id,
      name: form.data.participants[index]
    }));
    const newParticipants = participantsWithIds.filter((p) => p.id === "").map((p) => p.name);
    const participantToUpdate = participantsWithIds.filter(
      (p) =>
        p !== undefined &&
        p.name !== "" &&
        currentGroup.participants.find((participant) => participant.id === p.id)?.name !== p.name
    );

    const result = await prisma.$transaction([
      prisma.group.update({
        where: {
          id: groupId
        },
        data: {
          name: form.data.name,
          description: form.data.description,
          deletionDate: form.data.deletionDate
        }
      }),
      prisma.participant.createMany({
        data: newParticipants.map((p) => ({
          id: randomId(),
          name: p,
          groupId: groupId
        }))
      }),
      ...participantToUpdate.map((p) => {
        return prisma.participant.update({
          where: {
            id: p.id
          },
          data: {
            name: p.name
          }
        });
      })
    ]);
    logger.info(result);

    return message(form, "Form posted successfully!");
  }
};
