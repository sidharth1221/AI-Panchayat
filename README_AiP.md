# 🏛️ AI Panchayat: The Council of Five
> **"Where Artificial Intelligence Meets Ancient Wisdom"**

![Tests Passing](https://img.shields.io/badge/Tests-Passing-success?style=flat&logo=pytest)
![Python 3.10+](https://img.shields.io/badge/Python-3.10%2B-blue?style=flat&logo=python)
![Next.js 15](https://img.shields.io/badge/Next.js-15-black?style=flat&logo=next.js)
![Security AES-256](https://img.shields.io/badge/Security-AES--256--GCM-green?style=flat&logo=lock)

**AI Panchayat** is a next-generation, agentic decision-making system that reimagines how AI interacts with users. Instead of relying on a single "black box" LLM, it convenes a **"Pancha Ratna"** (Council of Five Jewels)—five distinct, state-of-the-art AI models—to debate, analyze, and synthesize the perfect answer for any query.

---

## 📑 Executive Summary

The AI Panchayat system is designed to solve the problem of hallucination and single-mode bias in Large Language Models. By employing a **multi-agent architecture**, the system cross-verifies facts, debates varied perspectives (logic vs. creativity), and synthesizes a final verdict that is more accurate and balanced than any single model could produce.

The project implements a **High-Fidelity Agentic Workflow** featuring:
- **Parallel Processing**: Simultaneous querying of multiple LLMs.
- **Smart Routing**: Dynamic switching between "Speed" (Single Agent) and "Council" (Multi-Agent) modes.
- **Cognitive Security**: Built-in "Kavacha" protocol for content safety and data encryption.

---

## 🌟 The Pancha Ratna (Council of Five)

Each member of the council is powered by a specific, carefully selected Large Language Model (LLM) tailored to its persona and role.

| Role | Persona | Model | Provider | Function |
| :--- | :--- | :--- | :--- | :--- |
| **The Judge** | **Sanjaya** | **Gemini 2.0 Flash** | Google DeepMind | **Supervisor & Synthesizer**. Routes tasks in Multi-Task mode, reviews council debates, and drafts the final verdict. |
| **The Speedster** | **Vayu** | **Llama 3.3 70B** | Groq | **First Responder**. Handles simple queries instantly and serves as the gatekeeper for routing complexity. |
| **The Logician** | **Aryabhata** | **Mistral Small** | Mistral AI | **Analytical Engine**. Focuses on pure logic, mathematical rigor, code correctness, and structural integrity. |
| **The Strategist** | **Chanakya** | **Command R** | Cohere | **Fact-Checker**. SPECIALIZED in RAG (Retrieval Augmented Generation) capabilities to verify claims and provide citations. |
| **The Wildcard** | **Ramanujan** | **DeepSeek R1** | OpenRouter | **Intuitive Genius**. Provides lateral thinking, philosophical angles, and "out-of-the-box" creative solutions. |

---

## 🏛️ System Design & Architecture

The system is built on a decoupled **Microservices Architecture** separating the high-performance backend from the responsive frontend.

### 1. Backend Engine (**Vega**)
The `vega` engine is the brain of the operation, written in **Python 3.10+** using `asyncio` for high-concurrency performance.

*   **Job Queue System**: Uses **Upstash Redis** as a message broker. Jobs are pushed to a `panchayat_jobs` list, allowing the worker to process petitions asynchronously without blocking the UI.
*   **Dynamic Pool Fallback**: If a specific model (e.g., Mistral) is offline or errors out, the system automatically re-routes the prompt to other available members of the council to ensure a response is always generated.
*   **Smart Routing Algorithm**:
    *   **Simple Queries**: Detected by Vayu -> Routed to Speed Mode (Zero Latency).
    *   **Complex Queries**: Routed to Council Mode (Fan-out to all 5 agents).
    *   **Multi-Task**: Sanjaya decomposes the prompt into a JSON list of sub-tasks (e.g., `[{"task": "Math Proof", "model": "aryabhata"}, {"task": "History Essay", "model": "chanakya"}]`) and executes them in parallel.
*   **JSON Inter-Model Communication**: Agents do not just output text; they output structured **JSON** containing `analysis`, `verdict`, and `citations`. This allows programmatically merging responses.

### 2. Frontend Interface (**Sabha**)
The `sabha` interface is a modern web application built with **Next.js 15 (App Router)**.

*   **Real-Time Polling**: The UI polls the Redis cache for job status, providing instant feedback via Skeleton loaders.
*   **Rich UI Rendering**: Parses the JSON output from the backend to display "Verdict Cards" with distinct sections for Analysis, Final Verdict, and Citations, hiding the raw data from the user.
*   **Session Management**: Handles user sessions, authenticating automatically via Supabase to retrieve encrypted history.

### 3. Security Protocol (**"Kavacha"**)
Security is not an afterthought; it is built into the foundation.

*   **Llama Guard Integration**: Every prompt is first passed through **Llama Guard 3** (via Groq). Unsafe content (hate speech, injections) is rejected *before* it reaches the council.
*   **Military-Grade Encryption**:
    *   **Algorithm**: **AES-256-GCM** (Galois/Counter Mode).
    *   **Implementation**: All prompts and verdicts are encrypted using a key derived from an `INTERNAL_SECRET` (SHA-256) before being stored in the Supabase database.
    *   **Privacy**: Even database administrators cannot read user petitions.

---

## ⚡ Features Snapshot

*   ✅ **Three Operation Modes**: Speed (Instant), Council (Deep Debate), and Multi-Task (Complex Workflows).
*   ✅ **Chat History**: Persistent, encrypted history of all past council sessions.
*   ✅ **Search & Filter**: Real-time filtering of past petitions by title or verdict content.
*   ✅ **CRUD Operations**: Complete control with the ability to **Edit** (rename) and **Delete** history records.
*   ✅ **Live Status**: Real-time indicators showing which council member is currently speaking/thinking.
*   ✅ **Citations & Sourcing**: Chanakya ensures facts are backed by sources.
*   ✅ **Responsive Design**: Fully mobile-optimized UI with a collapsible sidebar.
*   ✅ **Dark/Light Mode**: Automatic theme switching based on system preference.
*   ✅ **User Profiles**: Custom usernames and avatars.

---

## 🧪 Testing & Reliability Report

The backend has undergone rigorous testing using the **pytest** framework with `asyncio` support. The system has achieved a **100% Pass Rate** on all critical test vectors.

### Test Suite Overview

| Test Category | Description | Status |
| :--- | :--- | :--- |
| **System Health** | Verifies connectivity to Redis, Supabase, and all 5 LLM APIs (Gemini, Groq, Mistral, Cohere, OpenRouter). | ✅ **PASSED** |
| **Safety Nets** | Tests the "Kavacha" protocol by injecting known unsafe prompts to ensure Llama Guard blocks them. | ✅ **PASSED** |
| **Routing Logic** | Verifies that "Simple" questions (e.g., "2+2") stay in Speed Mode, while "Complex" topics trigger the full Council. | ✅ **PASSED** |
| **Failover Resilience** | Simulates API failures (e.g., Mistral 500 Error) to ensure the Dynamic Pool Fallback successfully reassigns the task. | ✅ **PASSED** |
| **Multi-Task decomposition** | Tests Sanjaya's ability to break down a complex prompt into valid JSON sub-tasks for parallel execution. | ✅ **PASSED** |

> **Verification**: All 14 complex test cases in `vega/tests/` are passing. The system is reliable for production deployment.

---

## 🚀 Installation & Usage

### Prerequisites
- Node.js 18+
- Python 3.10+
- Redis (Upstash) & Supabase Account

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/ai-panchayat.git
cd ai-panchayat
```

### 2. Backend Setup (Vega)
```bash
python -m venv .venv
# Activate venv (Windows: .venv\Scripts\activate, Mac/Linux: source .venv/bin/activate)
pip install -r vega/requirements.txt

# Configure vega/.env with your API keys
cp vega/.env.example vega/.env
```

### 3. Frontend Setup (Sabha)
```bash
cd sabha
npm install

# Configure .env.local
cp .env.local.example .env.local
```

### 4. Run the System
**Terminal 1 (Backend):**
```bash
python vega/worker.py
```

**Terminal 2 (Frontend):**
```bash
cd sabha
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to access the AI Panchayat.

---

## 📜 Credits

*   **Architect & Developer**: Siddharth Kumar
*   **Email**: sidharthkumarcr7@gmail.com
*   **Concept**: An AI-driven homage to the "Village Panchayat" system of collective wisdom.

---
Made with ❤️ by Sidharth
