"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Circle, Lock, PlayCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ProgressRing } from "@/components/progress-ring";
import { cn } from "@/lib/utils";
import { ApiError } from "@/lib/api";
import {
  getCloudinaryHlsUrl,
  getCloudinaryPosterUrl,
  getCloudinaryProgressiveUrl,
} from "@/lib/cloudinary";
import {
  useCourse,
  useCourseProgress,
  useSubmitQuiz,
  useUpdateLessonProgress,
} from "@/features/courses/hooks";
import type { Lesson, PaymentRequiredInfo, QuizAnswerInput, QuizSubmitResult } from "@/features/courses/types";
import { useCreateEnrollment } from "@/features/payments/hooks";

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

function QuizBlock({
  lesson,
  courseId,
  onCertificate,
}: {
  lesson: Lesson;
  courseId: string | undefined;
  onCertificate: (certificate: QuizSubmitResult["certificate"]) => void;
}) {
  const submitQuiz = useSubmitQuiz(courseId);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<QuizSubmitResult | null>(null);
  const questions = (lesson.quiz_questions ?? []).slice().sort((a, b) => a.position - b.position);
  const resultsByQuestionId = new Map((result?.results ?? []).map((r) => [r.questionId, r]));
  const allAnswered = questions.length > 0 && questions.every((q) => Boolean(answers[q.id]?.trim()));

  if (questions.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-border p-6 text-sm text-muted-foreground">
        This quiz has no questions yet.
      </p>
    );
  }

  function handleSubmit() {
    const payload: QuizAnswerInput[] = questions.map((question) => {
      const value = answers[question.id] ?? "";
      return question.question_type === "multiple_choice"
        ? { questionId: question.id, optionId: value }
        : { questionId: question.id, answerText: value };
    });

    submitQuiz.mutate(
      { lessonId: lesson.id, answers: payload },
      {
        onSuccess: (data) => {
          setResult(data);
          if (data.certificate) {
            onCertificate(data.certificate);
          } else {
            toast.success(`Quiz submitted — scored ${data.progress.quiz_score ?? 0}%`);
          }
        },
        onError: (err) => toast.error(err.message),
      },
    );
  }

  return (
    <div className="space-y-4">
      {questions.map((question, index) => {
        const questionResult = resultsByQuestionId.get(question.id);
        return (
          <div key={question.id} className="space-y-2 rounded-lg border border-border p-4">
            <p className="text-sm font-medium">
              {index + 1}. {question.prompt}
            </p>
            {question.question_type === "multiple_choice" ? (
              <div className="space-y-1.5">
                {question.options?.map((option) => (
                  <label key={option.id} className="flex items-center gap-2 text-sm">
                    <input
                      type="radio"
                      name={`question-${question.id}`}
                      value={option.id}
                      checked={answers[question.id] === option.id}
                      onChange={() => setAnswers((prev) => ({ ...prev, [question.id]: option.id }))}
                      disabled={Boolean(result)}
                      className="size-4 accent-primary"
                    />
                    <span
                      className={cn(
                        questionResult?.correctOptionId === option.id && "font-medium text-primary",
                        questionResult &&
                          !questionResult.isCorrect &&
                          answers[question.id] === option.id &&
                          questionResult.correctOptionId !== option.id &&
                          "text-destructive",
                      )}
                    >
                      {option.text}
                    </span>
                  </label>
                ))}
              </div>
            ) : (
              <Input
                value={answers[question.id] ?? ""}
                onChange={(e) => setAnswers((prev) => ({ ...prev, [question.id]: e.target.value }))}
                disabled={Boolean(result)}
                placeholder="Your answer"
              />
            )}
            {questionResult && (
              <p className={cn("text-xs", questionResult.isCorrect ? "text-primary" : "text-destructive")}>
                {questionResult.isCorrect
                  ? "Correct"
                  : `Incorrect${questionResult.correctAnswer ? ` — correct answer: ${questionResult.correctAnswer}` : ""}`}
              </p>
            )}
          </div>
        );
      })}

      {result ? (
        <div className="flex items-center justify-between rounded-lg bg-muted p-3">
          <p className="text-sm font-medium">Score: {result.progress.quiz_score ?? 0}%</p>
          <Button
            variant="secondary"
            onClick={() => {
              setResult(null);
              setAnswers({});
            }}
          >
            Retake quiz
          </Button>
        </div>
      ) : (
        <Button onClick={handleSubmit} disabled={!allAnswered || submitQuiz.isPending}>
          {submitQuiz.isPending ? "Submitting…" : "Submit quiz"}
        </Button>
      )}
    </div>
  );
}

function LessonContent({
  lesson,
  courseId,
  isCompleted,
  onComplete,
  onCertificate,
  isSaving,
}: {
  lesson: Lesson;
  courseId: string | undefined;
  isCompleted: boolean;
  onComplete: () => void;
  onCertificate: (certificate: QuizSubmitResult["certificate"]) => void;
  isSaving: boolean;
}) {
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
        <QuizBlock lesson={lesson} courseId={courseId} onCertificate={onCertificate} />
      )}

      {lesson.content_type !== "quiz" && (
        <Button onClick={onComplete} disabled={isSaving || isCompleted} variant={isCompleted ? "secondary" : "default"}>
          {isCompleted ? "Completed" : isSaving ? "Saving…" : "Mark complete"}
        </Button>
      )}
    </div>
  );
}

/**
 * Shown when GET /courses/:slug returns 402 — a priced course with no paid enrollment
 * (backend/src/routes/courses.ts). Starts a Paystack Checkout and redirects to its hosted
 * page; the webhook is the only thing that ever actually marks the enrollment paid, so this
 * component's job ends at the redirect.
 */
function EnrollGate({ info }: { info: PaymentRequiredInfo }) {
  const createEnrollment = useCreateEnrollment();

  function handleEnroll() {
    createEnrollment.mutate(info.courseId, {
      onSuccess: (checkout) => {
        window.location.href = checkout.authorizationUrl;
      },
      onError: (err) => toast.error(err.message),
    });
  }

  return (
    <Card>
      <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
        <Lock className="size-8 text-muted-foreground" />
        <div>
          <p className="font-display text-xl font-semibold tracking-tight">{info.title}</p>
          <p className="text-sm text-muted-foreground">
            Pay ₦{info.priceNgn.toLocaleString()} to unlock every lesson in this course.
          </p>
        </div>
        <Button onClick={handleEnroll} disabled={createEnrollment.isPending}>
          {createEnrollment.isPending ? "Starting checkout…" : "Enroll now"}
        </Button>
      </CardContent>
    </Card>
  );
}

export function CoursePlayer({ slug }: { slug: string }) {
  const { data: course, isLoading, error } = useCourse(slug);
  const { data: progress } = useCourseProgress(course?.id);
  const updateProgress = useUpdateLessonProgress(course?.id);
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);

  if (isLoading) return <p className="text-sm text-muted-foreground">Loading…</p>;
  if (error instanceof ApiError && error.status === 402) {
    return <EnrollGate info={error.details as PaymentRequiredInfo} />;
  }
  if (error) return <p className="text-sm text-destructive">{error.message}</p>;
  if (!course) return null;

  const modules = course.modules.slice().sort((a, b) => a.position - b.position);
  const allLessons = modules.flatMap((m) => m.lessons);
  const completedIds = new Set(progress?.completedLessonIds ?? []);
  const activeLessonId =
    selectedLessonId ?? allLessons.find((l) => !completedIds.has(l.id))?.id ?? allLessons[0]?.id ?? null;
  const activeLesson = allLessons.find((l) => l.id === activeLessonId);
  const percent = allLessons.length > 0 ? (completedIds.size / allLessons.length) * 100 : 0;

  function handleCertificate(certificate: { verification_code: string } | null) {
    if (certificate) {
      toast.success("Course complete! Your certificate is ready.", {
        action: {
          label: "View",
          onClick: () => window.open(`/verify/${certificate.verification_code}`, "_blank"),
        },
      });
    }
  }

  function handleComplete() {
    if (!activeLessonId) return;
    updateProgress.mutate(
      { lessonId: activeLessonId, completed: true },
      {
        onSuccess: (result) => {
          if (result.certificate) {
            handleCertificate(result.certificate);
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
            🎉 Course complete. Your certificate was issued when you finished the last lesson.
          </p>
        )}
      </div>

      <Card>
        <CardContent>
          {activeLesson ? (
            <LessonContent
              lesson={activeLesson}
              courseId={course.id}
              isCompleted={completedIds.has(activeLesson.id)}
              onComplete={handleComplete}
              onCertificate={handleCertificate}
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
