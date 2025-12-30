import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function AccountPage() {
  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  // #region agent log
  await fetch('http://127.0.0.1:7243/ingest/d4fd8e22-7239-4426-a673-cea445ae60db',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'account/page.tsx:9',message:'Account page auth check',data:{hasUser:!!user,userId:user?.id},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'D'})}).catch(()=>{});
  // #endregion

  if (!user) {
    redirect("/auth");
  }

  const { data: userRow, error: queryError } = await supabase
    .from("users")
    .select("username")
    .eq("id", user.id)
    .maybeSingle();
  // #region agent log
  await fetch('http://127.0.0.1:7243/ingest/d4fd8e22-7239-4426-a673-cea445ae60db',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'account/page.tsx:19',message:'Users query result',data:{hasError:!!queryError,hasUserRow:!!userRow,username:userRow?.username,errorMessage:queryError?.message,errorCode:queryError?.code},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'D'})}).catch(()=>{});
  // #endregion

  if (!userRow?.username) {
    redirect("/auth");
  }

  redirect(`/account/${userRow.username}`);
}
