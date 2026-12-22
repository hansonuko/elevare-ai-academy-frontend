import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as adminApi from "./admin-api";

export function useAdminCourses() {
  return useQuery({ queryKey: ["admin", "courses"], queryFn: adminApi.listAdminCourses });
}

export function useAdminCourse(id: string) {
  return useQuery({
    queryKey: ["admin", "courses", id],
    queryFn: () => adminApi.getAdminCourse(id),
    enabled: Boolean(id),
  });
}

function useInvalidateAdminCourses() {
  const queryClient = useQueryClient();
  return (courseId?: string) => {
    queryClient.invalidateQueries({ queryKey: ["admin", "courses"] });
    queryClient.invalidateQueries({ queryKey: ["courses"] });
    if (courseId) {
      queryClient.invalidateQueries({ queryKey: ["admin", "courses", courseId] });
    }
  };
}

export function useCreateCourse() {
  const invalidate = useInvalidateAdminCourses();
  return useMutation({
    mutationFn: adminApi.createCourse,
    onSuccess: () => invalidate(),
  });
}

export function useUpdateCourse(courseId: string) {
  const invalidate = useInvalidateAdminCourses();
  return useMutation({
    mutationFn: (input: Parameters<typeof adminApi.updateCourse>[1]) =>
      adminApi.updateCourse(courseId, input),
    onSuccess: () => invalidate(courseId),
  });
}

export function useDeleteCourse() {
  const invalidate = useInvalidateAdminCourses();
  return useMutation({
    mutationFn: adminApi.deleteCourse,
    onSuccess: () => invalidate(),
  });
}

export function useCreateModule(courseId: string) {
  const invalidate = useInvalidateAdminCourses();
  return useMutation({
    mutationFn: (input: Parameters<typeof adminApi.createModule>[1]) =>
      adminApi.createModule(courseId, input),
    onSuccess: () => invalidate(courseId),
  });
}

export function useUpdateModule(courseId: string) {
  const invalidate = useInvalidateAdminCourses();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Parameters<typeof adminApi.updateModule>[1] }) =>
      adminApi.updateModule(id, input),
    onSuccess: () => invalidate(courseId),
  });
}

export function useDeleteModule(courseId: string) {
  const invalidate = useInvalidateAdminCourses();
  return useMutation({
    mutationFn: adminApi.deleteModule,
    onSuccess: () => invalidate(courseId),
  });
}

export function useCreateLesson(courseId: string) {
  const invalidate = useInvalidateAdminCourses();
  return useMutation({
    mutationFn: ({ moduleId, input }: { moduleId: string; input: Parameters<typeof adminApi.createLesson>[1] }) =>
      adminApi.createLesson(moduleId, input),
    onSuccess: () => invalidate(courseId),
  });
}

export function useUpdateLesson(courseId: string) {
  const invalidate = useInvalidateAdminCourses();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Parameters<typeof adminApi.updateLesson>[1] }) =>
      adminApi.updateLesson(id, input),
    onSuccess: () => invalidate(courseId),
  });
}

export function useDeleteLesson(courseId: string) {
  const invalidate = useInvalidateAdminCourses();
  return useMutation({
    mutationFn: adminApi.deleteLesson,
    onSuccess: () => invalidate(courseId),
  });
}

export function useCreateQuizQuestion(courseId: string) {
  const invalidate = useInvalidateAdminCourses();
  return useMutation({
    mutationFn: ({ lessonId, input }: { lessonId: string; input: adminApi.QuestionInput }) =>
      adminApi.createQuizQuestion(lessonId, input),
    onSuccess: () => invalidate(courseId),
  });
}

export function useUpdateQuizQuestion(courseId: string) {
  const invalidate = useInvalidateAdminCourses();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: adminApi.QuestionInput }) =>
      adminApi.updateQuizQuestion(id, input),
    onSuccess: () => invalidate(courseId),
  });
}

export function useDeleteQuizQuestion(courseId: string) {
  const invalidate = useInvalidateAdminCourses();
  return useMutation({
    mutationFn: adminApi.deleteQuizQuestion,
    onSuccess: () => invalidate(courseId),
  });
}
