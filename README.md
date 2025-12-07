# 🏛️ AI Panchayat: The Council of Five

> **"Where Artificial Intelligence Meets Ancient Wisdom"**

**AI Panchayat** is a next-generation, agentic decision-making system that reimagines how AI interacts with users. Instead of a single "black box" LLM, it convenes a **"Pancha Ratna"** (Council of Five Jewels)—five distinct, state-of-the-art AI models—to debate, analyze, and synthesize the perfect answer for any query.

![AI Panchayat UI](https://via.placeholder.com/800x400?text=AI+Panchayat+Dashboard)

---

## 🌟 The Pancha Ratna (Council of Five)

Each member of the council is powered by a specific, carefully selected Large Language Model (LLM) tailored to its persona and role.

| Role | Persona | Model | Provider | Function |
| :--- | :--- | :--- | :--- | :--- |
| **The Judge** | **Sanjaya** | **Gemini 2.0 Flash** | Google DeepMind | The Master Synthesizer & Supervisor. Routes tasks, synthesizes verdicts, and ensures consensus. |
| **The Speedster** | **Vayu** | **Llama 3.3 70B** | Groq | The First Responder. Handles simple queries and acts as the "Speed" mode engine. |
| **The Logician** | **Aryabhata** | **Mistral Small** | Mistral AI | The Analyst. Focuses on pure logic, mathematical rigor, code correctness, and structural integrity. |
| **The Strategist** | **Chanakya** | **Command R** | Cohere | The Fact-Checker. Verifies claims, provides citations, and ensures historical and strategic accuracy. |
| **The Wildcard** | **Ramanujan** | **DeepSeek R1** | OpenRouter | The Intuitive Genius. Provides creative, out-of-the-box solutions and lateral thinking. |

---

## ⚡ Modes of Operation

AI Panchayat offers three distinct modes to suit different needs:

### 1. 🚀 Speed Mode (Vayu)
**For instant answers.** 
- **Engine**: Vayu (Llama 3.3).
- **Latency**: Near-zero.
- **Workflow**: Direct, single-shot response. Ideal for quick facts, definitions, or casual chat.

### 2. 🏛️ Council Mode (Full Debate)
**For deep, nuanced questions.**
- **Engine**: Full Council (All 5 Models).
- **Workflow**: 
    1. **Debate**: Vayu, Aryabhata, Chanakya, and Ramanujan analyze the prompt independently.
    2. **Consensus**: Sanjaya reviews all perspectives, resolves conflicts, and synthesizes a final verdict.
    3. **Output**: A comprehensive answer with analysis and citations.

### 3. 🔀 Multi-Task Debate (New!)
**For complex, multi-faceted requests.**
- **Engine**: Sanjaya (Supervisor) + Specialized Agents.
- **Workflow**:
    1. **Planning**: Sanjaya breaks down a complex user request (e.g., "Write a math proof and a history essay") into distinct sub-tasks.
    2. **Distribution**: Tasks are routed to the specialist best suited for them (Math -> Aryabhata, History -> Chanakya).
    3. **Parallel Execution**: Agents work simultaneously for maximum efficiency.
    4. **Synthesis**: Sanjaya combines the results into a unified, coherent response.

---

## 🧠 Intelligent Architecture

### 1. Smart Routing & Supervision
Why use a hammer for a needle?
- **Vayu Gatekeeper**: Classifies efficient routing (Speed vs. Complex).
- **Sanjaya Supervisor**: In Multi-Task mode, acts as an intelligent router, understanding the semantic intent of tasks to assign them correctly.

### 2. JSON Inter-Model Communication
The models communicate in structured data, not just text.
- **Structured Thought**: Agents output `analysis`, `verdict`, and `citations` in strict JSON.
- **Frontend Interpolation**: The **Sabha** UI parses this JSON to render beautiful, styled cards for "Verdict" and "Analysis," hiding the raw code from the user for a premium experience.

### 3. "Kavacha" Security Protocol
Safety and privacy are foundational.
- **Llama Guard**: Inputs are screened for safety before processing.
- **Encryption**: All prompts and verdicts are encrypted (AES-256-GCM) at rest in the Supabase database. Only the authenticated user can decrypt their history.

### 4. Interactive Session Management
- **Smart History**: Active chats retain context, while "New Chat" instantly clears memory for a fresh start.
- **Isolate & Logout**: Secure session handling with instant context clearing and safe logout redirection.
- **Premium UI**: Skeleton loaders provide immediate visual feedback during data fetching and AI deliberation.

### 5. Live UI & History
- **Real-time Updates**: Watch the council deliberate with live status indicators.
- **History Sidebar**: Browse your past petitions and verdicts.
- **Responsive Design**: Fully responsive UI with mobile-friendly sidebar and navigation.

### 6. 👤 User Personalization
- **Custom Profile**: Set your preferred Username/Display Name.
- **Theme Control**: Toggle between Dark, Light, or System themes.
- **Settings Page**: Dedicated dashboard to manage profile and preferences.

---

## 🛠️ Technical Stack

### Frontend (**Sabha**)
- **Framework**: Next.js 15 (App Router)
- **Styling**: Tailwind CSS + Shadcn UI
- **Components**: Sidebar, Formatted Verdict Cards, Mode Selector.

### Backend (**Vega**)
- **Language**: Python 3.10+
- **Core**: `asyncio` for parallel model execution.
- **Coordination**: Upstash Redis (Job Queue).
- **Storage**: Supabase (PostgreSQL).

---

## 🚀 Installation & Usage

### Prerequisites
- Node.js 18+
- Python 3.10+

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

*Built with ❤️ by **Siddharth Kumar***
