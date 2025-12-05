"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Scale, FileText, CheckCircle } from "lucide-react"

interface VerdictCardProps {
    verdict: string
}

interface ParsedVerdict {
    analysis?: string;
    summary?: string;
    final_verdict?: string;
    [key: string]: unknown;
}

export function VerdictCard({ verdict }: VerdictCardProps) {
    let parsedVerdict: ParsedVerdict | null = null;
    const rawContent = verdict;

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

                        {parsedVerdict.final_verdict && (
                            <div className="bg-green-950/30 p-6 rounded-lg border border-green-500/20">
                                <div className="flex items-center gap-2 mb-3 text-green-500">
                                    <CheckCircle className="w-5 h-5" />
                                    <h3 className="font-bold text-lg">The Decision</h3>
                                </div>
                                <p className="text-green-100 text-lg font-medium leading-relaxed">
                                    {parsedVerdict.final_verdict}
                                </p>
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
