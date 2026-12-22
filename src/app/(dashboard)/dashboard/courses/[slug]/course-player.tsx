"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Circle, PlayCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ProgressRing } from "@/components/progress-ring";
import { cn } from "@/lib/utils";
import {
  getCloudinaryHlsUrl,
  getCloudinaryPosterUrl,
  getCloudinaryProgressiveUrl,
} from "@/lib/cloudinary";
import { useCourse, useCourseProgress, useUpdateLessonProgress } from "@/features/courses/hooks";
import type { Lesson } from "@/features/courses/types";

/**
 * Adaptive-bitrate video playback via Cloudinary's `sp_auto` HLS streaming profile. Safari
 * plays `.m3u8` natively; every other browser needs hls.js, loaded lazily (dynamic import)
 * so it's only ever fetched when a video lesson is actually shown. Falls back to a plain
 * progressive MP4 if neither path is available (very old browsers).
 */
function VideoPlayer({ cloudName, assetId, lessonId }: { cloudName: string; assetId: string; lessonId: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let hls: import("hls.js").default | null = null;
    let cancelled = false;
    const hlsUrl = getCloudinaryHlsUrl(cloudName, assetId);

    async function setup() {
      if (!video) return;
      if (video.canPlayType("application/vnd.apple.mpegurl")) {
        video.src = hlsUrl;
        return;
      }

      const { default: Hls } = await import("hls.js");
      if (cancelled || !video) return;

      if (Hls.isSupported()) {
        hls = new Hls();
        hls.loadSource(hlsUrl);
        hls.attachMedia(video);
      } else {
        video.src = getCloudinaryProgressiveUrl(cloudName, assetId);
      }
    }
    void setup();

    return () => {
      cancelled = true;
      hls?.destroy();
    };
  }, [cloudName, assetId]);

  return (
    <video
      key={lessonId}
      ref={videoRef}
      controls
      poster={getCloudinaryPosterUrl(cloudName, assetId)}
      className="w-full rounded-lg border border-border"
    />
  );
}

function LessonContent({
  lesson,
  isCompleted,
  onComplete,
  isSaving,
}: {
  lesson: Lesson;
  isCompleted: boolean;
  onComplete: (quizScore?: number) => void;
  isSaving: boolean;
}) {
  const [quizScore, setQuizScore] = useState(100);
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;

  return (
    <div className="space-y-4">
      <h2 className="font-display text-xl font-semibold tracking-tight">{lesson.title}</h2>

      {lesson.content_type === "video" &&
        (lesson.cloudinary_asset_id && cloudName ? (
          <VideoPlayer cloudName={cloudName} assetId={lesson.cloudinary_asset_id} lessonId={lesson.id} />
        ) : (
          <p className="rounded-lg border border-dashed border-border p-6 text-sm text-muted-foreground">
            No video has been uploaded for this lesson yet.
          </p>
        ))}

      {lesson.content_type === "text" && (
        <div className="whitespace-pre-wrap rounded-lg border border-border bg-card p-4 text-sm leading-relaxed">
          {lesson.content_md || "No content has been added for this lesson yet."}
        </div>
      )}

      {lesson.content_type === "quiz" && (
        <div className="space-y-3 rounded-lg border border-border p-4">
          <p className="text-sm text-muted-foreground">Enter your quiz score (0–100) to complete this lesson.</p>
          <div className="flex items-center gap-3">
            <Input
              type="number"
              min={0}
              max={100}
              value={quizScore}
              onChange={(e) => setQuizScore(Number(e.target.value))}
              className="w-24"
            />
            <Button onClick={() => onComplete(quizScore)} disabled={isSaving}>
              Submit score
            </Button>
          </div>
        </div>
      )}

      {lesson.content_type !== "quiz" && (
        <Button onClick={() => onComplete()} disabled={isSaving || isCompleted} variant={isCompleted ? "secondary" : "default"}>
          {isCompleted ? "Completed" : isSaving ? "Saving…" : "Mark complete"}
        </Button>
      )}
    </div>
  );
}

export function CoursePlayer({ slug }: { slug: string }) {
  const { data: course, isLoading, error } = useCourse(slug);
  const { data: progress } = useCourseProgress(course?.id);
  const updateProgress = useUpdateLessonProgress(course?.id);
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);

  if (isLoading) return <p className="text-sm text-muted-foreground">Loading…</p>;
  if (error) return <p className="text-sm text-destructive">{error.message}</p>;
  if (!course) return null;

  const modules = course.modules.slice().sort((a, b) => a.position - b.position);
  const allLessons = modules.flatMap((m) => m.lessons);
  const completedIds = new Set(progress?.completedLessonIds ?? []);
  const activeLessonId =
    selectedLessonId ?? allLessons.find((l) => !completedIds.has(l.id))?.id ?? allLessons[0]?.id ?? null;
  const activeLesson = allLessons.find((l) => l.id === activeLessonId);
  const percent = allLessons.length > 0 ? (completedIds.size / allLessons.length) * 100 : 0;

  function handleComplete(quizScore?: number) {
    if (!activeLessonId) return;
    updateProgress.mutate(
      { lessonId: activeLessonId, completed: true, quizScore },
      {
        onSuccess: (result) => {
          if (result.certificate) {
            toast.success("Course complete! Your certificate is ready.", {
              action: {
                label: "View",
                onClick: () => window.open(`/verify/${result.certificate?.verification_code}`, "_blank"),
              },
            });
          } else {
            toast.success("Lesson completed");
          }
        },
        onError: (err) => toast.error(err.message),
      },
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <ProgressRing percent={percent} size={56} />
          <div>
            <p className="font-medium">{course.title}</p>
            <p className="text-xs text-muted-foreground">
              {completedIds.size}/{allLessons.length} lessons complete
            </p>
          </div>
        </div>

        {modules.map((module) => (
          <div key={module.id}>
            <p className="mb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
              {module.title}
            </p>
            <div className="space-y-0.5">
              {module.lessons
                .slice()
                .sort((a, b) => a.position - b.position)
                .map((lesson) => {
                  const isActive = lesson.id === activeLessonId;
                  const isDone = completedIds.has(lesson.id);
                  return (
                    <button
                      key={lesson.id}
                      onClick={() => setSelectedLessonId(lesson.id)}
                      className={cn(
                        "flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm transition-colors",
                        isActive ? "bg-primary/10 text-primary" : "hover:bg-muted",
                      )}
                    >
                      {isDone ? (
                        <CheckCircle2 className="size-4 shrink-0 text-primary" />
                      ) : lesson.content_type === "video" ? (
                        <PlayCircle className="size-4 shrink-0 text-muted-foreground" />
                      ) : (
                        <Circle className="size-4 shrink-0 text-muted-foreground" />
                      )}
                      <span className="truncate">{lesson.title}</span>
                    </button>
                  );
                })}
            </div>
          </div>
        ))}
        {allLessons.length > 0 && completedIds.size === allLessons.length && (
          <p className="text-sm text-muted-foreground">
            🎉 Course complete — your certificate was issued when you finished the last lesson.
          </p>
        )}
      </div>

      <Card>
        <CardContent>
          {activeLesson ? (
            <LessonContent
              lesson={activeLesson}
              isCompleted={completedIds.has(activeLesson.id)}
              onComplete={handleComplete}
              isSaving={updateProgress.isPending}
            />
          ) : (
            <p className="text-sm text-muted-foreground">This course has no lessons yet.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
