'use client';

import { createClient } from '@/utils/supabase/client';
import { useState, useEffect } from 'react';
import { User, Lock, Moon, Sun, User as UserIcon, Loader2 } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useRouter } from 'next/navigation';

export default function SettingsPage() {
    const [loading, setLoading] = useState(false);
    const [user, setUser] = useState<any>(null);
    const [username, setUsername] = useState('');
    const [msg, setMsg] = useState<{ type: 'success' | 'error', text: string } | null>(null);
    const { theme, setTheme } = useTheme();
    const supabase = createClient();
    const router = useRouter();

    useEffect(() => {
        const getUser = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                setUser(user);
                setUsername(user.user_metadata?.full_name || '');
            } else {
                router.push('/login');
            }
        };
        getUser();
    }, [router, supabase.auth]);

    const handleUpdateProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMsg(null);

        const { error } = await supabase.auth.updateUser({
            data: { full_name: username }
        });

        if (error) {
            setMsg({ type: 'error', text: error.message });
        } else {
            setMsg({ type: 'success', text: 'Profile updated successfully' });
            router.refresh(); // Refresh to update header
        }
        setLoading(false);
    };

    return (
        <main className="min-h-screen bg-background text-foreground p-4 md:p-8 font-sans pt-24">
            <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-5 duration-500">
                <header>
                    <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary inline-block">
                        Settings
                    </h1>
                    <p className="text-muted-foreground mt-2">Manage your identity and preferences.</p>
                </header>

                <div className="grid gap-6">
                    {/* Profile Section */}
                    <section className="bg-card border border-border p-6 rounded-2xl shadow-sm space-y-6">
                        <div className="flex items-center gap-2 text-xl font-semibold text-primary">
                            <UserIcon className="w-5 h-5" />
                            <h2>Profile</h2>
                        </div>

                        <form onSubmit={handleUpdateProfile} className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-muted-foreground">Username / Display Name</label>
                                <input
                                    type="text"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    placeholder="Enter your name"
                                    className="w-full bg-background/50 border border-border rounded-xl py-3 px-4 outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium text-muted-foreground">Email</label>
                                <div className="w-full bg-muted/50 border border-border rounded-xl py-3 px-4 text-muted-foreground cursor-not-allowed flex items-center gap-2">
                                    <Lock className="w-4 h-4" />
                                    {user?.email}
                                </div>
                            </div>

                            {msg && (
                                <div className={`p-3 rounded-lg text-sm border ${msg.type === 'success' ? 'bg-green-500/10 text-green-500 border-green-500/20' : 'bg-red-500/10 text-red-500 border-red-500/20'}`}>
                                    {msg.text}
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={loading}
                                className="bg-primary text-primary-foreground hover:bg-primary/90 px-6 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
                            >
                                {loading ? <Loader2 className="animate-spin w-4 h-4" /> : 'Save Changes'}
                            </button>
                        </form>
                    </section>

                    {/* Appearance Section */}
                    <section className="bg-card border border-border p-6 rounded-2xl shadow-sm space-y-6">
                        <div className="flex items-center gap-2 text-xl font-semibold text-primary">
                            <Sun className="w-5 h-5 hidden dark:block" />
                            <Moon className="w-5 h-5 block dark:hidden" />
                            <h2>Appearance</h2>
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="space-y-1">
                                <p className="font-medium">Theme Mode</p>
                                <p className="text-sm text-muted-foreground">Select your preferred interface theme.</p>
                            </div>
                            <div className="flex bg-muted/50 p-1 rounded-lg border border-border">
                                <button
                                    onClick={() => setTheme('light')}
                                    className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${theme === 'light' ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                                >
                                    Light
                                </button>
                                <button
                                    onClick={() => setTheme('dark')}
                                    className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${theme === 'dark' ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                                >
                                    Dark
                                </button>
                                <button
                                    onClick={() => setTheme('system')}
                                    className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${theme === 'system' ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                                >
                                    System
                                </button>
                            </div>
                        </div>
                    </section>
                </div>
            </div>
        </main>
    );
}
