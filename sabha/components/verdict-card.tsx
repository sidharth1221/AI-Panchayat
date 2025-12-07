"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Scale, FileText, CheckCircle, Clock, Zap, Coins, Star } from "lucide-react"
import { useState } from "react"

interface VerdictCardProps {
    verdict: string
}

interface ParsedVerdict {
    analysis?: string;
    summary?: string;
    final_verdict?: string;
    verdict?: string;
    dissenting_opinion?: string;
    citations?: string[];
    metadata?: {
        mode: string;
        latency_ms: number;
        models_used: string[];
        cost_usd: number;
        timestamp: string;
    };
    [key: string]: unknown;
}

export function VerdictCard({ verdict }: VerdictCardProps) {
    let parsedVerdict: ParsedVerdict | null = null;
    const rawContent = verdict;
    const [rating, setRating] = useState<number | null>(null);

    const handleRate = (score: number) => {
        setRating(score);
        // Ideally, send this to Supabase
        console.log(`User rated verdict: ${score} stars`);
    };

    try {
        const jsonMatch = verdict.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            parsedVerdict = JSON.parse(jsonMatch[0]);
        } else {
            parsedVerdict = JSON.parse(verdict);
        }
    } catch {
        // Not JSON
    }

    return (
        <Card className="w-full bg-gradient-to-br from-red-950 to-black border-red-900/50 shadow-2xl">
            <CardHeader className="flex flex-row items-center gap-4 pb-2">
                <div className="p-3 bg-red-500/10 rounded-full border border-red-500/20">
                    <Scale className="w-8 h-8 text-red-500" />
                </div>
                <div>
                    <CardTitle className="text-2xl font-bold text-red-100">Final Verdict</CardTitle>
                    <p className="text-red-400/80 text-sm">Synthesized by Sanjaya</p>
                </div>
            </CardHeader>
            <CardContent className="space-y-6 pt-4">
                {parsedVerdict ? (
                    <>
                        {parsedVerdict.summary && (
                            <div className="bg-white/5 p-4 rounded-lg border border-white/10">
                                <div className="flex items-center gap-2 mb-2 text-yellow-500">
                                    <FileText className="w-4 h-4" />
                                    <h3 className="font-semibold text-sm uppercase tracking-wider">Executive Summary</h3>
                                </div>
                                <p className="text-gray-300 leading-relaxed italic">
                                    &quot;{parsedVerdict.summary}&quot;
                                </p>
                            </div>
                        )}

                        {(parsedVerdict.final_verdict || parsedVerdict.verdict) && (
                            <div className="bg-green-950/30 p-6 rounded-lg border border-green-500/20">
                                <div className="flex items-center gap-2 mb-3 text-green-500">
                                    <CheckCircle className="w-5 h-5" />
                                    <h3 className="font-bold text-lg">The Decision</h3>
                                </div>
                                <p className="text-green-100 text-lg font-medium leading-relaxed">
                                    {parsedVerdict.final_verdict || parsedVerdict.verdict}
                                </p>
                            </div>
                        )}

                        {parsedVerdict.dissenting_opinion && (
                            <div className="bg-orange-950/30 p-4 rounded-lg border border-orange-500/20">
                                <h3 className="text-orange-400 font-semibold text-sm uppercase tracking-wider mb-2">Dissenting Opinion</h3>
                                <p className="text-orange-100/80 text-sm italic">
                                    {parsedVerdict.dissenting_opinion}
                                </p>
                            </div>
                        )}

                        {parsedVerdict.citations && parsedVerdict.citations.length > 0 && (
                            <div className="bg-blue-950/30 p-4 rounded-lg border border-blue-500/20">
                                <h3 className="text-blue-400 font-semibold text-sm uppercase tracking-wider mb-2">Verified Citations (Chanakya)</h3>
                                <ul className="list-disc list-inside space-y-1">
                                    {parsedVerdict.citations.map((cite, i) => (
                                        <li key={i} className="text-blue-100/80 text-sm">{cite}</li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {parsedVerdict.analysis && (
                            <div className="mt-4 pt-4 border-t border-white/10">
                                <h3 className="text-xs uppercase tracking-wider text-gray-500 mb-2">Detailed Analysis</h3>
                                <div className="text-gray-400 whitespace-pre-wrap leading-relaxed text-sm">
                                    {parsedVerdict.analysis}
                                </div>
                            </div>
                        )}

                        {parsedVerdict.metadata && (
                            <div className="grid grid-cols-3 gap-4 mt-6 pt-4 border-t border-white/10">
                                <div className="flex flex-col items-center p-3 bg-black/20 rounded-lg">
                                    <Clock className="w-4 h-4 text-blue-400 mb-1" />
                                    <span className="text-xs text-gray-500 uppercase">Latency</span>
                                    <span className="font-mono text-blue-200">{(parsedVerdict.metadata.latency_ms / 1000).toFixed(2)}s</span>
                                </div>
                                <div className="flex flex-col items-center p-3 bg-black/20 rounded-lg">
                                    <Zap className="w-4 h-4 text-yellow-400 mb-1" />
                                    <span className="text-xs text-gray-500 uppercase">Mode</span>
                                    <span className="font-mono text-yellow-200 capitalise">{parsedVerdict.metadata.mode || "Standard"}</span>
                                </div>
                                <div className="flex flex-col items-center p-3 bg-black/20 rounded-lg">
                                    <Coins className="w-4 h-4 text-green-400 mb-1" />
                                    <span className="text-xs text-gray-500 uppercase">Est. Cost</span>
                                    <span className="font-mono text-green-200">${parsedVerdict.metadata.cost_usd || 0.00}</span>
                                </div>
                            </div>
                        )}

                        <div className="mt-6 pt-6 border-t border-white/5 flex flex-col items-center gap-3">
                            <p className="text-sm text-gray-400">Was this verdict helpful?</p>
                            <div className="flex gap-2">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <button
                                        key={star}
                                        onClick={() => handleRate(star)}
                                        className={`p-2 rounded-full transition-all ${rating && rating >= star ? 'text-yellow-400 scale-110' : 'text-gray-600 hover:text-yellow-400/50'}`}
                                    >
                                        <Star className={`w-5 h-5 ${rating && rating >= star ? 'fill-yellow-400' : ''}`} />
                                    </button>
                                ))}
                            </div>
                            {rating && <p className="text-xs text-green-400 animate-in fade-in">Thank you for your feedback!</p>}
                        </div>
                    </>
                ) : (
                    <div className="text-gray-200 whitespace-pre-wrap leading-relaxed">
                        {rawContent}
                    </div>
                )}
            </CardContent>
        </Card>
    )
}
