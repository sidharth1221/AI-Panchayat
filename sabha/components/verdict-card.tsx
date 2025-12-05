"use client"

import { Gavel, CheckCircle2 } from "lucide-react"

interface VerdictCardProps {
    verdict: string
    timestamp: string
}

export function VerdictCard({ verdict, timestamp }: VerdictCardProps) {
    return (
        <div className="bg-card border border-border rounded-xl p-6 shadow-sm animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-primary/10 rounded-lg text-primary">
                    <Gavel className="w-6 h-6" />
                </div>
                <div>
                    <h3 className="text-lg font-bold">Final Verdict</h3>
                    <p className="text-xs text-muted-foreground">Synthesized by Sanjaya • {timestamp}</p>
                </div>
            </div>

            <div className="prose dark:prose-invert max-w-none text-sm leading-relaxed">
                {verdict.split('\n').map((line, i) => (
                    <p key={i} className="mb-2">{line}</p>
                ))}
            </div>

            <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground bg-muted/50 p-2 rounded-md">
                <CheckCircle2 className="w-4 h-4 text-green-500" />
                <span>Verified by the Council of Five</span>
            </div>
        </div>
    )
}
