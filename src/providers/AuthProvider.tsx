"use client";

import { createContext, useContext, useEffect, useState, useRef } from "react";
import { User } from "@supabase/supabase-js";
import { supabaseBrowserClient as supabaseClient } from "@/lib/supabase/client";

type AuthContextType = {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
  username: string | null;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const supabase = supabaseClient; // SINGLE INSTANCE ONLY
  const initialized = useRef(false);

  const [user, setUser] = useState<User | null>(null);
  const [username, setUsername] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    const loadUser = async () => {
      const { data } = await supabase.auth.getUser();
      const authUser = data.user ?? null;
      // #region agent log
      fetch('http://127.0.0.1:7243/ingest/d4fd8e22-7239-4426-a673-cea445ae60db',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'AuthProvider.tsx:29',message:'AuthProvider loadUser auth check',data:{hasUser:!!authUser,userId:authUser?.id},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'})}).catch(()=>{});
      // #endregion

      setUser(authUser);

      if (authUser) {
        const { data: userRow, error: queryError } = await supabase
          .from("users")
          .select("username")
          .eq("id", authUser.id)
          .maybeSingle();
        // #region agent log
        fetch('http://127.0.0.1:7243/ingest/d4fd8e22-7239-4426-a673-cea445ae60db',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'AuthProvider.tsx:37',message:'AuthProvider users query result',data:{hasError:!!queryError,hasUserRow:!!userRow,username:userRow?.username,errorMessage:queryError?.message,errorCode:queryError?.code},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'})}).catch(()=>{});
        // #endregion

        setUsername(userRow?.username ?? null);
      } else {
        setUsername(null);
      }

      setLoading(false);
    };

    loadUser();

    const { data: listener } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        const authUser = session?.user ?? null;
        // #region agent log
        fetch('http://127.0.0.1:7243/ingest/d4fd8e22-7239-4426-a673-cea445ae60db',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'AuthProvider.tsx:53',message:'AuthProvider auth state change',data:{event:_event,hasUser:!!authUser,userId:authUser?.id},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'})}).catch(()=>{});
        // #endregion
        setUser(authUser);

        if (authUser) {
          const { data: userRow, error: queryError } = await supabase
            .from("users")
            .select("username")
            .eq("id", authUser.id)
            .maybeSingle();
          // #region agent log
          fetch('http://127.0.0.1:7243/ingest/d4fd8e22-7239-4426-a673-cea445ae60db',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'AuthProvider.tsx:59',message:'AuthProvider state change users query',data:{hasError:!!queryError,hasUserRow:!!userRow,username:userRow?.username,errorMessage:queryError?.message},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'})}).catch(()=>{});
          // #endregion

          setUsername(userRow?.username ?? null);
        } else {
          setUsername(null);
        }
      }
    );

    return () => {
      listener.subscription.unsubscribe();
    };
  }, [supabase]);

  return (
    <AuthContext.Provider
      value={{
        user,
        username,
        loading,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
