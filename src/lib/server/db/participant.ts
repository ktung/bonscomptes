import prisma from "../prisma";

export const findMany = (groupId: string) => {
  return prisma.participant.findMany({
    where: {
      groupId: groupId
    }
  });
};
