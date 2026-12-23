"use client";

import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { NIGERIAN_BANKS } from "@/lib/nigerian-banks";
import { useResolveAccount, useWithdraw } from "@/features/payments/hooks";
import { withdrawSchema, type WithdrawValues } from "@/features/payments/schemas";

/**
 * Shows the resolved account holder's name once the student has picked a bank and entered a
 * full 10-digit account number — standard anti-fraud/anti-typo practice for bank transfer
 * forms (confirm who actually owns the account before money moves). There is no editable
 * "account name" field anywhere in this form; the backend resolves and re-verifies the name
 * itself at submission time regardless of what this displays.
 */
function AccountNamePreview({ accountNumber, bankCode }: { accountNumber: string; bankCode: string }) {
  const { data, isFetching, error } = useResolveAccount(accountNumber, bankCode);

  if (!/^\d{10}$/.test(accountNumber) || !bankCode) return null;
  if (isFetching) return <p className="text-sm text-muted-foreground">Resolving account name…</p>;
  if (error) return <p className="text-sm text-destructive">{error.message}</p>;
  if (!data) return null;

  return (
    <p className="flex items-center gap-1.5 text-sm text-primary">
      <CheckCircle2 className="size-4" />
      {data.accountName}
    </p>
  );
}

export function WithdrawForm({ availableBalanceNgn }: { availableBalanceNgn: number }) {
  const withdraw = useWithdraw();
  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<WithdrawValues>({ resolver: zodResolver(withdrawSchema) });

  const accountNumber = useWatch({ control, name: "accountNumber" }) ?? "";
  const bankCode = useWatch({ control, name: "bankCode" }) ?? "";
  const { data: resolved } = useResolveAccount(accountNumber, bankCode);

  function onSubmit(values: WithdrawValues) {
    withdraw.mutate(values, {
      onSuccess: (result) => {
        toast.success(
          result.autoApproved
            ? "Withdrawal approved — it's on its way to your bank account."
            : "Withdrawal request submitted for admin review.",
        );
        reset();
      },
      onError: (err) => toast.error(err.message),
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="amountNgn">Amount (₦)</Label>
        <Input
          id="amountNgn"
          type="number"
          step="0.01"
          max={availableBalanceNgn}
          {...register("amountNgn", { valueAsNumber: true })}
        />
        {errors.amountNgn && <p className="text-sm text-destructive">{errors.amountNgn.message}</p>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="bankCode">Bank</Label>
        <Controller
          control={control}
          name="bankCode"
          render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger id="bankCode" className="w-full">
                <SelectValue placeholder="Select your bank" />
              </SelectTrigger>
              <SelectContent>
                {NIGERIAN_BANKS.map((bank) => (
                  <SelectItem key={bank.code} value={bank.code}>
                    {bank.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
        {errors.bankCode && <p className="text-sm text-destructive">{errors.bankCode.message}</p>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="accountNumber">Account number</Label>
        <Input id="accountNumber" inputMode="numeric" maxLength={10} {...register("accountNumber")} />
        {errors.accountNumber && <p className="text-sm text-destructive">{errors.accountNumber.message}</p>}
        <AccountNamePreview accountNumber={accountNumber} bankCode={bankCode} />
      </div>

      <Button
        type="submit"
        disabled={isSubmitting || availableBalanceNgn <= 0 || !resolved}
      >
        {isSubmitting ? "Submitting…" : "Request withdrawal"}
      </Button>
    </form>
  );
}
