"use client";

import { useState } from "react";
import { cn } from "cn";
import { Card, CardContent } from "@/components/ui/card";
import { useRoom } from "@/features/rooms/hooks";
import { ChatPanel } from "./chat-panel";
import { TaskBoard } from "./task-board";
import { FileShelf } from "./file-shelf";

const TABS = [
  { id: "chat", label: "Chat" },
  { id: "tasks", label: "Tasks" },
  { id: "files", label: "Files" },
] as const;
type TabId = (typeof TABS)[number]["id"];

export function RoomDetail({ roomId }: { roomId: string }) {
  const { data: room, isLoading, error } = useRoom(roomId);
  const [tab, setTab] = useState<TabId>("chat");

  if (isLoading) return <p className="text-sm text-muted-foreground">Loading…</p>;
  if (error) return <p className="text-sm text-destructive">{error.message}</p>;
  if (!room) return null;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight">{room.name}</h1>
        <p className="text-sm text-muted-foreground">
          {room.members.length} member{room.members.length === 1 ? "" : "s"}
        </p>
      </div>

      <div className="flex gap-1 border-b border-border" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              "border-b-2 border-transparent px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground",
              tab === t.id && "border-primary text-foreground",
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <Card>
        <CardContent className="pt-6">
          {tab === "chat" && <ChatPanel room={room} />}
          {tab === "tasks" && <TaskBoard room={room} />}
          {tab === "files" && <FileShelf roomId={room.id} />}
        </CardContent>
      </Card>
    </div>
  );
}
