"use client";

import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useCourses } from "@/features/courses/hooks";
import type { Track } from "@/features/courses/types";

const TRACK_LABELS: Record<Track, string> = {
  web_dev: "Web dev",
  app_dev: "App dev",
  full_ai_stack: "Full AI stack",
};

export default function CourseCatalogPage() {
  const { data: courses, isLoading, error } = useCourses();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight">Courses</h1>
        <p className="text-sm text-muted-foreground">Pick a course to start or continue learning.</p>
      </div>

      {isLoading && <p className="text-sm text-muted-foreground">Loading…</p>}
      {error && <p className="text-sm text-destructive">{error.message}</p>}
      {courses?.length === 0 && (
        <p className="text-sm text-muted-foreground">No courses are published yet.</p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {courses?.map((course) => (
          <Link key={course.id} href={`/dashboard/courses/${course.slug}`}>
            <Card className="h-full transition-colors hover:border-primary/50">
              <CardHeader>
                <CardTitle className="text-base">{course.title}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <p className="line-clamp-2 text-sm text-muted-foreground">{course.description}</p>
                <p className="text-xs font-medium uppercase tracking-wide text-primary">
                  {TRACK_LABELS[course.track]}
                </p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
