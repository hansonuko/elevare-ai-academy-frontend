"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCreateTask, useDeleteTask, useTasks, useUpdateTaskStatus } from "@/features/rooms/hooks";
import { useRoomTasksRealtime } from "@/features/rooms/realtime";
import type { RoomDetail, RoomTask, TaskStatus } from "@/features/rooms/types";

// "Lightweight" kanban (docs/01-blueprint.md §3.7) — status moves via a button, not a
// drag-and-drop library. No new dependency for a board this simple.
const COLUMNS: { status: TaskStatus; label: string }[] = [
  { status: "todo", label: "To do" },
  { status: "doing", label: "Doing" },
  { status: "done", label: "Done" },
];

function nextStatus(status: TaskStatus): TaskStatus | null {
  return status === "todo" ? "doing" : status === "doing" ? "done" : null;
}
function prevStatus(status: TaskStatus): TaskStatus | null {
  return status === "done" ? "doing" : status === "doing" ? "todo" : null;
}

function TaskCard({
  task,
  roomId,
  memberName,
}: {
  task: RoomTask;
  roomId: string;
  memberName: (userId: string) => string | null;
}) {
  const updateStatus = useUpdateTaskStatus(roomId);
  const deleteTask = useDeleteTask(roomId);
  const forward = nextStatus(task.status);
  const back = prevStatus(task.status);
  const assigneeName = task.assignee_id ? memberName(task.assignee_id) : null;

  return (
    <div className="space-y-2 rounded-lg border border-border bg-card p-3">
      <p className="text-sm font-medium">{task.title}</p>
      {assigneeName && <p className="text-xs text-muted-foreground">{assigneeName}</p>}
      <div className="flex items-center justify-between gap-2">
        <div className="flex gap-1">
          {back && (
            <Button
              size="xs"
              variant="ghost"
              onClick={() => updateStatus.mutate({ taskId: task.id, status: back })}
              disabled={updateStatus.isPending}
            >
              ← Back
            </Button>
          )}
          {forward && (
            <Button
              size="xs"
              variant="outline"
              onClick={() => updateStatus.mutate({ taskId: task.id, status: forward })}
              disabled={updateStatus.isPending}
            >
              {COLUMNS.find((c) => c.status === forward)?.label} →
            </Button>
          )}
        </div>
        <Button
          size="icon-xs"
          variant="ghost"
          onClick={() => deleteTask.mutate(task.id)}
          disabled={deleteTask.isPending}
          aria-label={`Delete task "${task.title}"`}
        >
          <Trash2 className="size-3" />
        </Button>
      </div>
    </div>
  );
}

export function TaskBoard({ room }: { room: RoomDetail }) {
  const { data: tasks } = useTasks(room.id);
  const createTask = useCreateTask(room.id);
  const queryClient = useQueryClient();
  const [title, setTitle] = useState("");

  function memberName(userId: string): string | null {
    const member = room.members.find((m) => m.userId === userId);
    return member?.fullName ?? member?.email ?? null;
  }

  useRoomTasksRealtime(room.id, (eventType, row) => {
    queryClient.setQueryData<RoomTask[]>(["rooms", room.id, "tasks"], (prev = []) => {
      if (eventType === "DELETE") return prev.filter((t) => t.id !== row.id);
      const mapped: RoomTask = {
        id: row.id,
        title: row.title,
        status: row.status,
        assignee_id: row.assignee_id,
        created_by: row.created_by,
        created_at: row.created_at,
        updated_at: row.updated_at,
      };
      return prev.some((t) => t.id === row.id)
        ? prev.map((t) => (t.id === row.id ? mapped : t))
        : [...prev, mapped];
    });
  });

  function handleCreate() {
    const value = title.trim();
    if (!value || createTask.isPending) return;
    createTask.mutate({ title: value });
    setTitle("");
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="New task…"
          onKeyDown={(e) => {
            if (e.key === "Enter") handleCreate();
          }}
        />
        <Button onClick={handleCreate} disabled={!title.trim() || createTask.isPending}>
          <Plus className="size-4" />
          Add
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {COLUMNS.map((col) => (
          <div key={col.status} className="space-y-2">
            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{col.label}</p>
            <div className="space-y-2">
              {tasks
                ?.filter((t) => t.status === col.status)
                .map((t) => <TaskCard key={t.id} task={t} roomId={room.id} memberName={memberName} />)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
