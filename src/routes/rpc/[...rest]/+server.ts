import { onError } from "@orpc/server";
import { RPCHandler } from "@orpc/server/fetch";
import { rpcRouter } from "$lib/server/router";
import type { RequestHandler } from "./$types";

const handler = new RPCHandler(rpcRouter, {
  interceptors: [
    onError((error) => {
      console.error(error);
    })
  ]
});

const handle: RequestHandler = async ({ request }) => {
  const { response } = await handler.handle(request, {
    prefix: "/rpc"
  });

  return response ?? new Response("Not Found", { status: 404 });
};

export const HEAD = handle;
export const GET = handle;
export const POST = handle;
export const PUT = handle;
export const PATCH = handle;
export const DELETE = handle;
