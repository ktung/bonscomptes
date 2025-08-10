import { dev } from "$app/environment";

export const logger = {
  info: (message?: unknown, ...optionalParams: unknown[]) => {
    if (dev) {
      console.log(message, optionalParams);
    }
  },
  error: (message?: unknown, ...optionalParams: unknown[]) => {
    if (dev) {
      console.error(message, optionalParams);
    }
  }
};
