"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useUpdateProfile } from "@/features/profile/hooks";
import { updateProfileSchema, type UpdateProfileValues } from "@/features/profile/schemas";
import { EDUCATION_LEVEL_LABELS, GENDER_LABELS, OCCUPATION_LABELS } from "@/features/profile/labels";
import type { Profile } from "@/features/profile/types";

export function ProfileForm({ profile }: { profile: Profile }) {
  const updateProfile = useUpdateProfile();
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<UpdateProfileValues>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      bio: profile.bio ?? "",
      gender: profile.gender ?? undefined,
      country: profile.country ?? "Nigeria",
      state: profile.state ?? "",
      educationLevel: profile.educationLevel ?? undefined,
      phone: profile.phone ?? "",
      occupation: profile.occupation ?? undefined,
      phoneVisibleToTeam: profile.phoneVisibleToTeam,
    },
  });

  async function onSubmit(values: UpdateProfileValues) {
    try {
      await updateProfile.mutateAsync(values);
      toast.success("Profile saved");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save profile");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="bio">Bio</Label>
        <Textarea id="bio" rows={3} placeholder="A short line about yourself" {...register("bio")} />
        {errors.bio && <p className="text-sm text-destructive">{errors.bio.message}</p>}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="gender">Gender</Label>
          <Controller
            control={control}
            name="gender"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="gender" className="w-full">
                  <SelectValue placeholder="Select…" />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(GENDER_LABELS) as Array<keyof typeof GENDER_LABELS>).map((value) => (
                    <SelectItem key={value} value={value}>
                      {GENDER_LABELS[value]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="phone">Phone number</Label>
          <Input id="phone" type="tel" placeholder="e.g. 080XXXXXXXX" {...register("phone")} />
          <Controller
            control={control}
            name="phoneVisibleToTeam"
            render={({ field }) => (
              <label className="flex items-center gap-2 pt-1 text-xs text-muted-foreground">
                <Switch checked={field.value ?? false} onCheckedChange={field.onChange} />
                Let people in my referral team see my phone number
              </label>
            )}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="country">Country</Label>
          <Input id="country" {...register("country")} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="state">State / region of residence</Label>
          <Input id="state" placeholder="e.g. Lagos" {...register("state")} />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="educationLevel">Highest education level</Label>
          <Controller
            control={control}
            name="educationLevel"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="educationLevel" className="w-full">
                  <SelectValue placeholder="Select…" />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(EDUCATION_LEVEL_LABELS) as Array<keyof typeof EDUCATION_LEVEL_LABELS>).map(
                    (value) => (
                      <SelectItem key={value} value={value}>
                        {EDUCATION_LEVEL_LABELS[value]}
                      </SelectItem>
                    ),
                  )}
                </SelectContent>
              </Select>
            )}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="occupation">Occupation</Label>
          <Controller
            control={control}
            name="occupation"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="occupation" className="w-full">
                  <SelectValue placeholder="Select…" />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(OCCUPATION_LABELS) as Array<keyof typeof OCCUPATION_LABELS>).map((value) => (
                    <SelectItem key={value} value={value}>
                      {OCCUPATION_LABELS[value]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </div>
      </div>

      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Saving…" : "Save profile"}
      </Button>
    </form>
  );
}
