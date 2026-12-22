import { apiFetch } from "@/lib/api";
import type {
  Course,
  CourseDetail,
  CourseProgress,
  LessonProgressResult,
  QuizAnswerInput,
  QuizSubmitResult,
} from "./types";

export function listCourses() {
  return apiFetch<Course[]>("/courses");
}

export function getCourse(slug: string) {
  return apiFetch<CourseDetail>(`/courses/${slug}`);
}

export function getCourseProgress(courseId: string) {
  return apiFetch<CourseProgress>(`/progress/courses/${courseId}`);
}

export function updateLessonProgress(lessonId: string, input: { completed: boolean }) {
  return apiFetch<LessonProgressResult>(`/progress/lessons/${lessonId}`, {
    method: "PUT",
    body: JSON.stringify(input),
  });
}

export function submitQuiz(lessonId: string, answers: QuizAnswerInput[]) {
  return apiFetch<QuizSubmitResult>(`/progress/lessons/${lessonId}/quiz-submit`, {
    method: "POST",
    body: JSON.stringify({ answers }),
  });
}

export function verifyCertificate(code: string) {
  return apiFetch<{
    valid: boolean;
    courseTitle?: string | null;
    issuedAt?: string;
    pdfUrl?: string | null;
  }>(`/certificates/verify/${code}`);
}
