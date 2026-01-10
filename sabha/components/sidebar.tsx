"use client"

import { useEffect, useState } from "react"
import { MessageSquarePlus, Clock, Settings, Menu } from "lucide-react"
import { cn } from "@/lib/utils"
import Link from "next/link"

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

                <Link href="/history" className="w-full flex items-center gap-3 text-muted-foreground hover:text-foreground hover:bg-muted/50 py-3 px-4 rounded-xl transition-all mb-2">
                    <Clock className="w-5 h-5" />
                    <span className="font-medium">History</span>
                </Link>

                <Link href="/settings" className="w-full flex items-center gap-3 text-muted-foreground hover:text-foreground hover:bg-muted/50 py-3 px-4 rounded-xl transition-all">
                    <Settings className="w-5 h-5" />
                    <span className="font-medium">Settings</span>
                </Link>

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
