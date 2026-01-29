"use client";

import { createContext, useContext, useEffect, useState, useRef } from "react";
import { User } from "@supabase/supabase-js";
import { supabaseBrowserClient as supabaseClient } from "@/lib/supabase/client";
import { ensureUserRow } from "@/lib/auth/ensureUserRow";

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

      setUser(authUser);

      if (authUser) {
        // Ensure user row exists (auto-heal)
        await ensureUserRow(authUser.id, authUser.email);

        const { data: userRow, error: queryError } = await supabase
          .from("users")
          .select("username")
          .eq("id", authUser.id)
          .maybeSingle();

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
        setUser(authUser);

        if (authUser) {
          // Ensure user row exists (auto-heal)
          await ensureUserRow(authUser.id, authUser.email);

          const { data: userRow, error: queryError } = await supabase
            .from("users")
            .select("username")
            .eq("id", authUser.id)
            .maybeSingle();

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
