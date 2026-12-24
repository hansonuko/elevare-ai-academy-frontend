import { z } from "zod";

// Mirrors backend/src/schemas/profile.ts — keep both in sync (frontend/CLAUDE.md). Every
// field optional: this form is never required to use the rest of the app, and a Select left
// untouched has no valid enum value to submit.
export const genderSchema = z.enum(["male", "female", "prefer_not_to_say"]);
export const educationLevelSchema = z.enum([
  "elementary",
  "secondary",
  "diploma",
  "bachelors",
  "masters",
  "phd",
]);
export const occupationSchema = z.enum(["student", "employed", "self_employed", "job_seeking", "other"]);

export const updateProfileSchema = z.object({
  bio: z.string().trim().max(280, "Keep it under 280 characters").optional(),
  gender: genderSchema.optional(),
  country: z.string().trim().max(100).optional(),
  state: z.string().trim().max(100).optional(),
  educationLevel: educationLevelSchema.optional(),
  phone: z.string().trim().max(30).optional(),
  occupation: occupationSchema.optional(),
  phoneVisibleToTeam: z.boolean().optional(),
});
export type UpdateProfileValues = z.infer<typeof updateProfileSchema>;
