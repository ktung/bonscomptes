import { error } from "@sveltejs/kit";
import { findUnique } from "$lib/server/db/group";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ params }) => {
  const groupId = params.groupId;

  const group = await findUnique(groupId);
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
