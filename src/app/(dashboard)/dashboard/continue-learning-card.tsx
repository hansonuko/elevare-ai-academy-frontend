"use client";

import Link from "next/link";
import { GraduationCap } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ProgressRing } from "@/components/progress-ring";
import { StatTile } from "@/components/stat-tile";
import { useCourses, useCourseProgress } from "@/features/courses/hooks";

/**
 * Phase 2 simplification: there's no "my enrollments" or "last viewed course" tracking yet
 * (no enrollment-gating in this phase — see the Phase 2 migration notes), so this resumes
 * into the first published course rather than a genuinely personalized "last active" one.
 * Revisit once Phase 4 enrollments give us something real to key off of.
 */
function useFirstCourseProgress() {
  const { data: courses, isLoading } = useCourses();
  const firstCourse = courses?.[0];
  const { data: progress } = useCourseProgress(firstCourse?.id);
  const percent =
    progress && progress.totalLessons > 0
      ? (progress.completedLessonIds.length / progress.totalLessons) * 100
      : 0;
  return { firstCourse, percent, isLoading };
}

export function CourseProgressStat() {
  const { percent } = useFirstCourseProgress();
  return (
    <StatTile
      label="Course progress"
      value={Math.round(percent)}
      suffix="%"
      icon={<GraduationCap className="size-5" />}
    />
  );
}

export function ContinueLearningBanner() {
  const { firstCourse, percent, isLoading } = useFirstCourseProgress();

  return (
    <Card>
      <CardContent className="flex flex-wrap items-center justify-between gap-4">
        {isLoading && <p className="text-sm text-muted-foreground">Loading…</p>}
        {!isLoading && !firstCourse && (
          <p className="text-sm text-muted-foreground">
            No courses are published yet — check back soon.
          </p>
        )}
        {firstCourse && (
          <>
            <div className="flex items-center gap-4">
              <ProgressRing percent={percent} />
              <div>
                <p className="text-sm text-muted-foreground">Continue learning</p>
                <p className="font-display text-lg font-semibold tracking-tight">
                  {firstCourse.title}
                </p>
              </div>
            </div>
            <Button asChild>
              <Link href={`/dashboard/courses/${firstCourse.slug}`}>
                {percent > 0 ? "Resume" : "Start"}
              </Link>
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
}
