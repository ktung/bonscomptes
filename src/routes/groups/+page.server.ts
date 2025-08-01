// TODO remove this, here only as a example of prisma usage
import prisma from "$lib/server/prisma";

export async function load() {
  const users = await prisma.user.findMany({
    include: {
      posts: true
    }
  });

  return {
    users
  };
}
