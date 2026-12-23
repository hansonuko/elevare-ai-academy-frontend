import Link from "next/link";
import { RoomDetail } from "./room-detail";

export default async function RoomDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return (
    <div className="space-y-6">
      <Link href="/dashboard/rooms" className="text-sm text-muted-foreground hover:text-foreground">
        ← All rooms
      </Link>
      <RoomDetail roomId={id} />
    </div>
  );
}
