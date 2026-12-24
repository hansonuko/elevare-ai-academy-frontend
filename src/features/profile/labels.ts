import type { EducationLevel, Gender, Occupation } from "@/features/profile/types";

export const GENDER_LABELS: Record<Gender, string> = {
  male: "Male",
  female: "Female",
  prefer_not_to_say: "Prefer not to say",
};

export const EDUCATION_LEVEL_LABELS: Record<EducationLevel, string> = {
  elementary: "Elementary",
  secondary: "Secondary",
  diploma: "ND, NCE, or equivalent diploma",
  bachelors: "HND or Bachelor's degree",
  masters: "Master's degree",
  phd: "Ph.D",
};

export const OCCUPATION_LABELS: Record<Occupation, string> = {
  student: "Student",
  employed: "Employed",
  self_employed: "Self-employed",
  job_seeking: "Job-seeking",
  other: "Other",
};
