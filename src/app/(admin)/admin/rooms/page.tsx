"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Plus, Users, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useSearchUsers } from "@/features/admin-users/hooks";
import { useAllRoomsAdmin, useCreateProjectRoom } from "@/features/rooms/admin-hooks";

const TYPE_LABELS: Record<string, string> = {
  referral_branch: "Branch team",
  project: "Project team",
};

interface PickedMember {
  id: string;
  label: string;
}

function MemberPicker({
  picked,
  onAdd,
  onRemove,
}: {
  picked: PickedMember[];
  onAdd: (member: PickedMember) => void;
  onRemove: (id: string) => void;
}) {
  const [search, setSearch] = useState("");
  const [submittedSearch, setSubmittedSearch] = useState("");
  const { data: results, isLoading } = useSearchUsers(submittedSearch);

  function handleSearch() {
    setSubmittedSearch(search.trim());
  }

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSearch();
          }}
          placeholder="Search by name or email to add a member…"
        />
        <Button type="button" variant="secondary" onClick={handleSearch}>
          Search
        </Button>
      </div>

      {isLoading && <p className="text-sm text-muted-foreground">Searching…</p>}

      {submittedSearch && results && results.length === 0 && (
        <p className="text-sm text-muted-foreground">No users found.</p>
      )}

      {results && results.length > 0 && (
        <div className="space-y-1 rounded-lg border border-border p-2">
          {results.map((user) => {
            const alreadyPicked = picked.some((p) => p.id === user.id);
            return (
              <div key={user.id} className="flex items-center justify-between gap-3 px-1 py-1 text-sm">
                <span className="truncate">{user.full_name ?? user.email}</span>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={alreadyPicked}
                  onClick={() => onAdd({ id: user.id, label: user.full_name ?? user.email })}
                >
                  {alreadyPicked ? "Added" : "Add"}
                </Button>
              </div>
            );
          })}
        </div>
      )}

      {picked.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {picked.map((member) => (
            <span
              key={member.id}
              className="flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs text-secondary-foreground"
            >
              {member.label}
              <button type="button" onClick={() => onRemove(member.id)} aria-label={`Remove ${member.label}`}>
                <X className="size-3" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function CreateProjectRoomForm() {
  const [name, setName] = useState("");
  const [picked, setPicked] = useState<PickedMember[]>([]);
  const createRoom = useCreateProjectRoom();

  function handleCreate() {
    if (!name.trim() || picked.length === 0) return;
    createRoom.mutate(
      { name: name.trim(), memberIds: picked.map((p) => p.id) },
      {
        onSuccess: () => {
          toast.success("Project room created");
          setName("");
          setPicked([]);
        },
        onError: (err) => toast.error(err.message),
      },
    );
  }

  return (
    <div className="space-y-4">
      <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Room name (e.g. Capstone Team 1)" />
      <MemberPicker
        picked={picked}
        onAdd={(member) => setPicked((prev) => [...prev, member])}
        onRemove={(id) => setPicked((prev) => prev.filter((p) => p.id !== id))}
      />
      <Button onClick={handleCreate} disabled={!name.trim() || picked.length === 0 || createRoom.isPending}>
        <Plus className="size-4" />
        {createRoom.isPending ? "Creating…" : "Create project room"}
      </Button>
    </div>
  );
}

export default function AdminRoomsPage() {
  const { data: rooms, isLoading, error } = useAllRoomsAdmin();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight">Rooms</h1>
        <p className="text-sm text-muted-foreground">
          Referral-branch rooms unlock automatically. Project rooms are ad hoc — pick the team yourself.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Create a project room</CardTitle>
        </CardHeader>
        <CardContent>
          <CreateProjectRoomForm />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">All rooms</CardTitle>
        </CardHeader>
        <CardContent className="space-y-1">
          {isLoading && <p className="text-sm text-muted-foreground">Loading…</p>}
          {error && <p className="text-sm text-destructive">{error.message}</p>}
          {rooms?.length === 0 && <p className="text-sm text-muted-foreground">No rooms yet.</p>}
          {rooms?.map((room) => (
            <div
              key={room.id}
              className="flex flex-wrap items-center justify-between gap-3 border-b border-border py-3 last:border-0"
            >
              <div className="flex items-center gap-2">
                <Users className="size-4 text-muted-foreground" />
                <span className="text-sm font-medium">{room.name}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground">{TYPE_LABELS[room.type] ?? room.type}</span>
                <span className="text-xs text-muted-foreground">{new Date(room.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
