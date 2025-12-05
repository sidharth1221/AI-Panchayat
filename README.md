# 🏛️ AI Panchayat: The Council of Five

> **"Where Artificial Intelligence Meets Ancient Wisdom"**

**AI Panchayat** is a next-generation, agentic decision-making system that reimagines how AI interacts with users. Instead of a single "black box" LLM, it convenes a **"Pancha Ratna"** (Council of Five Jewels)—five distinct, state-of-the-art AI models—to debate, analyze, and synthesize the perfect answer for any query.

![AI Panchayat UI](https://via.placeholder.com/800x400?text=AI+Panchayat+Dashboard)

---

## 🌟 The Pancha Ratna (Council of Five)

Each member of the council is powered by a specific, carefully selected Large Language Model (LLM) tailored to its persona and role.

| Role | Persona | Model | Provider | Function |
| :--- | :--- | :--- | :--- | :--- |
| **The Judge** | **Sanjaya** | **Gemini 2.5 Flash** | Google DeepMind | The Master Synthesizer. Reviews all arguments, identifies the truth, and delivers the final verdict. |
| **The Speedster** | **Vayu** | **Llama 3.3 70B** | Groq | The First Responder. Handles simple queries instantly and routes complex ones to the full council. |
| **The Logician** | **Aryabhata** | **Mistral Small** | Mistral AI | The Analyst. Focuses on pure logic, mathematical rigor, code correctness, and structural integrity. |
| **The Strategist** | **Chanakya** | **Command R** | Cohere | The Fact-Checker. Verifies claims, provides citations, and ensures historical and strategic accuracy. |
| **The Wildcard** | **Ramanujan** | **DeepSeek R1** | OpenRouter | The Intuitive Genius. Provides creative, out-of-the-box solutions and lateral thinking. |

---

## 🧠 Intelligent Architecture

### 1. Smart Routing (The "Vayu" Layer)
Efficiency is key. Not every "Hello" needs a 5-model debate.
- **The Gatekeeper**: Every user query is first analyzed by **Vayu** (Llama 3.3).
- **Classification**: Vayu determines if the query is **SIMPLE** (e.g., "What is 2+2?", "Hi") or **COMPLEX** (e.g., "Analyze the geopolitical impact of...").
- **Fast Track**: Simple queries are answered instantly by Sanjaya alone, bypassing the council for near-zero latency.
- **Council Session**: Complex queries trigger the full **Pancha Ratna** workflow, where all 5 models engage.

### 2. JSON Inter-Model Communication
The models in AI Panchayat don't just "chat" in English; they exchange structured data.
- **Structured Thought**: Vayu, Aryabhata, Chanakya, and Ramanujan are instructed to output their findings in strict **JSON** format:
  ```json
  {
    "analysis": "Detailed reasoning...",
    "verdict": "Specific conclusion..."
  }
  ```
- **Synthesis**: **Sanjaya** consumes these structured inputs to weigh the evidence scientifically before rendering a final verdict.
- **UI Visualization**: The frontend parses this JSON to display "Analysis" and "Verdict" sections distinctly, giving users insight into the AI's thought process.

### 3. "Kavacha" Security Protocol
Safety and privacy are foundational, not afterthoughts.
- **Llama Guard 3.3**: Every input is screened by a dedicated safety model (running on Llama 3.3 70B) to block harmful, illegal, or unethical content before it reaches the council.
- **AES-256-GCM Encryption**: 
    - All sensitive data (prompts, verdicts, model votes) is **encrypted** before being stored in the Supabase database.
    - We use a symmetric key derived from a secret `INTERNAL_SECRET`.
    - Data is decrypted **only** on the server-side API (`/api/verdict`) for the authenticated user, ensuring true privacy.

### 4. Resilient "Unbreakable" Backend
- **Dynamic Pool Fallback**: If a specific model API (e.g., Mistral) goes down, the system doesn't crash. Another capable model from the pool automatically steps in to fill the role.
- **Self-Healing Worker**: The Python worker process is designed to catch, log, and recover from unhandled exceptions, ensuring continuous operation.

---

## 🛠️ Technical Stack

### Frontend (**Sabha**)
- **Framework**: Next.js 15 (App Router)
- **Styling**: Tailwind CSS + Shadcn UI
- **State Management**: React Hooks + Polling
- **Features**: 
    - "Fluid" Input Interface
    - Real-time "Thinking" Accordions
    - Dark/Light Mode & Theming

### Backend (**Vega**)
- **Language**: Python 3.10+
- **Core**: `asyncio` for high-concurrency processing
- **Queue**: Upstash Redis (Serverless)
- **Database**: Supabase (PostgreSQL)
- **Encryption**: `cryptography` library (AES-GCM)

---

## 🚀 Installation & Usage

### Prerequisites
- Node.js 18+
- Python 3.10+
- Git

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/ai-panchayat.git
cd ai-panchayat
```

### 2. Backend Setup (Vega)
```bash
# Create virtual environment
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate

# Install dependencies
pip install -r vega/requirements.txt

# Configure Environment
cp vega/.env.example vega/.env
# Edit vega/.env with your API keys (Gemini, Groq, Mistral, Cohere, OpenRouter, Supabase, Redis)
```

### 3. Frontend Setup (Sabha)
```bash
cd sabha
npm install

# Configure Environment
cp .env.local.example .env.local
# Edit .env.local with Supabase URL/Anon Key and INTERNAL_SECRET
```

### 4. Database Setup
Run the SQL schema provided in `database/schema.sql` in your Supabase SQL Editor to create the necessary tables and RLS policies.

### 5. Run the System
**Terminal 1 (Backend Worker):**
```bash
python vega/worker.py
```

**Terminal 2 (Frontend App):**
```bash
cd sabha
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to access the AI Panchayat.

---

## 📜 License

This project is licensed under the MIT License.

---

*Built with ❤️ by **Siddharth Kumar***
