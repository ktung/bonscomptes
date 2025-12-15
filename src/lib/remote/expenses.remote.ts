import { error, invalid, redirect } from "@sveltejs/kit";
import { resolve } from "$app/paths";
import { command, form, getRequestEvent } from "$app/server";
import { expenseCreateSchema, expenseUpdateSchema } from "$lib/schemas/expenses";
import { deleteById, expenseRepository } from "$lib/server/db/expense";
import prisma from "$lib/server/prisma";
import { computeExpenseSplitsTmp } from "$lib/services/expense.service";
import { logger } from "$lib/utils/logger";
import { randomId } from "$lib/utils/randomid";
import { parseSplitMode } from "$lib/utils/splitMode.util";
import * as v from "valibot";
import { SplitMode } from "../../generated/prisma/enums";

export const createExpense = form(expenseCreateSchema, async (formData) => {
  const { params } = getRequestEvent();
  const groupId = params.groupId;
  if (!groupId) {
    error(400, "GroupId undefined");
  }

  const paidByParticipant = formData.participants.find(
    (p) => p.id === formData.paidBy && p.checked
  );
  if (!paidByParticipant) {
    error(422, "PaidBy should be a participant");
  }
  if (formData.isReimbursement && formData.splitMode !== SplitMode.BY_AMOUNT) {
    error(422, "Reimbursement should be by amount");
  }

  const expenseSplits = computeExpenseSplitsTmp(
    formData.amount,
    formData.splitMode,
    formData.paidBy,
    formData.isReimbursement,
    formData.participants.filter((p) => p.checked)
  );

  const result = await expenseRepository.create(groupId, formData, expenseSplits.splits);
  if (result) {
    redirect(303, resolve("/groups/[groupId=nanoid]", { groupId: result.groupId }));
  }
});

const deleteExpenseSchema = v.string();
export const deleteExpense = command(deleteExpenseSchema, async (expenseId) => {
  try {
    await deleteById(expenseId);
  } catch (e) {
    logger.error(e);
    return { success: false };
  }

  return { success: true };
});

const createReimbursementSchema = v.object({
  groupId: v.string(),
  participantIdFrom: v.string(),
  participantIdTo: v.string(),
  amount: v.pipe(v.number(), v.minValue(1))
});
export const createReimbursement = command(createReimbursementSchema, async (data) => {
  const result = await prisma.expense.create({
    data: {
      id: randomId(),
      amount: data.amount,
      name: "Reimbursement",
      isReimbursement: true,
      splitMode: SplitMode.BY_AMOUNT,
      groupId: data.groupId,
      paidById: data.participantIdFrom,
      expenseSplits: {
        createMany: {
          data: [
            {
              participantId: data.participantIdFrom,
              participantShare: data.amount,
              participantAmount: data.amount
            },
            {
              participantId: data.participantIdTo,
              participantShare: -data.amount,
              participantAmount: -data.amount
            }
          ]
        }
      }
    }
  });

  logger.info(result);
  return { success: true };
});

export const updateExpense = form(expenseUpdateSchema, async (formData, issue) => {
  logger.info(formData);
  const splitMode = parseSplitMode(formData.splitMode);
  if (!formData.isReimbursement && splitMode !== SplitMode.EVENLY) {
    if (formData.participants.some((p) => p.checked && p.share <= 0)) {
      invalid(issue.participants("Participant share should be > 0"));
    }
  }
  if (formData.isReimbursement && splitMode !== SplitMode.BY_AMOUNT) {
    invalid(issue.isReimbursement("reimbursement should be by amount"));
  }
  const { params } = getRequestEvent();

  const splits = computeExpenseSplitsTmp(
    formData.amount,
    splitMode,
    formData.paidBy,
    formData.isReimbursement,
    formData.participants.filter((p) => p.checked)
  );
  const [, result] = await prisma.$transaction([
    prisma.expenseSplit.deleteMany({
      where: {
        expenseId: params.expenseId
      }
    }),
    prisma.expense.update({
      where: {
        id: params.expenseId
      },
      data: {
        name: formData.name,
        amount: formData.amount,
        expenseDate: formData.expenseDate,
        isReimbursement: formData.isReimbursement,
        splitMode: splitMode,
        paidBy: {
          connect: {
            id: formData.paidBy
          }
        },
        expenseSplits: {
          createMany: {
            data: splits.splits
          }
        }
      }
    })
  ]);

  redirect(303, `/groups/${result.groupId}`);
});
