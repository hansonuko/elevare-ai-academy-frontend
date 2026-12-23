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
}
