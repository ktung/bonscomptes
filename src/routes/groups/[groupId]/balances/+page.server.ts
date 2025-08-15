import { mockBalances, mockGroupData } from "$lib/mocks/mocks";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async () => {
  return { group: mockGroupData, balances: mockBalances };
};
