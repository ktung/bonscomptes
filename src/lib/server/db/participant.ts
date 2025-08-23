import prisma from "../prisma";

export const findMany = (groupId: string) => {
  return prisma.participant.findMany({
    where: {
      groupId: groupId
    }
  });
};

export const incrementCentsCorrection = (creditorCorrection: number, id: string) => {
  return prisma.participant.update({
    data: {
      centsCorrection: {
        increment: creditorCorrection
      }
    },
    where: {
      id: id
    }
  });
};

export const decrementCentsCorrection = (creditorCorrection: number, id: string) => {
  return prisma.participant.update({
    data: {
      centsCorrection: {
        decrement: creditorCorrection
      }
    },
    where: {
      id: id
    }
  });
};
