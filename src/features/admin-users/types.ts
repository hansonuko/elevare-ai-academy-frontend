import type { EducationLevel, Gender, Occupation } from "@/features/profile/types";

export interface AdminUserListItem {
  id: string;
  email: string;
  full_name: string | null;
  referral_code: string;
  created_at: string;
}

export interface AdminUserDetail {
  id: string;
  email: string;
  full_name: string | null;
  referral_code: string;
  created_at: string;
  teamSize: number;
  wallet: {
    available_balance_ngn: number;
    pending_balance_ngn: number;
    lifetime_earned_ngn: number;
  };
  role: "student" | "admin" | "super_admin";
  emailConfirmedAt: string | null;
  bannedUntil: string | null;
  // Student profile completion fields (read-only here — editing is student-only, see
  // features/profile/). Raw snake_case, matching how full_name/referral_code above are
  // already exposed from this same GET /admin/users/:id response.
  avatar_url: string | null;
  bio: string | null;
  gender: Gender | null;
  country: string | null;
  state: string | null;
  education_level: EducationLevel | null;
  phone: string | null;
  occupation: Occupation | null;
}
