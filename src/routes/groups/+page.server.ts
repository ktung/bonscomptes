// TODO remove this, here only as a example of prisma usage
import prisma from "$lib/server/prisma";

export async function load() {
  const groups = await prisma.group.findMany();

  return {
    groups
  };
}
