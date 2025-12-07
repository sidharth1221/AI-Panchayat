'use client';

import { createClient } from '@/utils/supabase/client';
import { useState } from 'react';
import { Loader2, ArrowLeft, Mail, KeyRound, User as UserIcon } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
    const [loading, setLoading] = useState(false);
    const [email, setEmail] = useState('');
    const [fullName, setFullName] = useState('');
    const [otp, setOtp] = useState('');
    const [step, setStep] = useState<'email' | 'otp'>('email');
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const supabase = createClient();
    const router = useRouter();

    const handleSendOtp = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setErrorMsg(null);

        const { error } = await supabase.auth.signInWithOtp({
            email,
            options: {
                shouldCreateUser: true,
                data: {
                    full_name: fullName,
                }
            }
        });

        if (error) {
            console.error('OTP Error:', error);
            setErrorMsg(error.message);
        } else {
            setStep('otp');
        }
        setLoading(false);
    };

    const handleVerifyOtp = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setErrorMsg(null);

        // Try 'email' (Magic Link / OTP) first
        let { error } = await supabase.auth.verifyOtp({
            email,
            token: otp,
            type: 'email',
        });

        // If that fails, try 'signup' (Confirmation Link)
        if (error) {
            console.log("Retrying with type: signup");
            const { error: signupError } = await supabase.auth.verifyOtp({
                email,
                token: otp,
                type: 'signup',
            });
            error = signupError;
        }

        // If that fails, try 'magiclink' explicitly
        if (error) {
            console.log("Retrying with type: magiclink");
            const { error: magicError } = await supabase.auth.verifyOtp({
                email,
                token: otp,
                type: 'magiclink',
            });
            error = magicError;
        }

        if (error) {
            console.error('Verify Error:', error);
            setErrorMsg(error.message);
            setLoading(false);
        } else {
            // Successful login
            router.push('/');
            router.refresh();
        }
    };

    return (
        <main className="min-h-screen bg-background flex flex-col items-center justify-center p-4 relative overflow-hidden">
            {/* Background Gradients */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/20 rounded-full blur-[100px]" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-secondary/20 rounded-full blur-[100px]" />
            </div>

            <Link href="/" className="absolute top-8 left-8 flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
                <ArrowLeft className="w-4 h-4" /> Back to Panchayat
            </Link>

            <div className="bg-card/50 backdrop-blur-xl border border-border p-8 rounded-2xl shadow-2xl max-w-md w-full text-center space-y-8 animate-in fade-in zoom-in duration-500">
                <div className="space-y-2">
                    <div className="w-16 h-16 bg-gradient-to-br from-primary to-secondary rounded-xl flex items-center justify-center text-white font-bold text-2xl mx-auto shadow-lg shadow-primary/20 mb-6">
                        AI
                    </div>
                    <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">
                        Enter the Sabha
                    </h1>
                    <p className="text-muted-foreground">
                        {step === 'email'
                            ? "Authenticate to present your petition."
                            : `Enter the code sent to ${email}`}
                    </p>
                </div>

                {step === 'email' ? (
                    <form onSubmit={handleSendOtp} className="space-y-4">
                        <div className="relative">
                            <Mail className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
                            <input
                                type="email"
                                placeholder="Enter your email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                className="w-full bg-background/50 border border-border rounded-xl py-3 pl-10 pr-4 outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                            />
                        </div>
                        <div className="relative">
                            <UserIcon className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
                            <input
                                type="text"
                                placeholder="Your Name (Optional for new users)"
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                                className="w-full bg-background/50 border border-border rounded-xl py-3 pl-10 pr-4 outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-medium py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-colors disabled:opacity-70 shadow-sm"
                        >
                            {loading ? <Loader2 className="animate-spin" size={20} /> : "Send Login Code"}
                        </button>
                    </form>
                ) : (
                    <form onSubmit={handleVerifyOtp} className="space-y-4">
                        <div className="relative">
                            <KeyRound className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
                            <input
                                type="text"
                                placeholder="Enter 6-digit code"
                                value={otp}
                                onChange={(e) => setOtp(e.target.value)}
                                required
                                className="w-full bg-background/50 border border-border rounded-xl py-3 pl-10 pr-4 outline-none focus:ring-2 focus:ring-primary/50 transition-all tracking-widest text-center font-mono text-lg"
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-medium py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-colors disabled:opacity-70 shadow-sm"
                        >
                            {loading ? <Loader2 className="animate-spin" size={20} /> : "Verify & Enter"}
                        </button>
                        <button
                            type="button"
                            onClick={() => setStep('email')}
                            className="text-xs text-muted-foreground hover:text-primary transition-colors"
                        >
                            Wrong email? Go back
                        </button>
                    </form>
                )}

                {errorMsg && (
                    <div className="p-3 rounded-lg bg-destructive/10 text-destructive text-sm border border-destructive/20">
                        {errorMsg}
                    </div>
                )}

                <p className="text-xs text-muted-foreground">
                    Secure access via Kavacha Protocol.
                </p>
            </div>
        </main>
    );
}
