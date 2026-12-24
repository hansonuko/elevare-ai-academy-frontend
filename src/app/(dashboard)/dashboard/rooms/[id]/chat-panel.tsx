"use client";

import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useMessages, useSendMessage } from "@/features/rooms/hooks";
import { useCurrentUser, useRoomMessagesRealtime, useRoomPresence } from "@/features/rooms/realtime";
import type { RoomDetail, RoomMessage } from "@/features/rooms/types";

export function ChatPanel({ room }: { room: RoomDetail }) {
  const { data: messages } = useMessages(room.id);
  const sendMessage = useSendMessage(room.id);
  const you = useCurrentUser();
  const { onlineUserIds, typingUserIds, broadcastTyping } = useRoomPresence(room.id, you);
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  function memberName(userId: string): string {
    const member = room.members.find((m) => m.userId === userId);
    return member?.fullName ?? member?.email ?? "Someone";
  }

  useRoomMessagesRealtime(room.id, (row) => {
    queryClient.setQueryData<RoomMessage[]>(["rooms", room.id, "messages"], (prev) => {
      if (prev?.some((m) => m.id === row.id)) return prev;
      const next: RoomMessage = {
        id: row.id,
        userId: row.user_id,
        authorName: memberName(row.user_id),
        body: row.body,
        createdAt: row.created_at,
      };
      return prev ? [...prev, next] : [next];
    });
  });

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages?.length]);

  function handleSend() {
    const body = draft.trim();
    if (!body || sendMessage.isPending) return;
    sendMessage.mutate(body);
    setDraft("");
  }

  const typingNames = typingUserIds.map(memberName);

  return (
    <div className="flex h-[32rem] flex-col">
      <div className="flex items-center justify-between border-b border-border pb-2">
        <span className="text-xs text-muted-foreground">
          {onlineUserIds.length} online · {room.members.length} member{room.members.length === 1 ? "" : "s"}
        </span>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto py-3">
        {(!messages || messages.length === 0) && (
          <p className="text-sm text-muted-foreground">No messages yet — say hello.</p>
        )}
        {messages?.map((m) => (
          <div key={m.id} className="text-sm">
            <span className="font-medium">{m.authorName}</span>{" "}
            <span className="text-xs text-muted-foreground">
              {new Date(m.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            </span>
            <p className="whitespace-pre-wrap">{m.body}</p>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <div className="h-4 text-xs text-muted-foreground italic">
        {typingNames.length > 0 && `${typingNames.join(", ")} typing…`}
      </div>

      <div className="flex gap-2">
        <Input
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
            broadcastTyping();
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSend();
          }}
          placeholder="Message your team…"
        />
        <Button
          onClick={handleSend}
          disabled={!draft.trim() || sendMessage.isPending}
          aria-label="Send message"
        >
          <Send className="size-4" />
        </Button>
      </div>
    </div>
  );
}
