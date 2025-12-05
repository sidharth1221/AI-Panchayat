"use client"

import { useState } from "react"
import { ChevronDown, Brain, Zap, Scale, BookOpen } from "lucide-react"
import { cn } from "@/lib/utils"

interface ThinkingAccordionProps {
    modelName: string;
    role: string;
    content: string;
    color: 'red' | 'green' | 'blue' | 'yellow' | 'purple';
}

interface ParsedContent {
    analysis?: string;
    verdict?: string;
    [key: string]: unknown;
}

export function ThinkingAccordion({ modelName, role, content, color }: ThinkingAccordionProps) {
    const [isOpen, setIsOpen] = useState(false);

    // Try to parse JSON content
    let parsedContent: ParsedContent | null = null;
    try {
        // Find JSON substring if embedded in text
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            parsedContent = JSON.parse(jsonMatch[0]);
        } else {
            parsedContent = JSON.parse(content);
        }
    } catch {
        // Not JSON, fallback to raw string
    }

    const colorStyles = {
        red: 'border-red-500/20 bg-red-500/5 text-red-500',
        green: 'border-green-500/20 bg-green-500/5 text-green-500',
        blue: 'border-blue-500/20 bg-blue-500/5 text-blue-500',
        yellow: 'border-yellow-500/20 bg-yellow-500/5 text-yellow-500',
        purple: 'border-purple-500/20 bg-purple-500/5 text-purple-500',
    };

    const iconMap = {
        "Vayu": Zap,
        "Aryabhata": Scale, // Logic
        "Chanakya": BookOpen, // Facts
        "Ramanujan": Brain, // Wildcard
        "Sanjaya": Scale, // Judge
    }

    const Icon = iconMap[modelName as keyof typeof iconMap] || Brain

    return (
        <div className={cn("border rounded-lg overflow-hidden transition-all duration-300", colorStyles[color])}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full flex items-center justify-between p-4 hover:bg-white/5 transition-colors"
            >
                <div className="flex items-center gap-3">
                    <div className={cn("w-2 h-2 rounded-full animate-pulse", `bg-${color}-500`)} />
                    <Icon className="w-5 h-5" />
                    <div className="text-left">
                        <div className="font-semibold">{modelName}</div>
                        <div className="text-xs opacity-70">{role}</div>
                    </div>
                </div>
                <ChevronDown className={cn("w-4 h-4 transition-transform duration-300", isOpen && "rotate-180")} />
            </button>

            <div className={cn("grid transition-all duration-300 ease-in-out", isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
                <div className="overflow-hidden">
                    <div className="p-4 pt-0 text-sm opacity-90 leading-relaxed whitespace-pre-wrap border-t border-white/5">
                        {parsedContent ? (
                            <div className="space-y-3">
                                {parsedContent.analysis && (
                                    <div>
                                        <strong className="block text-xs uppercase tracking-wider opacity-70 mb-1">Analysis</strong>
                                        {parsedContent.analysis}
                                    </div>
                                )}
                                {parsedContent.verdict && (
                                    <div>
                                        <strong className="block text-xs uppercase tracking-wider opacity-70 mb-1">Verdict</strong>
                                        {parsedContent.verdict}
                                    </div>
                                )}
                                {!parsedContent.analysis && !parsedContent.verdict && (
                                    // Fallback if JSON keys differ
                                    <pre className="whitespace-pre-wrap font-sans">{JSON.stringify(parsedContent, null, 2)}</pre>
                                )}
                            </div>
                        ) : (
                            content
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
