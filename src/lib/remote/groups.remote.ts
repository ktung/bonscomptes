import { query } from "$app/server";
import { findMany } from "$lib/server/db/group";
import * as v from "valibot";

const idListSchema = v.array(v.string());
export const getGroupsName = query(idListSchema, async (groupIds) => {
  const result = await findMany(groupIds);

  return result;
});
