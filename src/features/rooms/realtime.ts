"use client";

/**
 * Realtime (docs/01-blueprint.md §3.7, docs/02-architecture-and-stack.md): straight from the
 * browser to Supabase, never through the backend Worker — Postgres Changes for chat/kanban,
 * Presence + Broadcast for who's online and typing. The backend's SELECT RLS policies on
 * room_messages/room_tasks (Phase 5 migration) are what make this safe: a subscriber only
 * ever receives changes for rooms they're actually a member of. `createClient()` (the same
 * browser client used for auth) keeps Realtime's own auth token in sync with the user's
 * session automatically — no manual `setAuth` wiring needed here.
 */

import { useEffect, useRef, useState } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import type { TaskStatus } from "./types";

export function useCurrentUser() {
  const [user, setUser] = useState<{ userId: string; displayName: string } | null>(null);

  useEffect(() => {
    let cancelled = false;
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      if (cancelled || !data.user) return;
      const fullName = (data.user.user_metadata as { full_name?: string } | undefined)?.full_name;
      setUser({ userId: data.user.id, displayName: fullName || data.user.email || "You" });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return user;
}

export interface RoomMessageRow {
  id: string;
  room_id: string;
  user_id: string;
  body: string;
  created_at: string;
}

/** Fires once per new message inserted into this room by anyone (including the current
 * user's own — the sender's optimistic cache update in useSendMessage and this subscription
 * can both deliver the same message; callers key by `id` to de-dupe). */
export function useRoomMessagesRealtime(roomId: string, onInsert: (row: RoomMessageRow) => void) {
  const callbackRef = useRef(onInsert);
  useEffect(() => {
    callbackRef.current = onInsert;
  });

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel(`room-messages:${roomId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "room_messages", filter: `room_id=eq.${roomId}` },
        (payload) => callbackRef.current(payload.new as unknown as RoomMessageRow),
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [roomId]);
}

export interface RoomTaskRow {
  id: string;
  room_id: string;
  title: string;
  status: TaskStatus;
  assignee_id: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
}

/** Fires on every insert/update/delete to this room's kanban tasks — `eventType` tells the
 * caller which. */
export function useRoomTasksRealtime(
  roomId: string,
  onChange: (eventType: "INSERT" | "UPDATE" | "DELETE", row: RoomTaskRow) => void,
) {
  const callbackRef = useRef(onChange);
  useEffect(() => {
    callbackRef.current = onChange;
  });

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel(`room-tasks:${roomId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "room_tasks", filter: `room_id=eq.${roomId}` },
        (payload) => {
          const row = (payload.eventType === "DELETE" ? payload.old : payload.new) as unknown as RoomTaskRow;
          callbackRef.current(payload.eventType as "INSERT" | "UPDATE" | "DELETE", row);
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [roomId]);
}

const TYPING_TIMEOUT_MS = 3000;

/** Presence (who's online) + Broadcast (typing indicator) for one room — neither touches
 * Postgres, so there's nothing for the backend to serve here. */
export function useRoomPresence(roomId: string, you: { userId: string; displayName: string } | null) {
  const [onlineUserIds, setOnlineUserIds] = useState<string[]>([]);
  const [typingUserIds, setTypingUserIds] = useState<string[]>([]);
  const channelRef = useRef<RealtimeChannel | null>(null);
  const typingTimeoutsRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  useEffect(() => {
    if (!you) return;
    const supabase = createClient();
    const channel = supabase.channel(`room-presence:${roomId}`, {
      config: { presence: { key: you.userId } },
    });
    channelRef.current = channel;
    const typingTimeouts = typingTimeoutsRef.current;

    channel
      .on("presence", { event: "sync" }, () => {
        setOnlineUserIds(Object.keys(channel.presenceState()));
      })
      .on("broadcast", { event: "typing" }, ({ payload }) => {
        const userId = payload.userId as string;
        if (userId === you.userId) return;

        setTypingUserIds((prev) => (prev.includes(userId) ? prev : [...prev, userId]));
        const existing = typingTimeouts.get(userId);
        if (existing) clearTimeout(existing);
        typingTimeouts.set(
          userId,
          setTimeout(() => {
            setTypingUserIds((prev) => prev.filter((id) => id !== userId));
            typingTimeouts.delete(userId);
          }, TYPING_TIMEOUT_MS),
        );
      })
      .subscribe(async (status) => {
        if (status === "SUBSCRIBED") {
          await channel.track({ displayName: you.displayName, onlineAt: new Date().toISOString() });
        }
      });

    return () => {
      for (const timeout of typingTimeouts.values()) clearTimeout(timeout);
      typingTimeouts.clear();
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId, you?.userId, you?.displayName]);

  function broadcastTyping() {
    if (!you) return;
    channelRef.current?.send({ type: "broadcast", event: "typing", payload: { userId: you.userId } });
  }

  return { onlineUserIds, typingUserIds, broadcastTyping };
}
