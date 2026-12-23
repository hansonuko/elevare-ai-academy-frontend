export interface Wallet {
  availableBalanceNgn: number;
  pendingBalanceNgn: number;
  lifetimeEarnedNgn: number;
}

export type WalletTransactionType =
  | "referral_commission"
  | "withdrawal"
  | "enrollment_payment"
  | "internal_transfer"
  | "adjustment";

export type WalletTransactionStatus = "pending" | "available" | "completed" | "failed" | "reversed";

export interface WalletTransaction {
  id: string;
  type: WalletTransactionType;
  amount_ngn: number;
  status: WalletTransactionStatus;
  created_at: string;
  available_at: string | null;
}

export interface WithdrawInput {
  amountNgn: number;
  accountName: string;
  accountNumber: string;
  bankCode: string;
}

export interface WithdrawResult {
  payoutRequestId: string;
  autoApproved: boolean;
}

export interface EnrollmentCheckout {
  enrollmentId: string;
  authorizationUrl: string;
  reference: string;
}

export interface EnrollmentVerification {
  status: string;
  amountNgn: number;
  reference: string;
  paidAt: string | null;
}

export interface MyEnrollment {
  id: string;
  course_id: string;
  status: "pending" | "paid" | "refunded";
  amount_paid_ngn: number;
  paid_at: string | null;
  courses: { title: string; slug: string } | null;
}

export type PayoutRequestStatus =
  | "pending"
  | "auto_approved"
  | "admin_approved"
  | "rejected"
  | "paid"
  | "failed";

export interface AdminPayoutRequest {
  id: string;
  userEmail: string | null;
  amountNgn: number;
  status: PayoutRequestStatus;
  createdAt: string;
}
