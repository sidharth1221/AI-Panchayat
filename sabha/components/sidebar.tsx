"use client"

import { useEffect, useState } from "react"
import { MessageSquarePlus, Clock, ChevronRight, Menu } from "lucide-react"
import { cn } from "@/lib/utils"
import { Skeleton } from "@/components/ui/skeleton"

interface SidebarProps {
    userId: string
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onSelectHistory: (verdict: any) => void
    onNewChat: () => void
    isOpen: boolean
    setIsOpen: (open: boolean) => void
}

export function Sidebar({ userId, onSelectHistory, onNewChat, isOpen, setIsOpen }: SidebarProps) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [history, setHistory] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    // Fetch history on mount
    useEffect(() => {
        if (!userId) {
            setLoading(false)
            return
        }

        const fetchHistory = async () => {
            try {
                const res = await fetch(`/api/history?userId=${userId}`)
                if (res.ok) {
                    const data = await res.json()
                    setHistory(data)
                }
            } catch (error) {
                console.error("Failed to load history", error)
            } finally {
                setLoading(false)
            }
        }

        fetchHistory()
    }, [userId])

    return (
        <>
            {/* Mobile Toggle */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-background/80 backdrop-blur-md border rounded-md shadow-sm"
            >
                <Menu className="w-5 h-5" />
            </button>

            {/* Sidebar Container */}
            <div className={cn(
                "fixed top-0 left-0 h-full w-80 bg-background/95 backdrop-blur-xl border-r border-border shadow-2xl z-40 transition-transform duration-300 transform pt-20 lg:pt-24 px-4 pb-6",
                isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0 lg:w-72 lg:static lg:block"
            )}>

                <button
                    onClick={() => {
                        onNewChat()
                        // On mobile, close sidebar after clicking new chat
                        if (window.innerWidth < 1024) setIsOpen(false)
                    }}
                    className="w-full flex items-center justify-center gap-2 bg-primary text-primary-foreground py-3 px-4 rounded-xl font-medium shadow-md hover:shadow-lg transition-all hover:bg-primary/90 mb-8"
                >
                    <MessageSquarePlus className="w-5 h-5" />
                    New Chat
                </button>

                <button
                    onClick={async () => {
                        const { supabase } = await import('@/lib/supabase');
                        await supabase.auth.signOut();
                        window.location.href = '/login';
                    }}
                    className="w-full flex items-center justify-center gap-2 bg-destructive/10 text-destructive py-2 px-4 rounded-xl font-medium shadow-sm hover:bg-destructive/20 transition-all mb-8 text-sm"
                >
                    Sign Out
                </button>

                <div className="mb-4 text-xs font-bold uppercase tracking-widest text-muted-foreground/70 flex items-center gap-2">
                    <Clock className="w-3 h-3" />
                    Recent Verdicts
                </div>

                <div className="space-y-2 overflow-y-auto max-h-[calc(100vh-250px)] pr-2 scrollbar-thin scrollbar-thumb-muted-foreground/20">
                    {loading ? (
                        <div className="space-y-3 px-2">
                            {[1, 2, 3, 4, 5].map((i) => (
                                <div key={i} className="space-y-2">
                                    <Skeleton className="h-4 w-3/4 bg-muted/40" />
                                    <Skeleton className="h-3 w-1/2 bg-muted/20" />
                                </div>
                            ))}
                        </div>
                    ) : history.length === 0 ? (
                        <div className="text-center py-10 text-xs text-muted-foreground italic">No historical records found.</div>
                    ) : (
                        history.map((item) => (
                            <button
                                key={item.id}
                                onClick={() => {
                                    onSelectHistory(item)
                                    if (window.innerWidth < 1024) setIsOpen(false)
                                }}
                                className="w-full text-left p-3 rounded-lg hover:bg-muted/50 transition-colors group border border-transparent hover:border-border/50 relative overflow-hidden"
                            >
                                <div className="text-sm font-medium line-clamp-1 group-hover:text-primary transition-colors">
                                    {item.prompt}
                                </div>
                                <div className="text-[10px] text-muted-foreground mt-1 flex items-center justify-between">
                                    <span>{new Date(item.created_at).toLocaleDateString()}</span>
                                    <ChevronRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity transform group-hover:translate-x-1" />
                                </div>
                            </button>
                        ))
                    )}
                </div>
            </div>

            {/* Overlay for mobile */}
            {isOpen && (
                <div
                    onClick={() => setIsOpen(false)}
                    className="fixed inset-0 bg-background/80 backdrop-blur-sm z-30 lg:hidden"
                />
            )}
        </>
    )
}
