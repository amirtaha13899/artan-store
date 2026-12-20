import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import type { User, Profile } from '../types';

interface AuthState {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  isAdmin: boolean;
  init: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signUp: (email: string, password: string, fullName: string) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
  updateProfile: (data: Partial<Profile>) => Promise<{ error?: string }>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      profile: null,
      loading: false,
      isAdmin: false,
      init: async () => {
        if (!isSupabaseConfigured || !supabase) {
          // Demo mode: keep persisted state
          return;
        }
        set({ loading: true });
        const { data } = await supabase.auth.getSession();
        const session = data.session;
        if (session?.user) {
          set({ user: { id: session.user.id, email: session.user.email! } });
          const { data: prof } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .single();
          if (prof) {
            set({ profile: prof as Profile, isAdmin: prof.role === 'admin' });
          }
        } else {
          set({ user: null, profile: null, isAdmin: false });
        }
        set({ loading: false });

        supabase.auth.onAuthStateChange(async (_event, session) => {
          if (session?.user) {
            set({ user: { id: session.user.id, email: session.user.email! } });
            const { data: prof } = await supabase!
              .from('profiles')
              .select('*')
              .eq('id', session.user.id)
              .single();
            if (prof) set({ profile: prof as Profile, isAdmin: prof.role === 'admin' });
          } else {
            set({ user: null, profile: null, isAdmin: false });
          }
        });
      },
      signIn: async (email, password) => {
        if (!isSupabaseConfigured || !supabase) {
          // Demo mode
          const demoUser = { id: 'demo-user', email };
          set({
            user: demoUser,
            profile: { id: 'demo-user', email, full_name: email.split('@')[0], role: 'customer' },
            isAdmin: false,
          });
          return {};
        }
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) return { error: error.message };
        await get().init();
        return {};
      },
      signUp: async (email, password, fullName) => {
        if (!isSupabaseConfigured || !supabase) {
          const demoUser = { id: 'demo-user', email };
          set({
            user: demoUser,
            profile: { id: 'demo-user', email, full_name: fullName, role: 'customer' },
            isAdmin: false,
          });
          return {};
        }
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: fullName } },
        });
        if (error) return { error: error.message };
        return {};
      },
      signOut: async () => {
        if (isSupabaseConfigured && supabase) {
          await supabase.auth.signOut();
        }
        set({ user: null, profile: null, isAdmin: false });
      },
      updateProfile: async (data) => {
        const { user, profile } = get();
        if (!user) return { error: 'Not authenticated' };
        if (isSupabaseConfigured && supabase) {
          const { error } = await supabase.from('profiles').update(data).eq('id', user.id);
          if (error) return { error: error.message };
          set({ profile: { ...profile, ...data } as Profile });
        } else {
          set({ profile: { ...profile, ...data } as Profile });
        }
        return {};
      },
    }),
    { name: 'artan-auth', partialize: (s) => ({ user: s.user, profile: s.profile, isAdmin: s.isAdmin }) }
  )
);
