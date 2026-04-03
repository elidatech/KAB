
import { getSupabase } from './supabase';
import { UserRole } from '../types';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatarUrl?: string;
  enrollmentStatus?: 'APPROVED' | 'PENDING' | 'NONE';
}

// ----- Local storage fallback (when Supabase is not configured) -----
const STORAGE_KEY = 'kuts_users';
const SESSION_KEY = 'kuts_session';

function getStoredUsers(): AuthUser[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
}

function saveStoredUsers(users: AuthUser[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
}

function setSession(user: AuthUser) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
}

function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}

export function getSession(): AuthUser | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

// ----- Register -----
export async function register(
  email: string,
  password: string,
  name: string,
  role: UserRole
): Promise<{ user: AuthUser | null; error: string | null }> {
  const supabase = getSupabase();

  if (supabase) {
    // Supabase path
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { name, role },
      },
    });

    if (error) return { user: null, error: error.message };

    const authUser: AuthUser = {
      id: data.user?.id || crypto.randomUUID(),
      email,
      name,
      role,
      enrollmentStatus: role === UserRole.STUDENT ? 'PENDING' : undefined,
    };

    // Also persist in profiles table if available
    try {
      await supabase.from('profiles').upsert({
        id: authUser.id,
        email,
        name,
        role,
        enrollment_status: authUser.enrollmentStatus ?? null,
      });
    } catch {
      // Table might not exist yet — ignore
    }

    setSession(authUser);
    return { user: authUser, error: null };
  }

  // Local fallback
  const users = getStoredUsers();
  const existing = users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (existing) return { user: null, error: 'An account with this email already exists.' };

  const newUser: AuthUser = {
    id: crypto.randomUUID(),
    email,
    name,
    role,
    avatarUrl: `https://i.pravatar.cc/150?u=${email}`,
    enrollmentStatus: role === UserRole.STUDENT ? 'PENDING' : undefined,
  };

  saveStoredUsers([...users, { ...newUser, password } as any]);
  setSession(newUser);
  return { user: newUser, error: null };
}

// ----- Login -----
export async function login(
  email: string,
  password: string
): Promise<{ user: AuthUser | null; error: string | null }> {
  const supabase = getSupabase();

  if (supabase) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { user: null, error: error.message };

    // Fetch profile from database
    const profile = await getUserProfile(data.user?.id || '');
    if (profile) {
      setSession(profile);
      return { user: profile, error: null };
    }

    // Fallback to user_metadata
    const meta = data.user?.user_metadata || {};
    const authUser: AuthUser = {
      id: data.user?.id || '',
      email: data.user?.email || email,
      name: meta.name || email.split('@')[0],
      role: (meta.role as UserRole) || UserRole.STUDENT,
      enrollmentStatus: meta.enrollmentStatus,
    };
    setSession(authUser);
    return { user: authUser, error: null };
  }

  // Local fallback
  const users = getStoredUsers();
  const match = users.find(
    u => u.email.toLowerCase() === email.toLowerCase() && (u as any).password === password
  );

  if (!match) return { user: null, error: 'Invalid email or password.' };

  const { password: _pw, ...safeUser } = match as any;
  setSession(safeUser);
  return { user: safeUser as AuthUser, error: null };
}

// ----- Logout -----
export async function logout(): Promise<void> {
  clearSession();
  const supabase = getSupabase();
  if (supabase) {
    await supabase.auth.signOut();
  }
}

// ----- Get User Profile -----
export async function getUserProfile(userId: string): Promise<AuthUser | null> {
  const supabase = getSupabase();
  if (!supabase) return null;

  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error || !data) return null;

    return {
      id: data.id,
      email: data.email,
      name: data.full_name,
      role: data.role as UserRole,
      avatarUrl: data.avatar_url,
    };
  } catch {
    return null;
  }
}
