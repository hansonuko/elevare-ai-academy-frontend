import { VerifyResult } from "./verify-result";

export default async function VerifyCertificatePage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;

  return (
    <main className="mx-auto flex min-h-full max-w-lg flex-1 flex-col items-center justify-center px-6 py-16">
      <h1 className="font-display text-2xl font-semibold tracking-tight">
        Elevare <span className="text-primary">AI Academy</span>
      </h1>
      <p className="mb-8 text-sm text-muted-foreground">Certificate verification</p>
      <VerifyResult code={code} />
    </main>
  );
}
