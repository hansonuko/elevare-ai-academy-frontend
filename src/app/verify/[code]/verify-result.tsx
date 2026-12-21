"use client";

import { BadgeCheck, Download, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useVerifyCertificate } from "@/features/courses/hooks";

export function VerifyResult({ code }: { code: string }) {
  const { data, isLoading, error } = useVerifyCertificate(code);

  if (isLoading) {
    return <p className="text-sm text-muted-foreground">Checking…</p>;
  }

  const isValid = !error && data?.valid;

  return (
    <Card className="w-full">
      <CardContent className="flex flex-col items-center gap-3 py-8 text-center">
        {isValid ? (
          <>
            <BadgeCheck className="size-10 text-primary" />
            <p className="font-display text-lg font-semibold tracking-tight">
              Certificate verified
            </p>
            <p className="text-sm text-muted-foreground">{data?.courseTitle}</p>
            {data?.issuedAt && (
              <p className="text-xs text-muted-foreground">
                Issued {new Date(data.issuedAt).toLocaleDateString()}
              </p>
            )}
            {data?.pdfUrl && (
              <Button size="sm" variant="outline" asChild className="mt-1">
                <a href={data.pdfUrl} target="_blank" rel="noopener noreferrer">
                  <Download className="size-4" />
                  Download PDF
                </a>
              </Button>
            )}
          </>
        ) : (
          <>
            <XCircle className="size-10 text-destructive" />
            <p className="font-display text-lg font-semibold tracking-tight">
              Certificate not found
            </p>
            <p className="text-sm text-muted-foreground">
              Code &ldquo;{code}&rdquo; doesn&rsquo;t match an issued certificate.
            </p>
          </>
        )}
      </CardContent>
    </Card>
  );
}
