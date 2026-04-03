
import React, { useState } from 'react';
import { login } from '../services/authService';
import { useAuth } from '../services/AuthContext';
import { UserRole } from '../types';
import { ASSET_PATHS } from '../constants';

interface LoginPageProps {
    onNavigateToRegister: () => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onNavigateToRegister }) => {
    const { setUser } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email || !password) { setError('Please fill in all fields.'); return; }
        setLoading(true);
        setError('');
        const { user, error: err } = await login(email, password);
        setLoading(false);
        if (err) { setError(err); return; }
        if (user) setUser(user);
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-green-950 relative overflow-hidden">
            {/* Background decorations */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-40 -right-40 w-96 h-96 bg-green-500/10 rounded-full blur-3xl" />
                <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-yellow-500/5 rounded-full blur-3xl" />
                <div className="absolute top-1/2 left-1/4 w-64 h-64 bg-green-700/5 rounded-full blur-2xl" />
            </div>

            <div className="w-full max-w-md mx-4 relative z-10">
                {/* Card */}
                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl overflow-hidden">
                    {/* Header */}
                    <div className="bg-gradient-to-r from-green-800 to-green-700 px-8 pt-8 pb-6 text-center">
                        <div className="w-20 h-20 bg-white rounded-2xl mx-auto flex items-center justify-center shadow-lg mb-4 p-2">
                            <img src={ASSET_PATHS.LOGO} alt="Kabale University" className="object-contain w-full h-full" />
                        </div>
                        <h1 className="text-xl font-black text-white tracking-tight uppercase">Kabale University<br />Transport System</h1>
                        <p className="text-green-200 text-sm mt-1">Kabale University Transport System</p>
                    </div>

                    {/* Form */}
                    <div className="p-8">
                        <h2 className="text-lg font-bold text-white mb-6">Sign in to your account</h2>

                        {error && (
                            <div className="mb-4 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm flex items-center gap-2">
                                <span className="text-red-400">⚠</span> {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
                                    Email Address
                                </label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={e => setEmail(e.target.value)}
                                    placeholder="you@kab.ac.ug"
                                    autoComplete="email"
                                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20 transition-all text-sm"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
                                    Password
                                </label>
                                <div className="relative">
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        value={password}
                                        onChange={e => setPassword(e.target.value)}
                                        placeholder="••••••••"
                                        autoComplete="current-password"
                                        className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20 transition-all text-sm pr-12"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(v => !v)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors text-xs font-bold uppercase tracking-wider"
                                    >
                                        {showPassword ? 'Hide' : 'Show'}
                                    </button>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-green-600 to-green-500 hover:from-green-500 hover:to-green-400 text-white font-bold text-sm tracking-wide transition-all duration-200 shadow-lg shadow-green-900/40 disabled:opacity-60 disabled:cursor-not-allowed active:scale-[0.98]"
                            >
                                {loading ? (
                                    <span className="flex items-center justify-center gap-2">
                                        <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                                        </svg>
                                        Signing in…
                                    </span>
                                ) : 'Sign In'}
                            </button>
                        </form>

                        {/* Divider */}
                        <div className="flex items-center gap-3 my-6">
                            <div className="flex-1 h-px bg-white/10" />
                            <span className="text-xs text-slate-500 font-medium">Don't have an account?</span>
                            <div className="flex-1 h-px bg-white/10" />
                        </div>

                        <button
                            onClick={onNavigateToRegister}
                            className="w-full py-3 rounded-xl border border-white/15 text-slate-300 hover:text-white hover:border-white/30 hover:bg-white/5 font-semibold text-sm transition-all duration-200"
                        >
                            Create an Account
                        </button>

                        {/* Role info */}
                        <div className="mt-6 grid grid-cols-3 gap-2">
                            {[
                                { role: 'Student', color: 'bg-blue-500/10 border-blue-500/20 text-blue-300' },
                                { role: 'Staff', color: 'bg-yellow-500/10 border-yellow-500/20 text-yellow-300' },
                                { role: 'Admin', color: 'bg-red-500/10 border-red-500/20 text-red-300' },
                            ].map(({ role, color }) => (
                                <div key={role} className={`border rounded-lg py-1.5 text-center text-xs font-semibold ${color}`}>
                                    {role}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <p className="text-center text-slate-600 text-xs mt-6">
                    © {new Date().getFullYear()} Kabale University Transport System
                </p>
            </div>
        </div>
    );
};

export default LoginPage;
