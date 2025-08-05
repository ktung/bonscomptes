import { createRouterClient } from "@orpc/server";
import { rpcRouter } from "./router";

export const rpcClient = createRouterClient(rpcRouter);
