import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError } from "@/lib/api";
import * as api from "./api";

export function useCourses() {
  return useQuery({ queryKey: ["courses"], queryFn: api.listCourses });
}

export function useCourse(slug: string) {
  return useQuery({
    queryKey: ["courses", slug],
    queryFn: () => api.getCourse(slug),
    enabled: Boolean(slug),
    // A 402 (payment required) is a terminal business state, not a transient failure —
    // retrying it can't change the outcome, unlike a real 500.
    retry: (failureCount, error) => error instanceof ApiError && error.status === 402 ? false : failureCount < 3,
  });
}

export function useCourseProgress(courseId: string | undefined) {
  return useQuery({
    queryKey: ["progress", courseId],
    queryFn: () => api.getCourseProgress(courseId as string),
    enabled: Boolean(courseId),
  });
}

export function useUpdateLessonProgress(courseId: string | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ lessonId, completed }: { lessonId: string; completed: boolean }) =>
      api.updateLessonProgress(lessonId, { completed }),
    onSuccess: () => {
      if (courseId) {
        queryClient.invalidateQueries({ queryKey: ["progress", courseId] });
      }
    },
  });
}

export function useSubmitQuiz(courseId: string | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ lessonId, answers }: { lessonId: string; answers: Parameters<typeof api.submitQuiz>[1] }) =>
      api.submitQuiz(lessonId, answers),
    onSuccess: () => {
      if (courseId) {
        queryClient.invalidateQueries({ queryKey: ["progress", courseId] });
      }
    },
  });
}

export function useVerifyCertificate(code: string) {
  return useQuery({
    queryKey: ["certificates", "verify", code],
    queryFn: () => api.verifyCertificate(code),
    enabled: Boolean(code),
    retry: false,
  });
}
