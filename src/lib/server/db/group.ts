import type { GroupCreateInput } from "../../../generated/prisma/models";
import prisma from "../prisma";

export const create = (groupData: GroupCreateInput) => {
  return prisma.group.create({
    data: groupData
  });
};

export const findMany = (groupIds: string[]) => {
  return prisma.group.findMany({
    where: {
      id: {
        in: groupIds
      }
    },
    select: {
      id: true,
      name: true
    }
  });
};

export const findManyIncludeAll = (groupId: string) => {
  return prisma.group.findUnique({
    where: {
      id: groupId
    },
    include: {
      participants: true,
      expenses: true
    }
  });
};

export const findUnique = (groupId: string) => {
  return prisma.group.findUnique({
    where: {
      id: groupId
    },
    select: {
      id: true,
      name: true,
      deletionDate: true
    }
  });
};

export const findUniqueIncludeParticipants = (groupId: string) => {
  return prisma.group.findUnique({
    where: {
      id: groupId
    },
    include: {
      participants: true,
      expenses: {
        orderBy: {
          expenseDate: "desc"
        }
      }
    }
  });
};

export const purge = () => {
  return prisma.group.deleteMany({
    where: {
      deletionDate: {
        lte: new Date()
      }
    }
  });
};
