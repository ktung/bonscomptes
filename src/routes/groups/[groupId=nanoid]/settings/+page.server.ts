import { redirect } from "@sveltejs/kit";
import { dev } from "$app/environment";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = () => {
  if (!dev) {
    throw redirect(307, "/");
  }
};
