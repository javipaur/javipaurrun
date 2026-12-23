import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth-helpers";
import { regenerateReelDraft } from "@/lib/reels/drafts";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(_req: Request, { params }: RouteContext) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const { id } = await params;
    return NextResponse.json({ draft: await regenerateReelDraft(id) });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Error interno" },
      { status: 400 }
    );
  }
}
