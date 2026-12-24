import { createClient } from "@/lib/supabase/server";
import { ProfilePageClient } from "./profile-page-client";

export default async function ProfilePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return <ProfilePageClient email={user?.email ?? ""} />;
}
