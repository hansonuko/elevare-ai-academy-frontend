export type RoomType = "referral_branch" | "project";

export interface Room {
  id: string;
  type: RoomType;
  name: string;
  ownerId: string;
  createdAt: string;
}

export interface RoomMember {
  userId: string;
  email: string | null;
  fullName: string | null;
  joinedAt: string;
}

export interface RoomDetail extends Room {
  members: RoomMember[];
}

export interface RoomMessage {
  id: string;
  userId: string;
  authorName: string;
  body: string;
  createdAt: string;
}

export type TaskStatus = "todo" | "doing" | "done";

export interface RoomTask {
  id: string;
  title: string;
  status: TaskStatus;
  assignee_id: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface RoomFile {
  id: string;
  user_id: string;
  filename: string;
  url: string;
  content_type: string;
  size_bytes: number;
  created_at: string;
}
