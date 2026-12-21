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
