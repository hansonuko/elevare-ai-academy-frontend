import { z } from "zod";

// Mirrors backend/src/schemas/payments.ts — keep both in sync (frontend/CLAUDE.md).
// No `.default()`/`z.coerce` here, same reason as features/courses/schemas.ts: `amountNgn`
// is parsed via RHF's `valueAsNumber`, not a zod transform.
//
// No `accountName` field — the backend resolves and verifies the account holder's name
// itself (GET /wallet/resolve-account), displayed to the student for confirmation before
// they submit, never collected as free text (see withdraw-form.tsx).
export const withdrawSchema = z.object({
  amountNgn: z.number().positive("Enter an amount"),
  accountNumber: z
    .string()
    .trim()
    .regex(/^\d{10}$/, "Enter a 10-digit account number"),
  bankCode: z.string().min(1, "Select a bank"),
});

export type WithdrawValues = z.infer<typeof withdrawSchema>;
