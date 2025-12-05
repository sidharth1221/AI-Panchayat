'use client';

import { createClient } from '@/utils/supabase/client';
import { useState } from 'react';
import { ShieldCheck, AlertTriangle } from 'lucide-react';
import Image from 'next/image';

export default function SettingsPage() {
    const [loading, setLoading] = useState(false);
    const [factorId, setFactorId] = useState<string | null>(null);
    const [qrCode, setQrCode] = useState<string | null>(null);
    const [verifyCode, setVerifyCode] = useState('');
    const [status, setStatus] = useState<'idle' | 'enrolling' | 'verifying' | 'success' | 'error'>('idle');
    const supabase = createClient();

    const startEnrollment = async () => {
        setLoading(true);
        setStatus('enrolling');

        const { data, error } = await supabase.auth.mfa.enroll({
            factorType: 'totp',
        });

        if (error) {
            console.error(error);
            setStatus('error');
        } else {
            setFactorId(data.id);
            setQrCode(data.totp.qr_code);
        }
        setLoading(false);
    };

    const verifyEnrollment = async () => {
        if (!factorId) return;
        setLoading(true);

        const { error } = await supabase.auth.mfa.challengeAndVerify({
            factorId,
            code: verifyCode,
        });

        if (error) {
            console.error(error);
            setStatus('error');
        } else {
            setStatus('success');
        }
        setLoading(false);
    };

    return (
        <main className="min-h-screen bg-slate-950 text-slate-100 p-8 font-sans">
            <div className="max-w-2xl mx-auto space-y-8">
                <header>
                    <h1 className="text-3xl font-bold text-amber-500">Security Settings</h1>
                    <p className="text-slate-400">Manage your Kavacha Protocol settings.</p>
                </header>

                <section className="bg-slate-900 border border-slate-800 p-6 rounded-xl space-y-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-xl font-semibold flex items-center gap-2">
                                <ShieldCheck className="text-amber-500" /> Two-Factor Authentication
                            </h2>
                            <p className="text-slate-400 text-sm">Secure your account with TOTP (Google Authenticator).</p>
                        </div>
                        {status === 'idle' && (
                            <button
                                onClick={startEnrollment}
                                disabled={loading}
                                className="bg-amber-600 hover:bg-amber-500 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                            >
                                Enable 2FA
                            </button>
                        )}
                    </div>

                    {status === 'enrolling' && qrCode && (
                        <div className="space-y-4 animate-in fade-in slide-in-from-top-4">
                            <div className="bg-white p-4 rounded-lg inline-block">
                                <Image src={qrCode} alt="QR Code" width={192} height={192} className="w-48 h-48" unoptimized />
                            </div>
                            <p className="text-sm text-slate-300">
                                Scan this QR code with your authenticator app (e.g., Google Authenticator).
                            </p>
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={verifyCode}
                                    onChange={(e) => setVerifyCode(e.target.value)}
                                    placeholder="Enter 6-digit code"
                                    className="bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 outline-none focus:ring-2 focus:ring-amber-500"
                                />
                                <button
                                    onClick={verifyEnrollment}
                                    disabled={loading || verifyCode.length !== 6}
                                    className="bg-green-600 hover:bg-green-500 text-white px-4 py-2 rounded-lg font-medium"
                                >
                                    Verify
                                </button>
                            </div>
                        </div>
                    )}

                    {status === 'success' && (
                        <div className="bg-green-900/20 border border-green-500/50 p-4 rounded-lg text-green-400 flex items-center gap-2">
                            <ShieldCheck size={20} /> 2FA is successfully enabled.
                        </div>
                    )}

                    {status === 'error' && (
                        <div className="bg-red-900/20 border border-red-500/50 p-4 rounded-lg text-red-400 flex items-center gap-2">
                            <AlertTriangle size={20} /> An error occurred. Please try again.
                        </div>
                    )}
                </section>
            </div>
        </main>
    );
}
