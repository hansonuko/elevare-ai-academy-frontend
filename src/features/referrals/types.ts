export type ReferralStatus = "signed_up" | "verified" | "paid";

export interface DirectReferral {
  id: string;
  referredUserId: string;
  referredEmail: string | null;
  referredName: string | null;
  status: ReferralStatus;
  createdAt: string;
}

export interface ReferralFunnel {
  signedUp: number;
  verified: number;
  paid: number;
}

export interface ReferralSummary {
  referralCode: string;
  referralLink: string;
  funnel: ReferralFunnel;
  teamSize: number;
  directReferrals: DirectReferral[];
}

export interface TeamMember {
  referredUserId: string;
  referredEmail: string | null;
  referredName: string | null;
  status: ReferralStatus;
  lessonsCompleted: number;
  lastActiveAt: string | null;
}

export interface VerifyReferralResult {
  verified: boolean;
  fraudFlag?: boolean;
}

export interface FlaggedReferral {
  id: string;
  referrerEmail: string | null;
  referredEmail: string | null;
  codeUsed: string;
  status: ReferralStatus;
  fraudReason: string | null;
  ip: string | null;
  createdAt: string;
}
