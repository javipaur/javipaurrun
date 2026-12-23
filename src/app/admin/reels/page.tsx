import { prisma } from "@/lib/prisma";
import ReelsBoard from "./ReelsBoard";

export default async function AdminReelsPage() {
  const drafts = await prisma.reelDraft.findMany({
    orderBy: { createdAt: "desc" },
    take: 30,
  });

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Reels</h1>
        <p className="text-sm text-gray-500 mt-1">
          Revisa el vídeo, la historia y el caption exacto. Publicar envía a Instagram al instante.
        </p>
      </div>
      <ReelsBoard initialDrafts={JSON.parse(JSON.stringify(drafts))} />
    </div>
  );
}
