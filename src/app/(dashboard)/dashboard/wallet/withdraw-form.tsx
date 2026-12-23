"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { NIGERIAN_BANKS } from "@/lib/nigerian-banks";
import { useWithdraw } from "@/features/payments/hooks";
import { withdrawSchema, type WithdrawValues } from "@/features/payments/schemas";

export function WithdrawForm({ availableBalanceNgn }: { availableBalanceNgn: number }) {
  const withdraw = useWithdraw();
  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<WithdrawValues>({ resolver: zodResolver(withdrawSchema) });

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
        <Label htmlFor="accountName">Account name</Label>
        <Input id="accountName" {...register("accountName")} />
        {errors.accountName && <p className="text-sm text-destructive">{errors.accountName.message}</p>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="accountNumber">Account number</Label>
        <Input id="accountNumber" inputMode="numeric" maxLength={10} {...register("accountNumber")} />
        {errors.accountNumber && <p className="text-sm text-destructive">{errors.accountNumber.message}</p>}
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

      <Button type="submit" disabled={isSubmitting || availableBalanceNgn <= 0}>
        {isSubmitting ? "Submitting…" : "Request withdrawal"}
      </Button>
    </form>
  );
}
