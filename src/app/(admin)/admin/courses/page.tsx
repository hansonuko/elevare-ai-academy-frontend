"use client";

import Link from "next/link";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAdminCourses, useCreateCourse, useDeleteCourse, useUpdateCourse } from "@/features/courses/admin-hooks";
import { createCourseSchema, type CreateCourseValues } from "@/features/courses/schemas";
import type { Track } from "@/features/courses/types";

const TRACK_LABELS: Record<Track, string> = {
  web_dev: "Web dev",
  app_dev: "App dev",
  full_ai_stack: "Full AI stack",
};

function PublishToggle({ id, isPublished }: { id: string; isPublished?: boolean }) {
  const update = useUpdateCourse(id);
  return (
    <Switch
      checked={Boolean(isPublished)}
      disabled={update.isPending}
      onCheckedChange={(checked) =>
        update.mutate(
          { isPublished: checked },
          {
            onSuccess: () => toast.success(checked ? "Course published" : "Course unpublished"),
            onError: (err) => toast.error(err.message),
          },
        )
      }
    />
  );
}

function DeleteCourseButton({ id, title }: { id: string; title: string }) {
  const deleteCourse = useDeleteCourse();
  return (
    <Button
      variant="ghost"
      size="sm"
      disabled={deleteCourse.isPending}
      onClick={() => {
        if (!window.confirm(`Delete "${title}"? This cannot be undone.`)) return;
        deleteCourse.mutate(id, {
          onSuccess: () => toast.success("Course deleted"),
          onError: (err) => toast.error(err.message),
        });
      }}
    >
      Delete
    </Button>
  );
}

function NewCourseForm() {
  const createCourse = useCreateCourse();
  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isSubmitting },
  } = useForm<CreateCourseValues>({
    resolver: zodResolver(createCourseSchema),
    defaultValues: { title: "", slug: "", description: "", track: "web_dev", priceNgn: 0 },
  });

  async function onSubmit(values: CreateCourseValues) {
    try {
      await createCourse.mutateAsync(values);
      toast.success("Course created");
      reset({ title: "", slug: "", description: "", track: "web_dev", priceNgn: 0 });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create course");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-[2fr_2fr_1.5fr_auto]">
      <div className="space-y-1.5">
        <Label htmlFor="title">Title</Label>
        <Input id="title" {...register("title")} />
        {errors.title && <p className="text-sm text-destructive">{errors.title.message}</p>}
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="slug">Slug</Label>
        <Input id="slug" placeholder="web-dev-101" {...register("slug")} />
        {errors.slug && <p className="text-sm text-destructive">{errors.slug.message}</p>}
      </div>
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
      <div className="flex items-end">
        <Button type="submit" disabled={isSubmitting} className="w-full sm:w-auto">
          {isSubmitting ? "Creating…" : "New course"}
        </Button>
      </div>
    </form>
  );
}

export default function AdminCoursesPage() {
  const { data: courses, isLoading, error } = useAdminCourses();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight">Courses</h1>
        <p className="text-sm text-muted-foreground">
          Create, publish, and manage the course catalog.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">New course</CardTitle>
        </CardHeader>
        <CardContent>
          <NewCourseForm />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">All courses</CardTitle>
        </CardHeader>
        <CardContent className="space-y-1">
          {isLoading && <p className="text-sm text-muted-foreground">Loading…</p>}
          {error && <p className="text-sm text-destructive">{error.message}</p>}
          {courses?.length === 0 && (
            <p className="text-sm text-muted-foreground">No courses yet — create one above.</p>
          )}
          {courses?.map((course) => (
            <div
              key={course.id}
              className="flex flex-wrap items-center justify-between gap-3 border-b border-border py-3 last:border-0"
            >
              <div>
                <Link
                  href={`/admin/courses/${course.id}`}
                  className="font-medium hover:text-primary hover:underline"
                >
                  {course.title}
                </Link>
                <p className="text-xs text-muted-foreground">
                  {TRACK_LABELS[course.track]} · /{course.slug}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 text-sm text-muted-foreground">
                  <PublishToggle id={course.id} isPublished={course.is_published} />
                  Published
                </label>
                <DeleteCourseButton id={course.id} title={course.title} />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
