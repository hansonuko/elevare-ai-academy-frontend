import { cookies } from "next/headers";
import { SignupForm } from "./signup-form";

export default async function SignupPage() {
  const cookieStore = await cookies();
  const referralCode = cookieStore.get("elevare_ref")?.value ?? null;

  return (
    <div className="space-y-6">
      <div className="space-y-1.5 text-center">
        <h1 className="font-display text-2xl font-semibold tracking-tight">
          Create your account
        </h1>
        <p className="text-sm text-muted-foreground">
          Start learning AI web & app development today.
        </p>
      </div>
      <SignupForm referralCode={referralCode} />
    </div>
  );
}
