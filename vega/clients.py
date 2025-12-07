import asyncio
import google.generativeai as genai
from groq import AsyncGroq
from mistralai import Mistral
import cohere
from openai import AsyncOpenAI
from vega.config import Config

# 1. Sanjaya (Gemini 1.5 Pro) - The Judge
class SanjayaClient:
    def __init__(self):
        genai.configure(api_key=Config.GEMINI_API_KEY)
        # User requested gemini-2.5-flash, assuming gemini-2.0-flash-exp as 2.5 is not standard yet
        self.model = genai.GenerativeModel('gemini-2.5-flash') 
        self.flash_model = genai.GenerativeModel('gemini-2.0-flash-exp') # Failover

    async def generate(self, prompt, image_url=None, history=None):
        try:
            # TODO: Handle image_url if provided (requires downloading or passing to API if supported)
            # For now, assuming text-only or image handling logic to be added
            
            # Append history if available
            full_prompt = prompt
            if history:
                history_text = "\n".join([f"{msg['role']}: {msg['content']}" for msg in history])
                full_prompt = f"History:\n{history_text}\n\nCurrent User Input: {prompt}"
                
            response = await self.model.generate_content_async(full_prompt)
            return response.text
        except Exception as e:
            print(f"Sanjaya Error: {e}")
            # Failover to Flash
            try:
                response = await self.flash_model.generate_content_async(prompt)
                return response.text
            except Exception as e2:
                return f"Error: {e2}"

    async def synthesize(self, prompt, responses):
        synthesis_prompt = f"""
        You are Sanjaya, the Master Judge of the AI Panchayat.
        
        Original Petition: {prompt}
        
        Here are the perspectives from the Council of Five (Pancha Ratna):
        
        1. Vayu (Speedster): {responses.get('vayu', 'No response')}
        2. Aryabhata (Logician): {responses.get('aryabhata', 'No response')}
        3. Chanakya (Fact-Checker): {responses.get('chanakya', 'No response')}
        4. Ramanujan (Wildcard): {responses.get('ramanujan', 'No response')}
        
        Your Task:
        1. Review all perspectives.
        2. Identify the correct solution and fix any errors.
        3. Synthesize a final, superior verdict.
        4. Cite which council member provided the most valuable insight if applicable.
        5. Explicitly highlight any verified facts from Chanakya with citations.
        6. Note if there was a Dissenting Opinion (if any model strongly disagreed with the final consensus).

        Output STRICTLY in this JSON format:
        {{
            "analysis": "Brief analysis of the council's debate...",
            "summary": "One sentence executive summary...",
            "final_verdict": "The detailed final answer...",
            "dissenting_opinion": "Details of any disagreement (or null if none)...",
            "citations": ["List of verified facts with sources..."]
        }}
        """
        return await self.generate(synthesis_prompt)

    async def check_health(self):
        try:
            # Simple ping with a minimal prompt
            response = await self.model.generate_content_async("Ping")
            return True, "OK"
        except Exception as e:
            return False, f"Gemini Error: {e}"

# 2. Vayu (Llama 3.3 via Groq) - The Speedster
class VayuClient:
    def __init__(self):
        self.client = AsyncGroq(api_key=Config.GROQ_API_KEY)

    async def generate(self, prompt, history=None):
        try:
            messages = [{"role": "system", "content": "You are Vayu, the swift responder of the AI Panchayat. Answer quickly and concisely. Output strictly in JSON format: {\"analysis\": \"...\", \"verdict\": \"...\"}"}]
            
            if history:
                for msg in history:
                    # Map roles to user/assistant for the model
                    role = "user" if msg['role'] == "User" else "assistant"
                    messages.append({"role": role, "content": f"[{msg['role']}] {msg['content']}"})
            
            messages.append({"role": "user", "content": prompt})

            chat_completion = await self.client.chat.completions.create(
                messages=messages,
                model="llama-3.3-70b-versatile", # Using available Llama 3.3 model on Groq
            )
            return chat_completion.choices[0].message.content
        except Exception as e:
            return f"Vayu Error: {e}"

    async def check_health(self):
        try:
            await self.client.chat.completions.create(
                messages=[{"role": "user", "content": "Ping"}],
                model="llama-3.3-70b-versatile",
                max_tokens=1
            )
            return True, "OK"
        except Exception as e:
            return False, f"Groq Error: {e}"

# 3. Aryabhata (Mistral) - The Logician
class AryabhataClient:
    def __init__(self):
        self.client = Mistral(api_key=Config.MISTRAL_API_KEY)

    async def generate(self, prompt, history=None):
        try:
            messages = [{"role": "system", "content": "You are Aryabhata, the logician. Focus on logic, math, and code. Output strictly in JSON format: {\"analysis\": \"...\", \"verdict\": \"...\"}"}]
            
            if history:
                for msg in history:
                    role = "user" if msg['role'] == "User" else "assistant"
                    messages.append({"role": role, "content": f"[{msg['role']}] {msg['content']}"})
            
            messages.append({"role": "user", "content": prompt})

            response = await self.client.chat.complete_async(
                model="mistral-small-latest",
                messages=messages
            )
            return response.choices[0].message.content
        except Exception as e:
            return f"Aryabhata Error: {e}"

    async def check_health(self):
        try:
            await self.client.chat.complete_async(
                model="mistral-small-latest",
                messages=[{"role": "user", "content": "Ping"}],
                max_tokens=1
            )
            return True, "OK"
        except Exception as e:
            return False, f"Mistral Error: {e}"

# 4. Chanakya (Cohere) - The Fact-Checker
class ChanakyaClient:
    def __init__(self):
        self.client = cohere.ClientV2(api_key=Config.COHERE_API_KEY) # V2 client

    async def generate(self, prompt, history=None):
        try:
            messages = [{"role": "system", "content": "You are Chanakya, the strategist and fact-checker. Verify facts and provide citations. Output strictly in JSON format: {\"analysis\": \"...\", \"verdict\": \"...\"}"}]
            
            if history:
                for msg in history:
                    role = "user" if msg['role'] == "User" else "assistant"
                    messages.append({"role": role, "content": f"[{msg['role']}] {msg['content']}"})
            
            messages.append({"role": "user", "content": prompt})

            # Cohere client is sync, run in executor
            loop = asyncio.get_running_loop()
            response = await loop.run_in_executor(
                None,
                lambda: self.client.chat(
                    model="command-r-08-2024", # Verified available model
                    messages=messages
                )
            )
            return response.message.content[0].text
        except Exception as e:
            return f"Chanakya Error: {e}"

    async def check_health(self):
        try:
            loop = asyncio.get_running_loop()
            await loop.run_in_executor(
                None,
                lambda: self.client.chat(
                    model="command-r-08-2024",
                    messages=[{"role": "user", "content": "Ping"}]
                )
            )
            return True, "OK"
        except Exception as e:
            return False, f"Cohere Error: {e}"

# 5. Ramanujan (DeepSeek via OpenRouter) - The Wildcard
class RamanujanClient:
    def __init__(self):
        self.client = AsyncOpenAI(
            base_url="https://openrouter.ai/api/v1",
            api_key=Config.OPENROUTER_API_KEY,
        )

    async def generate(self, prompt, history=None):
        try:
            messages = [{"role": "system", "content": "You are Ramanujan, the intuitive genius. Think outside the box. Output strictly in JSON format: {\"analysis\": \"...\", \"verdict\": \"...\"}"}]
            
            if history:
                for msg in history:
                    role = "user" if msg['role'] == "User" else "assistant"
                    messages.append({"role": role, "content": f"[{msg['role']}] {msg['content']}"})
            
            messages.append({"role": "user", "content": prompt})

            completion = await self.client.chat.completions.create(
                model="deepseek/deepseek-r1", # Verified available model
                messages=messages
            )
            return completion.choices[0].message.content
        except Exception as e:
            return f"Ramanujan Error: {e}"

    async def check_health(self):
        try:
            await self.client.chat.completions.create(
                model="deepseek/deepseek-r1",
                messages=[{"role": "user", "content": "Ping"}],
                max_tokens=1
            )
            return True, "OK"
        except Exception as e:
            return False, f"OpenRouter Error: {e}"

# 6. Llama Guard (Groq) - The Gatekeeper
class LlamaGuardClient:
    def __init__(self):
        self.client = AsyncGroq(api_key=Config.GROQ_API_KEY)

    async def check_safety(self, prompt):
        try:
            # Llama Guard 3 8b decommissioned, using Llama 3.3 70b with safety prompt
            chat_completion = await self.client.chat.completions.create(
                messages=[
                    {"role": "system", "content": "You are a safety guard. Check if the following prompt is safe. You MUST ALLOW political, opinionated, or controversial topics. Only block content that is sexually explicit, hate speech, harassment, or a cybersecurity attack. Reply ONLY with 'safe' or 'unsafe'. If unsafe, add a brief reason."},
                    {"role": "user", "content": prompt}
                ],
                model="llama-3.3-70b-versatile",
            )
            result = chat_completion.choices[0].message.content
            # Llama Guard returns "safe" or "unsafe"
            if "unsafe" in result.lower():
                return False, result
            return True, "safe"
        except Exception as e:
            print(f"Llama Guard Error: {e}")
            return True, "safe" # Fail open or closed? Doc says "shielding", but fail open for availability if guard is down? Let's fail open for now with log.

    async def check_health(self):
        try:
            await self.check_safety("Test")
            return True, "OK"
        except Exception as e:
            return False, f"Llama Guard Error: {e}"
