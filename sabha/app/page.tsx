'use client';

import { useState, useEffect, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import { Header } from '@/components/header';
import { PetitionInput } from '@/components/petition-input';
import { ChatMessage } from '@/components/chat-message';
import { Loader2, Sparkles } from 'lucide-react';

interface Verdict {
  id: string;
  job_id: string;
  prompt: string; // Decrypted prompt
  verdict: string; // Decrypted verdict
  vayu_vote: string;
  aryabhata_vote: string;
  chanakya_vote: string;
  ramanujan_vote: string;
  sanjaya_vote: string;
  created_at: string;
  mode?: "speed" | "council" | "multitask";
}

interface Message {
  id: string;
  sender: string;
  role: string;
  content: string;
  color: 'red' | 'green' | 'blue' | 'yellow' | 'purple' | 'gray';
  isUser: boolean;
  timestamp: string;
}

import { Sidebar } from '@/components/sidebar';
import { Skeleton } from '@/components/ui/skeleton';

export default function Home() {
  const [jobId, setJobId] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'submitting' | 'processing' | 'completed' | 'error'>('idle');
  const [messages, setMessages] = useState<Message[]>([]);
  const [user, setUser] = useState<{ id: string } | null>(null);
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user);
    });
  }, []);

  const createMessagesFromVerdict = (v: Verdict): Message[] => {
    const newMessages: Message[] = [];

    // 2. Council Messages
    const isCouncil = v.vayu_vote && !v.vayu_vote.includes("Skipped");

    if (isCouncil) {
      if (v.vayu_vote) newMessages.push({ id: `${v.id}-vayu`, sender: "Vayu", role: "The Speedster", content: v.vayu_vote, color: "green", isUser: false, timestamp: v.created_at });
      if (v.aryabhata_vote) newMessages.push({ id: `${v.id}-arya`, sender: "Aryabhata", role: "The Logician", content: v.aryabhata_vote, color: "blue", isUser: false, timestamp: v.created_at });
      if (v.chanakya_vote) newMessages.push({ id: `${v.id}-chan`, sender: "Chanakya", role: "The Strategist", content: v.chanakya_vote, color: "yellow", isUser: false, timestamp: v.created_at });
      if (v.ramanujan_vote) newMessages.push({ id: `${v.id}-rama`, sender: "Ramanujan", role: "The Wildcard", content: v.ramanujan_vote, color: "purple", isUser: false, timestamp: v.created_at });
    } else if (v.vayu_vote && !v.vayu_vote.includes("Skipped")) {
      // Speed Mode logic
      // If vayu has content, it's speed mode usually, but check if we want to show it as "Vayu" or "Verdict"
      // Actually speed mode sets 'verdict' to vayu_response directly in worker.py complexity check.
      // So usually we just rely on 'Verdict' (Sanjaya role here, but maybe we should name it Vayu if speed?)
      // Current worker logic: verdict = vayu_response. So it appears as Sanjaya/Judge message effectively.
    }

    // 3. Sanjaya / Final Verdict (Matches Worker Logic)
    const finalContent = v.verdict;
    // Note: parsed in component now, so we pass raw string mostly, but we can pre-parse to extracting dissenting opinion if we wanted to split messages.
    // But ChatMessage component handles JSON parsing now! So just pass raw v.verdict.

    // However, for Council messages above, they might also be JSON?
    // worker.py: vayu_response = await vayu.generate... (returns JSON string)
    // So yes, council messages are also JSON strings. ChatMessage will handle them.

    newMessages.push({
      id: `${v.id}-sanjaya`,
      sender: "Sanjaya", // Or "AI Panchayat" for final
      role: "The Judge",
      content: finalContent,
      color: "red",
      isUser: false,
      timestamp: v.created_at
    });

    return newMessages;
  };

  const loadHistoryItem = (v: Verdict) => {
    let allMessages: Message[] = [];

    // User Message
    allMessages.push({
      id: `${v.id}-user`,
      sender: "User",
      role: "Petitioner",
      content: v.prompt, // Decrypted prompt
      color: "gray",
      isUser: true,
      timestamp: v.created_at
    });

    // Council/Verdict Messages
    allMessages = [...allMessages, ...createMessagesFromVerdict(v)];

    setMessages(allMessages);
    setStatus('completed');
    setJobId(v.job_id); // To stop any current polling if any, though we should probably clear polling interval on switch
  };

  const handleNewChat = () => {
    setMessages([]);
    setJobId(null);
    setStatus('idle');
  };

  // Poll for results
  useEffect(() => {
    if (status === 'processing' && jobId) {
      const interval = setInterval(async () => {
        try {
          const res = await fetch(`/api/verdict/${jobId}`);
          if (res.ok) {
            const data = await res.json();
            if (data && data.verdict) {
              // Append new messages directly
              const newMsgs = createMessagesFromVerdict(data);
              setMessages(prev => {
                const uniqueNew = newMsgs.filter(newMsg => !prev.some(p => p.id === newMsg.id));
                return [...prev, ...uniqueNew];
              });

              setStatus('completed');
              clearInterval(interval);
            }
          }
        } catch (e) {
          console.error("Polling error", e);
        }
      }, 2000);

      return () => clearInterval(interval);
    }
  }, [status, jobId]);

  // Auto-scroll to bottom when content changes
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, status]);

  const handleSubmit = async (text: string, image: File | null, mode: "speed" | "council" | "multitask") => {
    setStatus('submitting');
    const newJobId = crypto.randomUUID();
    setJobId(newJobId);

    // Optimistic UI: Add user message immediately
    const tempMsg: Message = {
      id: `${newJobId}-user`,
      sender: "User",
      role: "Petitioner",
      content: text,
      color: "gray",
      isUser: true,
      timestamp: new Date().toISOString()
    };

    // Persistence: Append to existing messages
    setMessages(prev => [...prev, tempMsg]);

    try {
      const imageUrl = null;
      // TODO: Image upload logic

      const res = await fetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: newJobId,
          prompt: text,
          image_url: imageUrl,
          user_id: user?.id || 'anon_user',
          mode: mode,
          history: messages.slice(-10).map(m => ({
            role: m.role === 'Petitioner' ? 'User' : 'Assistant', // Simplify roles for backend
            content: m.content
          }))
        }),
      });

      if (!res.ok) throw new Error('Submission failed');

      setStatus('processing');
    } catch (err) {
      console.error(err);
      setStatus('error');
    }
  };

  return (
    <div className="flex min-h-screen bg-background text-foreground font-sans overflow-hidden">

      {/* Sidebar */}
      <Sidebar
        userId={user?.id || 'anon_user'}
        onSelectHistory={loadHistoryItem}
        onNewChat={handleNewChat}
        isOpen={isSidebarOpen}
        setIsOpen={setSidebarOpen}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-screen relative w-full transition-all duration-300">
        <Header />

        <main className="flex-1 overflow-y-auto w-full">
          <div className="container mx-auto px-4 pt-24 pb-32 max-w-3xl min-h-full flex flex-col">

            {/* Hero / Empty State */}
            {messages.length === 0 && status === 'idle' && (
              <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6 animate-in fade-in zoom-in duration-500">
                <div className="w-20 h-20 bg-gradient-to-br from-primary to-secondary rounded-2xl flex items-center justify-center shadow-2xl shadow-primary/20">
                  <Sparkles className="w-10 h-10 text-white" />
                </div>
                <h1 className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary via-purple-500 to-secondary">
                  AI Panchayat
                </h1>
                <p className="text-lg text-muted-foreground max-w-md">
                  The Council of Five is ready. Submit your petition for a sovereign consensus.
                </p>
              </div>
            )}

            {/* Chat Messages */}
            <div className="space-y-6 flex-1">
              {messages.map((msg) => (
                <ChatMessage key={msg.id} {...msg} />
              ))}
            </div>

            {/* Processing State */}
            {/* Processing State */}
            {(status === 'submitting' || status === 'processing') && (
              <div className="flex gap-4 animate-in fade-in slide-in-from-bottom-5 duration-500 max-w-[85%] self-start">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center shadow-sm flex-shrink-0 border border-primary/10">
                  <Loader2 className="w-6 h-6 text-primary animate-spin" />
                </div>
                <div className="p-4 rounded-2xl bg-card border border-border/50 shadow-sm w-full max-w-md space-y-3">
                  <div className="flex items-center gap-2">
                    <Skeleton className="h-4 w-32 bg-primary/10" />
                  </div>
                  <Skeleton className="h-3 w-full bg-muted/30" />
                  <Skeleton className="h-3 w-5/6 bg-muted/30" />
                  <Skeleton className="h-3 w-4/6 bg-muted/30" />
                </div>
              </div>
            )}

            {status === 'error' && (
              <div className="p-4 rounded-lg bg-destructive/10 text-destructive border border-destructive/20 text-center mt-4">
                Something went wrong. Please try again.
              </div>
            )}

            <div ref={scrollRef} className="h-4" />
          </div>
        </main>

        <PetitionInput onSubmit={handleSubmit} isLoading={status === 'submitting' || status === 'processing'} />
      </div>
    </div>
  );
}
