import type { Handle } from "@sveltejs/kit";
import { securityHeaders } from "./config";

export const handleSecurityHeaders: Handle = async ({ event, resolve }) => {
  const response = await resolve(event);

  securityHeaders.forEach(({ name, value }) => {
    if (value) {
      response.headers.set(name, value);
    } else {
      response.headers.delete(name);
    }
  });

  return response;
};
