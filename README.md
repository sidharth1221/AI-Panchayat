# 🏛️ AI Panchayat: The Council of Five

> **"Where Artificial Intelligence Meets Ancient Wisdom"**

**AI Panchayat** is a cutting-edge, multi-model AI decision-making system inspired by the traditional Indian village council. Instead of relying on a single LLM, it convenes a **"Pancha Ratna"** (Council of Five Jewels)—five distinct state-of-the-art AI models—to debate, analyze, and synthesize the perfect answer for any query.

![AI Panchayat UI](https://via.placeholder.com/800x400?text=AI+Panchayat+Dashboard)

## 🌟 Unique Features

### 1. 🧠 The Pancha Ratna (Council of Five)
Each model in the council has a specific persona and role, ensuring a balanced and comprehensive perspective:

| Role | Model | Persona | Function |
| :--- | :--- | :--- | :--- |
| **The Judge** | **Sanjaya** (Gemini 1.5 Pro) | *The All-Seeing* | Synthesizes all viewpoints into a final verdict. |
| **The Speedster** | **Vayu** (Llama 3.3 70B) | *The Swift* | Handles simple queries instantly & routes complex ones. |
| **The Logician** | **Aryabhata** (Mistral Small) | *The Calculator* | Focuses on logic, math, code, and structure. |
| **The Strategist** | **Chanakya** (Cohere Command R) | *The Teacher* | Fact-checks, provides citations, and ensures accuracy. |
| **The Wildcard** | **Ramanujan** (DeepSeek R1) | *The Genius* | Provides creative, out-of-the-box, intuitive solutions. |

### 2. ⚡ Smart Routing System
Not every question needs a debate. The system uses **Vayu** as a high-speed router:
- **Simple Queries** ("Hi", "What is 2+2?"): **Fast Tracked**. Only Sanjaya answers instantly. Zero latency.
- **Complex Queries** ("Analyze the ethics of AI"): **Council Convened**. All 5 models are engaged for a full debate.

### 3. 🗣️ JSON Inter-Model Communication
The models don't just "talk" in English; they "think" in structured data.
- Every council member outputs **JSON** (`{ "analysis": "...", "verdict": "..." }`).
- This allows **Sanjaya** (The Judge) to programmatically parse, weigh, and synthesize their distinct arguments into a final, authoritative verdict.
- The UI renders these "thoughts" in beautiful, collapsible accordions.

### 4. 🛡️ Kavacha Security Protocol
- **Llama Guard Integration**: Every prompt is screened for safety before reaching the council.
- **AES-256-GCM Encryption**: All chat history and verdicts are **encrypted at rest** in the database. Even the database administrator cannot read your chats without the `INTERNAL_SECRET`.

### 5. 🔄 Resilient "Unbreakable" Backend
- **Dynamic Pool Fallback**: If one model fails (e.g., API downtime), the others step in to cover its role.
- **Self-Healing**: The worker process automatically detects and recovers from failures.

---

## 🏗️ Architecture

The system is built as a high-performance **Monorepo**:

- **Frontend (**`sabha/`**)**: 
    - Built with **Next.js 15** (App Router) & **Tailwind CSS**.
    - Features a "Fluid" UI with real-time polling.
    - **Shadcn UI** components for a premium feel.
- **Backend (**`vega/`**)**: 
    - **Python** asynchronous worker engine.
    - Orchestrates the 5 LLM APIs concurrently.
    - Handles encryption and database operations.
- **Database (**`Chitragupta`**)**:
    - **Supabase (PostgreSQL)** for persistent storage.
    - **Upstash Redis** for high-speed job queues and caching.

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- Python 3.10+
- Supabase & Upstash Redis Accounts
- API Keys for: Gemini, Groq, Mistral, Cohere, OpenRouter.

### Installation

1.  **Clone the Repository**
    ```bash
    git clone https://github.com/yourusername/ai-panchayat.git
    cd ai-panchayat
    ```

2.  **Setup Backend (Vega)**
    ```bash
    # Create virtual environment
    python -m venv .venv
    .\.venv\Scripts\activate
    
    # Install dependencies
    pip install -r vega/requirements.txt
    
    # Configure Environment
    cp vega/.env.example vega/.env
    # (Edit vega/.env with your API keys)
    ```

3.  **Setup Frontend (Sabha)**
    ```bash
    cd sabha
    npm install
    
    # Configure Environment
    cp .env.local.example .env.local
    # (Edit .env.local with Supabase keys)
    ```

4.  **Run the System**
    ```bash
    # Terminal 1: Backend Worker
    python vega/worker.py
    
    # Terminal 2: Frontend
    cd sabha
    npm run dev
    ```

---

## 🔒 Security

- **Encryption**: We use `AES-256-GCM` with a derived key from your `INTERNAL_SECRET`.
- **Privacy**: User data is decrypted *only* on the server-side API route (`/api/verdict`) before being sent to the authenticated client.

---

## 📜 License

MIT License. Built with ❤️ by **Siddharth Kumar**.
