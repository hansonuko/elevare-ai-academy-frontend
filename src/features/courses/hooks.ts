import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as api from "./api";

export function useCourses() {
  return useQuery({ queryKey: ["courses"], queryFn: api.listCourses });
}

export function useCourse(slug: string) {
  return useQuery({
    queryKey: ["courses", slug],
    queryFn: () => api.getCourse(slug),
    enabled: Boolean(slug),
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
    mutationFn: ({ lessonId, completed, quizScore }: { lessonId: string; completed: boolean; quizScore?: number }) =>
      api.updateLessonProgress(lessonId, { completed, quizScore }),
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
