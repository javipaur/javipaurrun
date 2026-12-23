import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth-helpers";
import { generateReelDraft } from "@/lib/reels/drafts";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  const drafts = await prisma.reelDraft.findMany({
    orderBy: { createdAt: "desc" },
    take: 30,
  });
  return NextResponse.json(drafts);
}

export async function POST() {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const result = await generateReelDraft();
    return NextResponse.json(result, { status: result.created ? 201 : 200 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Error interno" },
      { status: 500 }
    );
  }
}
