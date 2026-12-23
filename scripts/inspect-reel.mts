import { prisma } from "../src/lib/prisma";

const draft = await prisma.reelDraft.findFirst({ orderBy: { createdAt: "desc" } });
console.log(JSON.stringify(draft, null, 2));
await prisma.$disconnect();
