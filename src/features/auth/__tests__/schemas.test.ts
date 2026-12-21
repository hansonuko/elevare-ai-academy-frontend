import { describe, expect, it } from "vitest";
import { loginSchema, signupSchema } from "../schemas";

describe("signupSchema", () => {
  const base = {
    fullName: "Ada Lovelace",
    email: "ada@example.com",
    password: "correct-horse-battery",
    confirmPassword: "correct-horse-battery",
    agreeToTerms: true as const,
  };

  it("accepts a valid signup", () => {
    expect(signupSchema.safeParse(base).success).toBe(true);
  });

  it("rejects mismatched passwords", () => {
    const result = signupSchema.safeParse({ ...base, confirmPassword: "different" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((i) => i.path.includes("confirmPassword"))).toBe(
        true,
      );
    }
  });

  it("rejects a password shorter than 8 characters", () => {
    const result = signupSchema.safeParse({
      ...base,
      password: "short",
      confirmPassword: "short",
    });
    expect(result.success).toBe(false);
  });

  it("requires agreeing to terms", () => {
    const result = signupSchema.safeParse({ ...base, agreeToTerms: false });
    expect(result.success).toBe(false);
  });
});

describe("loginSchema", () => {
  it("accepts a valid login", () => {
    expect(
      loginSchema.safeParse({ email: "ada@example.com", password: "anything" }).success,
    ).toBe(true);
  });

  it("rejects an invalid email", () => {
    expect(loginSchema.safeParse({ email: "not-an-email", password: "x" }).success).toBe(
      false,
    );
  });
});
