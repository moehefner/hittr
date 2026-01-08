import { redirect } from "next/navigation";
import { getCurrentUserWithUsername } from "@/lib/server/auth";

export default async function AccountPage() {
  // Get current user with guaranteed username
  const user = await getCurrentUserWithUsername();

  if (!user) {
    redirect("/auth");
  }

  // Username is guaranteed to exist by getCurrentUserWithUsername
  redirect(`/account/${user.username}`);
}
