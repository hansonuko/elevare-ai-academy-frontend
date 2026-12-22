"use client";

import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useAdminCourse,
  useCreateLesson,
  useCreateModule,
  useDeleteLesson,
  useDeleteModule,
  useUpdateCourse,
  useUpdateLesson,
  useUpdateModule,
} from "@/features/courses/admin-hooks";
import {
  createCourseSchema,
  createLessonSchema,
  createModuleSchema,
  type CreateCourseValues,
  type CreateLessonValues,
  type CreateModuleValues,
} from "@/features/courses/schemas";
import type { AdminLesson, ContentType, Module, Track } from "@/features/courses/types";
import { QuizQuestionsEditor } from "./quiz-questions-editor";

const TRACK_LABELS: Record<Track, string> = {
  web_dev: "Web dev",
  app_dev: "App dev",
  full_ai_stack: "Full AI stack",
};

const CONTENT_TYPE_LABELS: Record<ContentType, string> = {
  video: "Video",
  text: "Text",
  quiz: "Quiz",
};

type AdminModule = Omit<Module, "lessons"> & { lessons: AdminLesson[] };

function CourseDetailsForm({
  courseId,
  course,
}: {
  courseId: string;
  course: { title: string; slug: string; description: string; track: Track; price_ngn: number; is_published?: boolean };
}) {
  const updateCourse = useUpdateCourse(courseId);
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<CreateCourseValues>({
    resolver: zodResolver(createCourseSchema),
    defaultValues: {
      title: course.title,
      slug: course.slug,
      description: course.description,
      track: course.track,
      priceNgn: course.price_ngn,
    },
  });

  async function onSubmit(values: CreateCourseValues) {
    try {
      await updateCourse.mutateAsync(values);
      toast.success("Course saved");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save course");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="title">Title</Label>
          <Input id="title" {...register("title")} />
          {errors.title && <p className="text-sm text-destructive">{errors.title.message}</p>}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="slug">Slug</Label>
          <Input id="slug" {...register("slug")} />
          {errors.slug && <p className="text-sm text-destructive">{errors.slug.message}</p>}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" rows={3} {...register("description")} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="track">Track</Label>
          <Controller
            control={control}
            name="track"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="track" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(TRACK_LABELS) as Track[]).map((track) => (
                    <SelectItem key={track} value={track}>
                      {TRACK_LABELS[track]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="priceNgn">Price (NGN)</Label>
          <Input id="priceNgn" type="number" min={0} {...register("priceNgn", { valueAsNumber: true })} />
        </div>
      </div>

      <div className="flex items-center justify-between">
        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          <Switch
            checked={Boolean(course.is_published)}
            onCheckedChange={(checked) =>
              updateCourse.mutate(
                { isPublished: checked },
                {
                  onSuccess: () => toast.success(checked ? "Published" : "Unpublished"),
                  onError: (err) => toast.error(err.message),
                },
              )
            }
          />
          Published
        </label>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving…" : "Save changes"}
        </Button>
      </div>
    </form>
  );
}

function AddLessonForm({
  moduleId,
  courseId,
  nextPosition,
}: {
  moduleId: string;
  courseId: string;
  nextPosition: number;
}) {
  const createLesson = useCreateLesson(courseId);
  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isSubmitting },
  } = useForm<CreateLessonValues>({
    resolver: zodResolver(createLessonSchema),
    defaultValues: { title: "", contentType: "video", cloudinaryAssetId: "", contentMd: "", position: nextPosition },
  });
  const contentType = useWatch({ control, name: "contentType" });

  async function onSubmit(values: CreateLessonValues) {
    try {
      await createLesson.mutateAsync({ moduleId, input: values });
      reset({
        title: "",
        contentType: values.contentType,
        cloudinaryAssetId: "",
        contentMd: "",
        durationSeconds: undefined,
        position: nextPosition + 1,
      });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to add lesson");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-2 sm:grid-cols-[2fr_1fr_1.5fr_1fr_auto] sm:items-start">
      <div>
        <Input placeholder="Lesson title" {...register("title")} />
        {errors.title && <p className="text-sm text-destructive">{errors.title.message}</p>}
      </div>
      <Controller
        control={control}
        name="contentType"
        render={({ field }) => (
          <Select value={field.value} onValueChange={field.onChange}>
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {(Object.keys(CONTENT_TYPE_LABELS) as ContentType[]).map((type) => (
                <SelectItem key={type} value={type}>
                  {CONTENT_TYPE_LABELS[type]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      />
      <Input placeholder="Cloudinary asset id" {...register("cloudinaryAssetId")} />
      <Input
        type="number"
        min={0}
        placeholder="Duration (s)"
        {...register("durationSeconds", { valueAsNumber: true })}
      />
      <Button type="submit" variant="secondary" disabled={isSubmitting}>
        Add lesson
      </Button>
      {contentType === "text" && (
        <Textarea
          placeholder="Lesson text content (markdown)"
          rows={3}
          className="sm:col-span-5"
          {...register("contentMd")}
        />
      )}
    </form>
  );
}

function LessonRow({ lesson, courseId }: { lesson: AdminLesson; courseId: string }) {
  const updateLesson = useUpdateLesson(courseId);
  const deleteLesson = useDeleteLesson(courseId);
  const [title, setTitle] = useState(lesson.title);
  const [contentMd, setContentMd] = useState(lesson.content_md ?? "");

  return (
    <div className="space-y-2 py-2 pl-4">
      <div className="flex items-center justify-between gap-3">
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onBlur={() => {
            if (title.trim() && title !== lesson.title) {
              updateLesson.mutate(
                { id: lesson.id, input: { title } },
                { onError: (err) => toast.error(err.message) },
              );
            }
          }}
          className="max-w-xs"
        />
        <span className="text-xs text-muted-foreground">{CONTENT_TYPE_LABELS[lesson.content_type]}</span>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            if (!window.confirm(`Delete lesson "${lesson.title}"?`)) return;
            deleteLesson.mutate(lesson.id, { onError: (err) => toast.error(err.message) });
          }}
        >
          Delete
        </Button>
      </div>
      {lesson.content_type === "text" && (
        <Textarea
          value={contentMd}
          onChange={(e) => setContentMd(e.target.value)}
          onBlur={() => {
            if (contentMd !== (lesson.content_md ?? "")) {
              updateLesson.mutate(
                { id: lesson.id, input: { contentMd } },
                { onError: (err) => toast.error(err.message) },
              );
            }
          }}
          rows={2}
          placeholder="Lesson text content (markdown)"
        />
      )}
      {lesson.content_type === "quiz" && (
        <QuizQuestionsEditor
          lessonId={lesson.id}
          courseId={courseId}
          questions={lesson.quiz_questions ?? []}
        />
      )}
    </div>
  );
}

function ModuleCard({ module, courseId }: { module: AdminModule; courseId: string }) {
  const updateModule = useUpdateModule(courseId);
  const deleteModule = useDeleteModule(courseId);
  const [title, setTitle] = useState(module.title);

  return (
    <div className="rounded-lg border border-border p-4">
      <div className="flex items-center justify-between gap-3">
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onBlur={() => {
            if (title.trim() && title !== module.title) {
              updateModule.mutate(
                { id: module.id, input: { title } },
                { onError: (err) => toast.error(err.message) },
              );
            }
          }}
          className="max-w-xs font-medium"
        />
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            if (!window.confirm(`Delete module "${module.title}" and all its lessons?`)) return;
            deleteModule.mutate(module.id, { onError: (err) => toast.error(err.message) });
          }}
        >
          Delete module
        </Button>
      </div>

      <div className="mt-3 divide-y divide-border">
        {module.lessons
          .sort((a, b) => a.position - b.position)
          .map((lesson) => (
            <LessonRow key={lesson.id} lesson={lesson} courseId={courseId} />
          ))}
      </div>

      <Separator className="my-3" />
      <AddLessonForm moduleId={module.id} courseId={courseId} nextPosition={module.lessons.length} />
    </div>
  );
}

function AddModuleForm({ courseId, nextPosition }: { courseId: string; nextPosition: number }) {
  const createModule = useCreateModule(courseId);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateModuleValues>({
    resolver: zodResolver(createModuleSchema),
    defaultValues: { title: "", position: nextPosition },
  });

  async function onSubmit(values: CreateModuleValues) {
    try {
      await createModule.mutateAsync(values);
      reset({ title: "", position: nextPosition + 1 });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to add module");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex gap-2">
      <div className="flex-1">
        <Input placeholder="New module title" {...register("title")} />
        {errors.title && <p className="text-sm text-destructive">{errors.title.message}</p>}
      </div>
      <Button type="submit" disabled={isSubmitting}>
        Add module
      </Button>
    </form>
  );
}

export function CourseEditor({ courseId }: { courseId: string }) {
  const { data: course, isLoading, error } = useAdminCourse(courseId);

  if (isLoading) return <p className="text-sm text-muted-foreground">Loading…</p>;
  if (error) return <p className="text-sm text-destructive">{error.message}</p>;
  if (!course) return null;

  const modules = (course.modules ?? []).slice().sort((a, b) => a.position - b.position);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Course details</CardTitle>
        </CardHeader>
        <CardContent>
          <CourseDetailsForm courseId={courseId} course={course} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Modules & lessons</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {modules.map((module) => (
            <ModuleCard key={module.id} module={module} courseId={courseId} />
          ))}
          <AddModuleForm courseId={courseId} nextPosition={modules.length} />
        </CardContent>
      </Card>
    </div>
  );
}
