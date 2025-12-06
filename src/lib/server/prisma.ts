import { withAccelerate } from "@prisma/extension-accelerate";
import { env } from "$env/dynamic/private";
import { PrismaClient } from "../../generated/prisma/client.js";

const prisma = new PrismaClient({
  accelerateUrl: env.DATABASE_URL
}).$extends(withAccelerate());

export default prisma;
