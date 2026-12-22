import { z } from "zod";

// Mirrors backend/src/schemas/courses.ts — keep both in sync (frontend/CLAUDE.md).
// Deliberately no `.default()`/`z.coerce` here: zod v4's input/output type split for
// transforms doesn't play nicely with @hookform/resolvers' single-generic `useForm<T>`
// pattern used elsewhere in this codebase (see features/auth/schemas.ts) — numeric fields
// are parsed via RHF's `valueAsNumber` instead, and every default comes from `defaultValues`.
export const trackSchema = z.enum(["web_dev", "app_dev", "full_ai_stack"]);

export const createCourseSchema = z.object({
  title: z.string().trim().min(2, "Enter a title"),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and hyphens only"),
  description: z.string().trim(),
  track: trackSchema,
  priceNgn: z.number().int().min(0),
});

export type CreateCourseValues = z.infer<typeof createCourseSchema>;

export const createModuleSchema = z.object({
  title: z.string().trim().min(2, "Enter a title"),
  position: z.number().int().min(0),
});

export type CreateModuleValues = z.infer<typeof createModuleSchema>;

export const contentTypeSchema = z.enum(["video", "text", "quiz"]);

export const createLessonSchema = z.object({
  title: z.string().trim().min(2, "Enter a title"),
  contentType: contentTypeSchema,
  cloudinaryAssetId: z.string().trim().optional(),
  contentMd: z.string().trim().optional(),
  durationSeconds: z.number().int().min(0).optional(),
  position: z.number().int().min(0),
});

export type CreateLessonValues = z.infer<typeof createLessonSchema>;

// Mirrors backend/src/schemas/quiz.ts — keep both in sync (frontend/CLAUDE.md).
export const questionTypeSchema = z.enum(["multiple_choice", "short_answer"]);

const quizOptionSchema = z.object({
  text: z.string().trim().min(1, "Enter option text"),
  isCorrect: z.boolean(),
});

const multipleChoiceQuestionSchema = z.object({
  questionType: z.literal("multiple_choice"),
  prompt: z.string().trim().min(2, "Enter a prompt"),
  options: z
    .array(quizOptionSchema)
    .min(2, "Add at least 2 options")
    .max(6, "Add at most 6 options")
    .refine((options) => options.filter((option) => option.isCorrect).length === 1, {
      message: "Mark exactly one option correct",
    }),
  position: z.number().int().min(0),
});

const shortAnswerQuestionSchema = z.object({
  questionType: z.literal("short_answer"),
  prompt: z.string().trim().min(2, "Enter a prompt"),
  correctAnswer: z.string().trim().min(1, "Enter the correct answer"),
  position: z.number().int().min(0),
});

export const createQuestionSchema = z.discriminatedUnion("questionType", [
  multipleChoiceQuestionSchema,
  shortAnswerQuestionSchema,
]);

export type CreateQuestionValues = z.infer<typeof createQuestionSchema>;
