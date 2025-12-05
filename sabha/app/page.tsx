'use client';

import { useState, useEffect, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import { Header } from '@/components/header';
import { PetitionInput } from '@/components/petition-input';
import { VerdictCard } from '@/components/verdict-card';
import { ThinkingAccordion } from '@/components/thinking-accordion';
import { HistorySidebar } from '@/components/history-sidebar';
import { Loader2, Sparkles } from 'lucide-react';

interface Verdict {
  id: string;
  job_id: string;
  verdict: string;
  vayu_vote: string;
  aryabhata_vote: string;
  chanakya_vote: string;
  ramanujan_vote: string;
  sanjaya_vote: string;
  created_at: string;
}

export default function Home() {
  const [jobId, setJobId] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'submitting' | 'processing' | 'completed' | 'error'>('idle');
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [user, setUser] = useState<{ id: string } | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => setUser(user));
  }, []);

  // Poll for results
  useEffect(() => {
    if (status === 'processing' && jobId) {
      const interval = setInterval(async () => {
        try {
          const res = await fetch(`/api/verdict/${jobId}`);
          if (res.ok) {
            const data = await res.json();
            if (data && data.verdict) {
              setVerdict(data);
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
  }, [status, verdict]);

  const handleSubmit = async (text: string, image: File | null) => {
    setStatus('submitting');
    const newJobId = crypto.randomUUID();
    setJobId(newJobId);
    setVerdict(null); // Clear previous

    try {
      // TODO: Handle Image Upload to Cloudinary here if image exists
      const imageUrl = null;
      if (image) {
        // Placeholder for now
        console.log("Image upload not implemented yet");
      }

      const res = await fetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: newJobId,
          prompt: text,
          image_url: imageUrl,
          user_id: user?.id || 'anon_user'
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
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans">
      <HistorySidebar onSelectVerdict={(v: Verdict) => {
        setVerdict(v);
        setStatus('completed');
        setJobId(v.job_id);
      }} />
      <Header />

      <main className="flex-1 container mx-auto px-4 pt-24 pb-32 max-w-3xl">
        {/* Hero / Empty State */}
        {status === 'idle' && !verdict && (
          <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-6 animate-in fade-in zoom-in duration-500">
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

        {/* Processing State */}
        {(status === 'submitting' || status === 'processing') && (
          <div className="flex flex-col items-center justify-center py-20 space-y-6 animate-pulse">
            <Loader2 className="w-12 h-12 text-primary animate-spin" />
            <div className="text-center space-y-2">
              <h3 className="text-xl font-medium">The Council is Deliberating...</h3>
              <p className="text-sm text-muted-foreground">Consulting Vayu, Aryabhata, Chanakya, and Ramanujan.</p>
            </div>
          </div>
        )}

        {/* Results */}
        {status === 'completed' && verdict && (
          <div className="space-y-8">
            {/* Thinking Process */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider ml-1">Council Perspectives</h3>
              <div className="grid gap-3">
                <ThinkingAccordion
                  modelName="Vayu"
                  role="The Speedster"
                  content={verdict.vayu_vote}
                  color="green"
                />
                <ThinkingAccordion
                  modelName="Aryabhata"
                  role="The Logician"
                  content={verdict.aryabhata_vote}
                  color="blue"
                />
                <ThinkingAccordion
                  modelName="Chanakya"
                  role="The Strategist"
                  content={verdict.chanakya_vote}
                  color="yellow"
                />
                <ThinkingAccordion
                  modelName="Ramanujan"
                  role="The Wildcard"
                  content={verdict.ramanujan_vote}
                  color="purple"
                />
                {verdict.sanjaya_vote && (
                  <ThinkingAccordion
                    modelName="Sanjaya"
                    role="Initial Analysis"
                    content={verdict.sanjaya_vote}
                    color="red"
                  />
                )}
              </div>
            </div>

            {/* Final Verdict */}
            <VerdictCard
              verdict={verdict.verdict}
              timestamp={new Date(verdict.created_at).toLocaleString()}
            />

            <div ref={scrollRef} />
          </div>
        )}

        {status === 'error' && (
          <div className="p-4 rounded-lg bg-destructive/10 text-destructive border border-destructive/20 text-center">
            Something went wrong. Please try again.
          </div>
        )}
      </main>

      <PetitionInput onSubmit={handleSubmit} isLoading={status === 'submitting' || status === 'processing'} />
    </div>
  );
}
