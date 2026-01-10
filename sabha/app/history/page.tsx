'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Sidebar } from '@/components/sidebar';
import { Header } from '@/components/header';
import { Skeleton } from '@/components/ui/skeleton';
import { Trash2, MessageSquare, Calendar, ChevronRight, Search, Edit2, Check, X } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';

// Helper to safely parse verdict which might be wrapped in markdown or just be a string
const safeParseVerdict = (content: string) => {
    if (!content) return "";
    try {
        // If it's pure JSON, this works
        const parsed = JSON.parse(content);
        const result = parsed?.final_verdict || parsed?.verdict || content;

        // Ensure we return a string, not an object
        if (typeof result === 'object') {
            return JSON.stringify(result); // Flatten object to string
        }
        return String(result);
    } catch (e) {
        // Try stripping markdown code blocks if present
        if (content.trim().startsWith("```")) {
            const clean = content.replace(/^```json\s*/, "").replace(/^```\s*/, "").replace(/\s*```$/, "");
            try {
                const parsed = JSON.parse(clean);
                const result = parsed?.final_verdict || parsed?.verdict || clean;
                if (typeof result === 'object') {
                    return JSON.stringify(result);
                }
                return String(result);
            } catch (ignored) {
                return content;
            }
        }
        return content;
    }
};

export default function HistoryPage() {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [history, setHistory] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editValue, setEditValue] = useState('');
    const [user, setUser] = useState<{ id: string } | null>(null);
    const [isSidebarOpen, setSidebarOpen] = useState(false);
    const router = useRouter();

    useEffect(() => {
        supabase.auth.getUser().then(({ data: { user } }) => {
            if (user) {
                setUser(user);
            } else {
                // Allow anonymous access
                setUser({ id: 'anon_user' } as any);
            }
        });
    }, []);

    useEffect(() => {
        if (!user) return;

        const fetchHistory = async () => {
            try {
                // If ID is anon_user, fetching history might return shared history. 
                // This is consistent with current app behavior.
                const res = await fetch(`/api/history?userId=${user.id}`);
                if (res.ok) {
                    const data = await res.json();
                    setHistory(data);
                }
            } catch (error) {
                console.error("Failed to load history", error);
            } finally {
                setLoading(false);
            }
        };

        fetchHistory();
    }, [user]);

    const handleDelete = async (id: string) => {
        if (!user || !confirm("Are you sure you want to delete this record?")) return;

        try {
            const res = await fetch(`/api/history?userId=${user.id}&id=${id}`, {
                method: 'DELETE'
            });

            if (res.ok) {
                setHistory(prev => prev.filter(item => item.id !== id));
            }
        } catch (error) {
            console.error("Failed to delete", error);
        }
    };

    const startEditing = (item: { id: string, prompt: string }) => {
        setEditingId(item.id);
        setEditValue(item.prompt);
    };

    const cancelEditing = () => {
        setEditingId(null);
        setEditValue('');
    };

    const saveEdit = async (id: string) => {
        if (!user || !editValue.trim()) return;

        // Optimistic update
        const originalHistory = [...history];
        setHistory(prev => prev.map(item => item.id === id ? { ...item, prompt: editValue } : item));
        setEditingId(null);

        try {
            const res = await fetch('/api/history', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId: user.id, id, prompt: editValue })
            });

            if (!res.ok) {
                // Revert on failure
                setHistory(originalHistory);
                alert("Failed to update.");
            }
        } catch (error) {
            console.error("Failed to update", error);
            setHistory(originalHistory);
        }
    };

    const filteredHistory = history.filter(item =>
        item.prompt.toLowerCase().includes(searchTerm.toLowerCase()) ||
        safeParseVerdict(item.verdict).toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleNewChat = () => {
        router.push('/');
    };

    return (
        <div className="flex min-h-screen bg-background text-foreground font-sans overflow-hidden">
            {/* Sidebar */}
            <Sidebar
                userId={user?.id || ''}
                onSelectHistory={(item) => {
                    // In history page, maybe just navigate or show details? 
                    // For now, let's redirect to home to view it as "active" chat or similar.
                    // But Home page doesn't support URL param ID loading easily yet without refactor.
                    // So let's just do nothing or maybe expand? 
                    // Actually, user wants "see all chat history".
                    // Ideally, clicking one should view it. For now, let's just make the list the main view.
                    router.push('/');
                }}
                onNewChat={handleNewChat}
                isOpen={isSidebarOpen}
                setIsOpen={setSidebarOpen}
            />

            <div className="flex-1 flex flex-col h-screen relative w-full transition-all duration-300">
                <Header />

                <main className="flex-1 overflow-y-auto w-full">
                    <div className="container mx-auto px-4 pt-24 pb-32 max-w-4xl">
                        <h1 className="text-3xl font-bold mb-8 bg-clip-text text-transparent bg-gradient-to-r from-primary to-purple-500">
                            Petition History
                        </h1>

                        {/* Search Bar */}
                        <div className="mb-6 relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <input
                                type="text"
                                placeholder="Search petitions..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full bg-card border border-border rounded-xl pl-10 pr-4 py-3 outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                            />
                        </div>

                        <div className="space-y-4">
                            {loading ? (
                                Array(5).fill(0).map((_, i) => (
                                    <div key={i} className="flex items-center space-x-4 p-4 border rounded-xl bg-card/50">
                                        <Skeleton className="h-12 w-12 rounded-full" />
                                        <div className="space-y-2 flex-1">
                                            <Skeleton className="h-4 w-[250px]" />
                                            <Skeleton className="h-4 w-[200px]" />
                                        </div>
                                    </div>
                                ))
                            ) : history.length === 0 ? (
                                <div className="text-center py-20 text-muted-foreground">
                                    No past petitions found. The archives are empty.
                                </div>
                            ) : filteredHistory.length === 0 ? (
                                <div className="text-center py-20 text-muted-foreground">
                                    No matching petitions found.
                                </div>
                            ) : (
                                filteredHistory.map((item) => (
                                    <div key={item.id} className="group relative bg-card border border-border/50 hover:border-primary/50 transition-all rounded-xl p-5 shadow-sm hover:shadow-md">

                                        <div className="flex justify-between items-start gap-4">
                                            <div className="flex items-start gap-4 flex-1">
                                                <div className={cn(
                                                    "w-10 h-10 rounded-full flex items-center justify-center shrink-0",
                                                    "bg-primary/10 text-primary"
                                                )}>
                                                    <MessageSquare className="w-5 h-5" />
                                                </div>

                                                <div className="space-y-1 w-full">
                                                    {editingId === item.id ? (
                                                        <div className="flex items-center gap-2">
                                                            <input
                                                                type="text"
                                                                value={editValue}
                                                                onChange={(e) => setEditValue(e.target.value)}
                                                                className="flex-1 bg-background border border-primary/50 rounded-lg px-2 py-1 text-sm outline-none"
                                                                autoFocus
                                                            />
                                                            <button onClick={() => saveEdit(item.id)} className="p-1 text-green-500 hover:bg-green-500/10 rounded">
                                                                <Check className="w-4 h-4" />
                                                            </button>
                                                            <button onClick={cancelEditing} className="p-1 text-red-500 hover:bg-red-500/10 rounded">
                                                                <X className="w-4 h-4" />
                                                            </button>
                                                        </div>
                                                    ) : (
                                                        <h3 className="font-semibold text-lg line-clamp-1">{item.prompt}</h3>
                                                    )}

                                                    <p className="text-sm text-muted-foreground line-clamp-2">
                                                        {safeParseVerdict(item.verdict)}
                                                    </p>

                                                    <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground/70 font-medium uppercase tracking-wide">
                                                        <span className="flex items-center gap-1">
                                                            <Calendar className="w-3 h-3" />
                                                            {new Date(item.created_at).toLocaleDateString()}
                                                        </span>
                                                        <span>•</span>
                                                        <span>{new Date(item.created_at).toLocaleTimeString()}</span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button
                                                    onClick={() => startEditing(item)}
                                                    className="p-2 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"
                                                    title="Edit Title"
                                                >
                                                    <Edit2 className="w-5 h-5" />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(item.id)}
                                                    className="p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
                                                    title="Delete Record"
                                                >
                                                    <Trash2 className="w-5 h-5" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}
