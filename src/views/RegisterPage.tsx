
import React, { useState } from 'react';
import { register } from '../services/authService';
import { useAuth } from '../services/AuthContext';
import { UserRole } from '../types';
import { ASSET_PATHS } from '../constants';

interface RegisterPageProps {
    onNavigateToLogin: () => void;
}

const ROLE_OPTIONS: { value: UserRole; label: string; description: string; color: string }[] = [
    {
        value: UserRole.STUDENT,
        label: 'Student',
        description: 'Book rides & manage enrollment',
        color: 'border-blue-500 bg-blue-500/10 text-blue-300',
    },
    {
        value: UserRole.STAFF,
        label: 'Staff Member',
        description: 'Book rides & access schedules',
        color: 'border-yellow-500 bg-yellow-500/10 text-yellow-300',
    },
    {
        value: UserRole.ADMIN,
        label: 'Admin',
        description: 'Full system management access',
        color: 'border-red-500 bg-red-500/10 text-red-300',
    },
];

const RegisterPage: React.FC<RegisterPageProps> = ({ onNavigateToLogin }) => {
    const { setUser } = useAuth();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [role, setRole] = useState<UserRole>(UserRole.STUDENT);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name || !email || !password || !confirmPassword) {
            setError('Please fill in all fields.');
            return;
        }
        if (password !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }
        if (password.length < 6) {
            setError('Password must be at least 6 characters.');
            return;
        }
        setLoading(true);
        setError('');

        const { user, error: err } = await register(email, password, name, role);
        setLoading(false);

        if (err) { setError(err); return; }
        if (user) {
            setSuccess('Account created! Redirecting…');
            setTimeout(() => setUser(user), 800);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-green-950 relative overflow-hidden py-8">
            {/* Background decorations */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-40 -left-40 w-96 h-96 bg-green-500/10 rounded-full blur-3xl" />
                <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-yellow-500/5 rounded-full blur-3xl" />
            </div>

            <div className="w-full max-w-md mx-4 relative z-10">
                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl overflow-hidden">
                    {/* Header */}
                    <div className="bg-gradient-to-r from-green-800 to-green-700 px-8 pt-8 pb-6 text-center">
                        <div className="w-16 h-16 bg-white rounded-2xl mx-auto flex items-center justify-center shadow-lg mb-3 p-2">
                            <img src={ASSET_PATHS.LOGO} alt="Kabale University" className="object-contain w-full h-full" />
                        </div>
                        <h1 className="text-xl font-black text-white tracking-tight uppercase">Kabale University<br />Transport System</h1>
                    </div>

                    <div className="p-8">
                        {error && (
                            <div className="mb-4 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm flex items-center gap-2">
                                <span>⚠</span> {error}
                            </div>
                        )}
                        {success && (
                            <div className="mb-4 px-4 py-3 rounded-xl bg-green-500/10 border border-green-500/30 text-green-300 text-sm flex items-center gap-2">
                                <span>✓</span> {success}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-4">
                            {/* Role selector */}
                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
                                    I am a…
                                </label>
                                <div className="grid grid-cols-3 gap-2">
                                    {ROLE_OPTIONS.map(opt => (
                                        <button
                                            key={opt.value}
                                            type="button"
                                            onClick={() => setRole(opt.value)}
                                            className={`flex flex-col items-center gap-1 p-3 rounded-xl border-2 transition-all duration-200 text-center ${role === opt.value
                                                ? opt.color + ' scale-[1.02] shadow-lg'
                                                : 'border-white/10 text-slate-500 hover:border-white/20 hover:text-slate-400'
                                                }`}
                                        >
                                            <span className="font-bold text-xs">{opt.label}</span>
                                        </button>
                                    ))}
                                </div>
                                <p className="text-xs text-slate-500 mt-2 text-center">
                                    {ROLE_OPTIONS.find(o => o.value === role)?.description}
                                </p>
                            </div>

                            {/* Full name */}
                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
                                    Full Name
                                </label>
                                <input
                                    type="text"
                                    value={name}
                                    onChange={e => setName(e.target.value)}
                                    placeholder="e.g. John Mugisha"
                                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20 transition-all text-sm"
                                />
                            </div>

                            {/* Email */}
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

                            {/* Password */}
                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
                                    Password
                                </label>
                                <div className="relative">
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        value={password}
                                        onChange={e => setPassword(e.target.value)}
                                        placeholder="Min. 6 characters"
                                        autoComplete="new-password"
                                        className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20 transition-all text-sm pr-12"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(v => !v)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 text-xs font-bold uppercase tracking-wider"
                                    >
                                        {showPassword ? 'Hide' : 'Show'}
                                    </button>
                                </div>
                            </div>

                            {/* Confirm Password */}
                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
                                    Confirm Password
                                </label>
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    value={confirmPassword}
                                    onChange={e => setConfirmPassword(e.target.value)}
                                    placeholder="Repeat your password"
                                    autoComplete="new-password"
                                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20 transition-all text-sm"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-green-600 to-green-500 hover:from-green-500 hover:to-green-400 text-white font-bold text-sm tracking-wide transition-all duration-200 shadow-lg shadow-green-900/40 disabled:opacity-60 disabled:cursor-not-allowed active:scale-[0.98] mt-2"
                            >
                                {loading ? (
                                    <span className="flex items-center justify-center gap-2">
                                        <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                                        </svg>
                                        Creating account…
                                    </span>
                                ) : 'Create Account'}
                            </button>
                        </form>

                        <div className="flex items-center gap-3 my-5">
                            <div className="flex-1 h-px bg-white/10" />
                            <span className="text-xs text-slate-500">Already have an account?</span>
                            <div className="flex-1 h-px bg-white/10" />
                        </div>

                        <button
                            onClick={onNavigateToLogin}
                            className="w-full py-3 rounded-xl border border-white/15 text-slate-300 hover:text-white hover:border-white/30 hover:bg-white/5 font-semibold text-sm transition-all duration-200"
                        >
                            Sign In Instead
                        </button>
                    </div>
                </div>

                <p className="text-center text-slate-600 text-xs mt-6">
                    © {new Date().getFullYear()} Kabale University Transport System
                </p>
            </div>
        </div>
    );
};

export default RegisterPage;
