import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getCreatorStatus } from "@/app/actions/getCreatorStatus";

export default async function PostLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth");
  }

  // Server-side enforcement: Check if user is creator
  const status = await getCreatorStatus();
  
  if (!status.isCreator) {
    redirect("/creator/subscribe");
  }

  return <>{children}</>;
}


