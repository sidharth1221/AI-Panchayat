"use client"

import { cn } from "@/lib/utils"
import { Brain, Zap, Scale, BookOpen, User } from "lucide-react"

interface ChatMessageProps {
    sender: string
    role: string
    content: string
    color: 'red' | 'green' | 'blue' | 'yellow' | 'purple' | 'gray'
    isUser: boolean
    timestamp?: string
}

export function ChatMessage({ sender, role, content, color, isUser, timestamp }: ChatMessageProps) {
    const colorStyles = {
        red: 'bg-red-500/10 border-red-500/20 text-red-100',
        green: 'bg-green-500/10 border-green-500/20 text-green-100',
        blue: 'bg-blue-500/10 border-blue-500/20 text-blue-100',
        yellow: 'bg-yellow-500/10 border-yellow-500/20 text-yellow-100',
        purple: 'bg-purple-500/10 border-purple-500/20 text-purple-100',
        gray: 'bg-muted/50 border-border text-foreground',
    }

    const iconMap = {
        "Vayu": Zap,
        "Aryabhata": Scale,
        "Chanakya": BookOpen,
        "Ramanujan": Brain,
        "Sanjaya": Scale,
        "User": User
    }

    const Icon = iconMap[sender as keyof typeof iconMap] || Brain

    // Helper to parse JSON content if possible
    let parsedContent = null;
    try {
        // Try to find JSON object structure even if there is surrounding text
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            parsedContent = JSON.parse(jsonMatch[0]);
        }
    } catch {
        // Not valid JSON, treat as text
    }

    const renderContent = () => {
        if (parsedContent && (parsedContent.analysis || parsedContent.verdict)) {
            return (
                <div className="space-y-4">
                    {parsedContent.analysis && (
                        <div className="text-sm italic text-muted-foreground border-l-2 border-primary/30 pl-3 py-1 bg-primary/5 rounded-r-md">
                            <span className="font-semibold block text-xs uppercase mb-1 not-italic opacity-70">Analysis</span>
                            {parsedContent.analysis}
                        </div>
                    )}

                    {parsedContent.verdict && (
                        <div className="mt-2 text-lg md:text-xl font-medium leading-snug text-foreground/90 font-serif">
                            <span className="text-primary font-sans text-xs uppercase block mb-2 font-bold tracking-widest">Verdict</span>
                            {parsedContent.verdict}
                        </div>
                    )}

                    {parsedContent.final_verdict && (
                        <div className="mt-2 text-lg md:text-xl font-medium leading-snug text-foreground/90 font-serif">
                            <span className="text-primary font-sans text-xs uppercase block mb-2 font-bold tracking-widest">Final Verdict</span>
                            {parsedContent.final_verdict}
                        </div>
                    )}

                    {parsedContent.dissenting_opinion && (
                        <div className="text-xs text-orange-400/90 border border-orange-500/20 bg-orange-500/5 p-3 rounded-md mt-3">
                            <span className="font-bold block uppercase mb-1">⚠️ Dissenting Opinion</span>
                            {parsedContent.dissenting_opinion}
                        </div>
                    )}

                    {parsedContent.citations && Array.isArray(parsedContent.citations) && parsedContent.citations.length > 0 && (
                        <div className="text-xs text-muted-foreground mt-4 pt-3 border-t border-border/40">
                            <span className="font-semibold block mb-1 uppercase opacity-70">Sources & Citations</span>
                            <ul className="list-disc list-inside space-y-1">
                                {parsedContent.citations.map((cite: string, i: number) => (
                                    <li key={i}>{cite}</li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            );
        }

        // Fallback or Standard Text
        return <div className="text-sm leading-relaxed whitespace-pre-wrap">{content}</div>;
    };

    return (
        <div className={cn("flex w-full mb-6 animate-in slide-in-from-bottom-2 duration-500", isUser ? "justify-end" : "justify-start")}>
            <div className={cn(
                "max-w-[85%] md:max-w-[75%] rounded-3xl p-5 border shadow-sm backdrop-blur-md transition-all hover:shadow-md",
                colorStyles[color],
                isUser ? "rounded-tr-sm bg-muted/30 border-muted" : "rounded-tl-sm bg-card/60 border-primary/10"
            )}>
                <div className="flex items-center gap-3 mb-3 opacity-90 border-b border-white/5 pb-2">
                    <div className={cn("p-1.5 rounded-full bg-white/10 shadow-inner")}>
                        <Icon className="w-3.5 h-3.5" />
                    </div>
                    <span className="font-semibold text-xs uppercase tracking-wider text-foreground/80">{sender}</span>
                    <span className="text-[10px] uppercase tracking-widest opacity-50 ml-auto font-medium">{role}</span>
                </div>

                <div className="min-h-[20px]">
                    {renderContent()}
                </div>

                {timestamp && (
                    <div className="text-[10px] opacity-40 text-right mt-3 font-mono">
                        {new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                )}
            </div>
        </div>
    )
}
