"use client"

import { useState, useEffect } from "react"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { History, MessageSquare, Loader2 } from "lucide-react"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"

interface Verdict {
    id: string;
    job_id: string;
    prompt: string;
    verdict: string;
    vayu_vote: string;
    aryabhata_vote: string;
    chanakya_vote: string;
    ramanujan_vote: string;
    sanjaya_vote: string;
    created_at: string;
}

interface HistorySidebarProps {
    onSelectVerdict: (verdict: Verdict) => void;
}

export function HistorySidebar({ onSelectVerdict }: HistorySidebarProps) {
    const [open, setOpen] = useState(false)
    const [history, setHistory] = useState<Verdict[]>([])
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        if (open) {
            fetchHistory()
        }
    }, [open])

    const fetchHistory = async () => {
        setLoading(true)
        try {
            const res = await fetch('/api/history')
            if (res.ok) {
                const data = await res.json()
                setHistory(data.verdicts || [])
            }
        } catch (error) {
            console.error("Failed to fetch history", error)
        } finally {
            setLoading(false)
        }
    }

    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="fixed left-4 top-4 z-50 md:left-8 md:top-8">
                    <History className="h-5 w-5" />
                </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[300px] sm:w-[400px]">
                <SheetHeader>
                    <SheetTitle>Petition History</SheetTitle>
                </SheetHeader>
                <div className="mt-4 h-full pb-10">
                    {loading ? (
                        <div className="flex justify-center py-8">
                            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                        </div>
                    ) : history.length === 0 ? (
                        <div className="text-center text-muted-foreground py-8">
                            No past petitions found.
                        </div>
                    ) : (
                        <ScrollArea className="h-[calc(100vh-100px)]">
                            <div className="space-y-2 pr-4">
                                {history.map((item) => (
                                    <button
                                        key={item.id}
                                        onClick={() => {
                                            onSelectVerdict(item)
                                            setOpen(false)
                                        }}
                                        className={cn(
                                            "w-full text-left p-3 rounded-lg border border-border/50 hover:bg-accent transition-colors group",
                                            "flex flex-col gap-1"
                                        )}
                                    >
                                        <div className="font-medium line-clamp-1 group-hover:text-primary transition-colors">
                                            {item.prompt}
                                        </div>
                                        <div className="text-xs text-muted-foreground flex items-center gap-2">
                                            <MessageSquare className="h-3 w-3" />
                                            {new Date(item.created_at).toLocaleDateString()}
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </ScrollArea>
                    )}
                </div>
            </SheetContent>
        </Sheet>
    )
}
