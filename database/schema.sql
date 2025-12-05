-- Enable pgvector extension if needed for future semantic search
create extension if not exists vector;

-- Verdicts Table (Chitragupta's Ledger)
create table verdicts (
  id uuid default gen_random_uuid() primary key,
  job_id uuid not null unique,
  user_id text,
  prompt text not null,
  verdict text,
  
  -- Individual Votes
  sanjaya_vote text,
  vayu_vote text,
  aryabhata_vote text,
  chanakya_vote text,
  ramanujan_vote text,
  
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable Row Level Security (RLS)
alter table verdicts enable row level security;

-- Policy: Allow anyone to read verdicts (Public Ledger)
create policy "Public verdicts are viewable by everyone"
  on verdicts for select
  using ( true );

-- Policy: Allow authenticated users (or service role) to insert
create policy "Service role can insert verdicts"
  on verdicts for insert
  with check ( true ); -- In production, restrict to service_role only
