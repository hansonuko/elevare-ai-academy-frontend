import { describe, expect, it } from "vitest";
import { withdrawSchema } from "../schemas";

describe("withdrawSchema", () => {
  it("accepts a valid withdrawal request", () => {
    const result = withdrawSchema.safeParse({
      amountNgn: 10000,
      accountName: "Jane Student",
      accountNumber: "0123456789",
      bankCode: "058",
    });
    expect(result.success).toBe(true);
  });

  it("rejects a non-positive amount", () => {
    const result = withdrawSchema.safeParse({
      amountNgn: 0,
      accountName: "Jane Student",
      accountNumber: "0123456789",
      bankCode: "058",
    });
    expect(result.success).toBe(false);
  });

  it("rejects an account number that isn't 10 digits", () => {
    const result = withdrawSchema.safeParse({
      amountNgn: 10000,
      accountName: "Jane Student",
      accountNumber: "12345",
      bankCode: "058",
    });
    expect(result.success).toBe(false);
  });

  it("rejects a missing bank code", () => {
    const result = withdrawSchema.safeParse({
      amountNgn: 10000,
      accountName: "Jane Student",
      accountNumber: "0123456789",
      bankCode: "",
    });
    expect(result.success).toBe(false);
  });
});
