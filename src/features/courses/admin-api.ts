import { apiFetch } from "@/lib/api";
import type {
  AdminLesson,
  AdminQuizQuestion,
  Course,
  ContentType,
  Lesson,
  Module,
  QuestionType,
  Track,
} from "./types";

type AdminModule = Omit<Module, "lessons"> & { lessons: AdminLesson[] };
type AdminCourse = Course & { modules?: AdminModule[] };

export function listAdminCourses() {
  return apiFetch<Course[]>("/admin/courses");
}

export function getAdminCourse(id: string) {
  return apiFetch<AdminCourse>(`/admin/courses/${id}`);
}

export function createCourse(input: { title: string; slug: string; description?: string; track: Track; priceNgn?: number }) {
  return apiFetch<Course>("/admin/courses", { method: "POST", body: JSON.stringify(input) });
}

export function updateCourse(
  id: string,
  input: Partial<{ title: string; slug: string; description: string; track: Track; priceNgn: number; isPublished: boolean }>,
) {
  return apiFetch<Course>(`/admin/courses/${id}`, { method: "PATCH", body: JSON.stringify(input) });
}

export function deleteCourse(id: string) {
  return apiFetch<void>(`/admin/courses/${id}`, { method: "DELETE" });
}

export function createModule(courseId: string, input: { title: string; position?: number }) {
  return apiFetch<Module>(`/admin/courses/${courseId}/modules`, {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function updateModule(id: string, input: Partial<{ title: string; position: number }>) {
  return apiFetch<Module>(`/admin/modules/${id}`, { method: "PATCH", body: JSON.stringify(input) });
}

export function deleteModule(id: string) {
  return apiFetch<void>(`/admin/modules/${id}`, { method: "DELETE" });
}

export function createLesson(
  moduleId: string,
  input: {
    title: string;
    contentType: ContentType;
    cloudinaryAssetId?: string;
    contentMd?: string;
    durationSeconds?: number;
    position?: number;
  },
) {
  return apiFetch<Lesson>(`/admin/modules/${moduleId}/lessons`, {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function updateLesson(
  id: string,
  input: Partial<{
    title: string;
    contentType: ContentType;
    cloudinaryAssetId: string;
    contentMd: string;
    durationSeconds: number;
    position: number;
  }>,
) {
  return apiFetch<Lesson>(`/admin/lessons/${id}`, { method: "PATCH", body: JSON.stringify(input) });
}

export function deleteLesson(id: string) {
  return apiFetch<void>(`/admin/lessons/${id}`, { method: "DELETE" });
}

export type QuestionInput =
  | { questionType: Extract<QuestionType, "multiple_choice">; prompt: string; options: { text: string; isCorrect: boolean }[]; position?: number }
  | { questionType: Extract<QuestionType, "short_answer">; prompt: string; correctAnswer: string; position?: number };

export function createQuizQuestion(lessonId: string, input: QuestionInput) {
  return apiFetch<AdminQuizQuestion>(`/admin/lessons/${lessonId}/questions`, {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function updateQuizQuestion(id: string, input: QuestionInput) {
  return apiFetch<AdminQuizQuestion>(`/admin/questions/${id}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

export function deleteQuizQuestion(id: string) {
  return apiFetch<void>(`/admin/questions/${id}`, { method: "DELETE" });
}
