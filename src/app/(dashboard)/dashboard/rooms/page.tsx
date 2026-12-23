"use client";

import Link from "next/link";
import { Users } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useRooms } from "@/features/rooms/hooks";

const TYPE_LABELS: Record<string, string> = {
  referral_branch: "Branch team",
  project: "Project team",
};

export default function RoomsPage() {
  const { data: rooms, isLoading, error } = useRooms();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight">Rooms</h1>
        <p className="text-sm text-muted-foreground">
          Chat, share files, and track tasks with your team — in real time.
        </p>
      </div>

      {isLoading && <p className="text-sm text-muted-foreground">Loading…</p>}
      {error && <p className="text-sm text-destructive">{error.message}</p>}

      {rooms && rooms.length === 0 && (
        <Card>
          <CardContent className="pt-6 text-sm text-muted-foreground">
            You don&rsquo;t have a room yet. Referral branch rooms unlock automatically once one
            of your direct referrals completes payment — see the Referrals page.
          </CardContent>
        </Card>
      )}

      {rooms && rooms.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rooms.map((room) => (
            <Link key={room.id} href={`/dashboard/rooms/${room.id}`}>
              <Card className="h-full transition-colors hover:border-primary/50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Users className="size-4 text-muted-foreground" />
                    {room.name}
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-xs text-muted-foreground">
                  {TYPE_LABELS[room.type] ?? room.type}
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
