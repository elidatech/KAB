
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { AuthUser, getSession, logout as authLogout, getUserProfile } from './authService';
import { getSupabase } from './supabase';
import { UserRole } from '../types';

interface AuthContextValue {
    user: AuthUser | null;
    setUser: (user: AuthUser | null) => void;
    logout: () => Promise<void>;
    isLoading: boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<AuthUser | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const supabase = getSupabase();
        let authSubscription: any = null;
        let profileSubscription: any = null;

        if (supabase) {
            // Listen to auth state changes
            const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event: string, session: any) => {
                if (event === 'SIGNED_IN' && session?.user) {
                    // Fetch profile from database
                    const profile = await getUserProfile(session.user.id);
                    if (profile) {
                        setUser(profile);
                        // Update session in localStorage
                        localStorage.setItem('kuts_session', JSON.stringify(profile));
                    } else {
                        // Fallback to session data
                        const fallbackUser: AuthUser = {
                            id: session.user.id,
                            email: session.user.email || '',
                            name: session.user.user_metadata?.name || session.user.email?.split('@')[0] || '',
                            role: session.user.user_metadata?.role || 'STUDENT',
                        };
                        setUser(fallbackUser);
                        localStorage.setItem('kuts_session', JSON.stringify(fallbackUser));
                    }
                } else if (event === 'SIGNED_OUT') {
                    setUser(null);
                    localStorage.removeItem('kuts_session');
                }
                setIsLoading(false);
            });

            authSubscription = subscription;

            // Check initial session
            const initialSession = getSession();
            if (initialSession) {
                setUser(initialSession);
                // Subscribe to profile changes for real-time updates
                profileSubscription = supabase
                    .channel('profile_changes')
                    .on('postgres_changes', {
                        event: 'UPDATE',
                        schema: 'public',
                        table: 'profiles',
                        filter: `id=eq.${initialSession.id}`,
                    }, (payload: any) => {
                        const updatedProfile = payload.new as any;
                        const updatedUser: AuthUser = {
                            id: updatedProfile.id,
                            email: updatedProfile.email,
                            name: updatedProfile.full_name,
                            role: updatedProfile.role as UserRole,
                            avatarUrl: updatedProfile.avatar_url,
                        };
                        setUser(updatedUser);
                        localStorage.setItem('kuts_session', JSON.stringify(updatedUser));
                    })
                    .subscribe();
            }
            setIsLoading(false);
        } else {
            // Fallback to localStorage
            const session = getSession();
            setUser(session);
            setIsLoading(false);
        }

        return () => {
            if (authSubscription) authSubscription.unsubscribe();
            if (profileSubscription) profileSubscription.unsubscribe();
        };
    }, []);

    const logout = useCallback(async () => {
        await authLogout();
        setUser(null);
    }, []);

    return (
        <AuthContext.Provider value={{ user, setUser, logout, isLoading }}>
            {children}
        </AuthContext.Provider>
    );
};

export function useAuth(): AuthContextValue {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
    return ctx;
}
