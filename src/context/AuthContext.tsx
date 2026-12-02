import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import type { Session } from '@supabase/supabase-js';

interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  passwordRecovery: boolean;
  clearPasswordRecovery: () => void;
  signIn: (email: string, pass: string) => Promise<{ error: any }>;
  signUp: (email: string, pass: string, name: string) => Promise<{ data: any; error: any }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ error: any }>;
  updatePassword: (newPassword: string) => Promise<{ error: any }>;
  updateProfile: (updates: { name: string; role: string; avatar?: string }) => Promise<{ error: any }>;
  resendConfirmation: (email: string) => Promise<{ error: any }>;
  darkMode: boolean;
  toggleDarkMode: () => void;
  setDarkMode: (dark: boolean) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function mapSessionUser(session: Session | null): User | null {
  if (!session?.user) return null;
  return {
    id: session.user.id,
    name:
      session.user.user_metadata?.full_name ||
      session.user.email?.split('@')[0] ||
      'TaskFlow User',
    email: session.user.email || '',
    avatar:
      session.user.user_metadata?.avatar_url ||
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    role: session.user.user_metadata?.role || 'Personal Developer',
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [passwordRecovery, setPasswordRecovery] = useState(false);

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('taskflow_dark');
    if (saved !== null) return JSON.parse(saved);
    return true;
  });

  useEffect(() => {
    let mounted = true;

    supabase.auth
      .getSession()
      .then(({ data: { session } }) => {
        if (!mounted) return;
        setUser(mapSessionUser(session));
        setLoading(false);
      })
      .catch(() => {
        if (!mounted) return;
        setUser(null);
        setLoading(false);
      });

    // Listen for auth changes including password recovery
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return;
      if (event === 'PASSWORD_RECOVERY') {
        setPasswordRecovery(true);
      } else if (event === 'SIGNED_OUT') {
        setPasswordRecovery(false);
      }
      setUser(mapSessionUser(session));
      setLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    localStorage.setItem('taskflow_dark', JSON.stringify(darkMode));
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const signIn = async (email: string, pass: string) => {
    if (!isSupabaseConfigured()) {
      return {
        error: new Error(
          'Supabase publishable key is missing. Configure VITE_SUPABASE_ANON_KEY or enter your key.'
        ),
      };
    }
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password: pass,
    });
    return { error };
  };

  const signUp = async (email: string, pass: string, name: string) => {
    if (!isSupabaseConfigured()) {
      return {
        data: null,
        error: new Error(
          'Supabase publishable key is missing. Configure VITE_SUPABASE_ANON_KEY or enter your key.'
        ),
      };
    }
    const { data, error } = await supabase.auth.signUp({
      email,
      password: pass,
      options: {
        emailRedirectTo: window.location.origin,
        data: {
          full_name: name,
        },
      },
    });
    return { data, error };
  };

  const resetPassword = async (email: string) => {
    if (!isSupabaseConfigured()) {
      return {
        error: new Error('Supabase publishable key is missing.'),
      };
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/login`,
    });
    return { error };
  };

  const updatePassword = async (newPassword: string) => {
    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });
    if (!error) {
      setPasswordRecovery(false);
    }
    return { error };
  };

  const updateProfile = async (updates: { name: string; role: string; avatar?: string }) => {
    const dataPayload: Record<string, string> = {
      full_name: updates.name.trim(),
      role: updates.role.trim(),
    };
    if (updates.avatar !== undefined) {
      dataPayload.avatar_url = updates.avatar.trim();
    }
    const { data, error } = await supabase.auth.updateUser({
      data: dataPayload,
    });
    if (!error && data?.user) {
      setUser((prev) =>
        prev
          ? {
              ...prev,
              name: data.user.user_metadata?.full_name || prev.name,
              role: data.user.user_metadata?.role || prev.role,
              avatar: data.user.user_metadata?.avatar_url || prev.avatar,
            }
          : prev
      );
    }
    return { error };
  };

  const resendConfirmation = async (email: string) => {
    if (!isSupabaseConfigured()) {
      return {
        error: new Error('Supabase publishable key is missing.'),
      };
    }
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email,
      options: {
        emailRedirectTo: window.location.origin,
      },
    });
    return { error };
  };

  const signOut = async () => {
    try {
      await supabase.auth.signOut();
    } catch {
      // Ensure local session clears even if network sign-out fails
    } finally {
      setPasswordRecovery(false);
      setUser(null);
    }
  };

  const clearPasswordRecovery = () => setPasswordRecovery(false);

  const toggleDarkMode = () => {
    setDarkMode((prev) => !prev);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        passwordRecovery,
        clearPasswordRecovery,
        signIn,
        signUp,
        signOut,
        resetPassword,
        updatePassword,
        updateProfile,
        resendConfirmation,
        darkMode,
        toggleDarkMode,
        setDarkMode,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
