import { query } from "$app/server";
import { findMany } from "$lib/server/db/group";
import z from "zod";

const idListSchema = z.array(z.string());
export const getGroupsName = query(idListSchema, async (groupIds) => {
  const result = await findMany(groupIds);

  return result;
});
