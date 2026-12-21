export type Track = "web_dev" | "app_dev" | "full_ai_stack";
export type ContentType = "video" | "text" | "quiz";

export interface Course {
  id: string;
  title: string;
  slug: string;
  description: string;
  track: Track;
  price_ngn: number;
  is_published?: boolean;
  created_at?: string;
}

export interface Lesson {
  id: string;
  title: string;
  content_type: ContentType;
  cloudinary_asset_id: string | null;
  content_md: string | null;
  duration_seconds: number | null;
  position: number;
}

export interface Module {
  id: string;
  title: string;
  position: number;
  lessons: Lesson[];
}

export interface CourseDetail extends Course {
  modules: Module[];
}

export interface LessonProgressResult {
  progress: { id: string; lesson_id: string; completed_at: string | null; quiz_score: number | null };
  certificate: { id: string; verification_code: string } | null;
}

export interface CourseProgress {
  completedLessonIds: string[];
  totalLessons: number;
}
