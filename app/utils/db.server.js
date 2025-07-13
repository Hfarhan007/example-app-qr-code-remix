import { PrismaClient } from "@prisma/client";

let prisma;

if (typeof global !== "undefined") {
  if (!global.__prisma) {
    global.__prisma = new PrismaClient();
  }
  prisma = global.__prisma;
} else {
  prisma = new PrismaClient();
}

export default prisma;
