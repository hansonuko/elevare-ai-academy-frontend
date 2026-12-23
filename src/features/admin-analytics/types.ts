export interface PlatformAnalytics {
  signupsByDay: { day: string; count: number }[];
  referralFunnel: { signedUp: number; verified: number; paid: number };
  revenueNgn: number;
  payoutVolumeNgn: number;
  courseCompletion: { certificatesIssued: number; paidEnrollments: number };
}
