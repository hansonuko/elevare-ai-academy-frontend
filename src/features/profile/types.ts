export type Gender = "male" | "female" | "prefer_not_to_say";
export type EducationLevel = "elementary" | "secondary" | "diploma" | "bachelors" | "masters" | "phd";
export type Occupation = "student" | "employed" | "self_employed" | "job_seeking" | "other";

export interface Profile {
  avatarUrl: string | null;
  bio: string | null;
  gender: Gender | null;
  country: string | null;
  state: string | null;
  educationLevel: EducationLevel | null;
  phone: string | null;
  occupation: Occupation | null;
  phoneVisibleToTeam: boolean;
  completionPercent: number;
}
