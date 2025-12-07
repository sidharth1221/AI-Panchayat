import asyncio
import json
import time
import warnings

# Suppress Pydantic V1 compatibility warnings from dependencies (e.g., Cohere)
warnings.filterwarnings("ignore", category=UserWarning, module="pydantic")
from upstash_redis import Redis
from vega.config import Config
from vega.clients import SanjayaClient, VayuClient, AryabhataClient, ChanakyaClient, RamanujanClient, LlamaGuardClient
from supabase import create_client, Client
from vega.crypto_utils import encrypt
from datetime import datetime

# Initialize Clients
redis = Redis(url=Config.UPSTASH_REDIS_REST_URL, token=Config.UPSTASH_REDIS_REST_TOKEN)
supabase: Client = create_client(Config.SUPABASE_URL, Config.SUPABASE_KEY)

sanjaya = SanjayaClient()
vayu = VayuClient()
aryabhata = AryabhataClient()
chanakya = ChanakyaClient()
ramanujan = RamanujanClient()
llama_guard = LlamaGuardClient()

QUEUE_KEY = "panchayat_jobs"

async def get_response(client, name, prompt, all_clients, history=None):
    """
    Helper function to get response from a model with Dynamic Pool Fallback.
    """
    try:
        # Attempt primary model
        # Check if client.generate accepts history (it should now)
        try:
            response = await client.generate(prompt, history=history)
        except TypeError:
             # Fallback for clients that might not have updated signature yet (safety)
            response = await client.generate(prompt)
            
        # Check for error strings
        if response and "Error" in response and len(response) < 200: 
             raise Exception(response)
        return response
    except Exception as e:
        print(f"⚠️ {name} Failed: {e}")
        
        # Dynamic Fallback: Try other clients in the pool
        for fallback_name, fallback_client in all_clients.items():
            if fallback_name == name:
                continue # Skip self
            
            print(f"🔄 Falling back to {fallback_name} for {name}'s task...")
            try:
                # Modify prompt to inform fallback model of its role
                fallback_prompt = f"[System: You are stepping in for {name}. Please provide your perspective as if you were them, or your own best judgement.]\n\n{prompt}"
                response = await fallback_client.generate(fallback_prompt)
                return f"[Fallback by {fallback_name}] {response}"
            except Exception as e2:
                print(f"   ❌ {fallback_name} also failed: {e2}")
                continue # Try next model
        
        return f"Error: All models failed for {name}'s task."

async def distribute_tasks(prompt):
    """
    Uses Sanjaya (Gemini) to break down a complex user prompt into sub-tasks 
    and assign them to the best-suited model.
    """
    try:
        planning_prompt = f"""
        You are the Supervisor of the AI Panchayat. 
        Your goal is to break down the user's request into distinct events/tasks and assign each to the most capable model.
        
        The Council Members:
        1. Aryabhata: Math, Logic, Physics, Coding, Complex Calculations.
        2. Chanakya: History, Politics, Facts, Current Events, Geography.
        3. Vayu: General knowledge, Creative writing, Simple queries, Speed.
        4. Ramanujan: Abstract thinking, Philosophy, Riddles, "Wildcard" difficult problems.
        
        User Request: "{prompt}"
        
        Output STRICTLY a JSON list of objects:
        [
            {{ "task": "Calculate the trajectory...", "model": "aryabhata" }},
            {{ "task": "Explain the historical context...", "model": "chanakya" }}
        ]
        """
        response = await sanjaya.generate(planning_prompt)
        # Clean response to get just JSON
        start = response.find('[')
        end = response.rfind(']') + 1
        if start != -1 and end != -1:
            json_str = response[start:end]
            return json.loads(json_str)
        else:
             # Fallback: Just give it all to Vayu if parsing fails
             return [{"task": prompt, "model": "vayu"}]
    except Exception as e:
        print(f"Task Distribution Error: {e}")
        return [{"task": prompt, "model": "vayu"}]

async def classify_complexity(prompt, mode=None):
    if mode == "multitask" or mode == "debate":
        return "MULTITASK"
    if mode == "speed":
        return "SIMPLE"
    if mode == "council":
        return "COMPLEX"
        
    try:
        # Use Vayu (Llama 3.3) for speed
        analysis_prompt = f"""
        Analyze the following user prompt. Determine if it is 'SIMPLE' (greetings, basic facts, simple requests) or 'COMPLEX' (requires reasoning, debate, multiple perspectives).
        
        User Prompt: "{prompt}"
        
        Respond ONLY with 'SIMPLE' or 'COMPLEX'.
        """
        response = await vayu.generate(analysis_prompt)
        if response and "SIMPLE" in response.upper():
            return "SIMPLE"
        return "COMPLEX"
    except Exception as e:
        print(f"Router Error: {e}")
        return "COMPLEX" # Default to complex on error

async def process_job(job_data):
    job_id = job_data.get("id")
    prompt = job_data.get("prompt")
    image_url = job_data.get("image_url")
    user_id = job_data.get("user_id")
    mode = job_data.get("mode") # "speed" or "council" or None
    
    start_time = time.time()
    models_used = []

    print(f"Processing Job {job_id}: {prompt[:50]}...")

    # 0. Kavacha: Llama Guard Check
    is_safe, safety_reason = await llama_guard.check_safety(prompt)
    if not is_safe:
        print(f"Job {job_id} Rejected by Kavacha: {safety_reason}")
        # Store rejection
        data = {
            "job_id": job_id,
            "user_id": user_id,
            "prompt": encrypt(prompt),
            "verdict": encrypt(f"Petition Rejected by Kavacha Protocol. Reason: {safety_reason}"),
            "created_at": time.strftime('%Y-%m-%d %H:%M:%S')
        }
        try:
            supabase.table("verdicts").insert(data).execute()
            redis.set(f"job:{job_id}", json.dumps({"status": "completed", "verdict": "Petition Rejected by Kavacha Protocol."}))
        except Exception as e:
            print(f"Database Error: {e}")
        return

    # 0.1 Fetch History (Context)
    # Priority: Payload History (from Frontend) > DB History (Legacy/Fallback)
    history = job_data.get("history", [])
    
    if not history:
        try:
            # Fetch last 10 verdicts for this user
            response = supabase.table("verdicts").select("prompt, verdict, created_at").eq("user_id", user_id).order("created_at", desc=True).limit(10).execute()
            raw_history = response.data
            
            # Reverse to chronological order
            raw_history.reverse()
            
            for item in raw_history:
                try:
                    decrypted_prompt = decrypt(item['prompt'])
                    decrypted_verdict = decrypt(item['verdict'])
                    
                    # Parse verdict if it's JSON to get the final text
                    final_text = decrypted_verdict
                    try:
                        v_json = json.loads(decrypted_verdict)
                        if isinstance(v_json, dict):
                            final_text = v_json.get("final_verdict") or v_json.get("verdict") or decrypted_verdict
                    except:
                        pass
                    
                    history.append({"role": "User", "content": decrypted_prompt})
                    history.append({"role": "Sanjaya", "content": final_text})
                except:
                    continue
                    
        except Exception as e:
            print(f"History Fetch Error: {e}")
            # Continue without history if fetch fails

    # 0.5 Smart Routing
    complexity = await classify_complexity(prompt, mode)
    print(f"Job {job_id} Complexity: {complexity} (Mode: {mode})")
    
    named_results = {}
    verdict = ""
    
    if complexity == "SIMPLE":
        print("⚡ Fast Tracking Simple Query via Vayu...")
        # Vayu answers directly (The Speedster)
        vayu_response = await vayu.generate(prompt, history=history)
        verdict = vayu_response
        models_used.append("vayu")
        
        named_results = {
            "vayu": vayu_response,
            "aryabhata": "Skipped (Simple Query)",
            "chanakya": "Skipped (Simple Query)",
            "ramanujan": "Skipped (Simple Query)",
            "sanjaya": "Skipped (Simple Query)"
        }
    else:
        # Fan-out: Request all 5 models in parallel with Dynamic Fallback Logic
        
        # Define the pool of available clients
        client_pool = {
            "Vayu": vayu,
            "Aryabhata": aryabhata,
            "Chanakya": chanakya,
            "Ramanujan": ramanujan,
        }

        if complexity == "MULTITASK":
             print("🔀 Multi-Task Mode: Distributing tasks...")
             sub_tasks = await distribute_tasks(prompt)
             
             tasks = []
             for task_info in sub_tasks:
                 model_name = task_info.get("model", "vayu").lower()
                 if model_name not in models_used: models_used.append(model_name)
                 task_prompt = task_info.get("task", "")
                 
                 client = vayu # Default
                 c_name = "Vayu"
                 
                 if "aryabhata" in model_name:
                     client = aryabhata
                     c_name = "Aryabhata"
                 elif "chanakya" in model_name:
                     client = chanakya
                     c_name = "Chanakya"
                 elif "ramanujan" in model_name:
                     client = ramanujan
                     c_name = "Ramanujan"
                 elif "sanjaya" in model_name:
                     client = sanjaya
                     c_name = "Sanjaya"
                     
                 print(f"   -> Assigning to {c_name}: {task_prompt[:30]}...")
                 tasks.append(get_response(client, c_name, task_prompt, client_pool, history=history))
                 
             results = await asyncio.gather(*tasks)
             
             # Map results back to names (heuristically taking the first model name found)
             named_results = {}
             for i, task_info in enumerate(sub_tasks):
                  model_key = task_info.get("model", "vayu").lower()
                  # Clean up key to match standard keys
                  if "aryabhata" in model_key: key = "aryabhata"
                  elif "chanakya" in model_key: key = "chanakya"
                  elif "ramanujan" in model_key: key = "ramanujan"
                  elif "sanjaya" in model_key: key = "sanjaya"
                  else: key = "vayu"
                  
                  # If multiple tasks go to same model, append
                  if key in named_results:
                      named_results[key] += f"\n\n[Task {i+1}]: {results[i]}"
                  else:
                      named_results[key] = f"[Task {i+1}]: {results[i]}"

             # Fill missing with "Skipped" to avoid UI issues
             for k in ["vayu", "aryabhata", "chanakya", "ramanujan"]:
                 if k not in named_results:
                     named_results[k] = "Skipped (Not Assigned)"

        else:
            # Standard Council Mode
            tasks = [
                get_response(vayu, "Vayu", prompt, client_pool, history=history),
                get_response(aryabhata, "Aryabhata", prompt, client_pool, history=history),
                get_response(chanakya, "Chanakya", prompt, client_pool, history=history),
                get_response(ramanujan, "Ramanujan", prompt, client_pool, history=history)
            ]
            models_used = ["vayu", "aryabhata", "chanakya", "ramanujan"]
            
            results = await asyncio.gather(*tasks)
            
            # Map results back to names
            named_results = {
                "vayu": results[0],
                "aryabhata": results[1],
                "chanakya": results[2],
                "ramanujan": results[3]
            }
    
        # Synthesis Phase
        print(f"Synthesizing Verdict for Job {job_id}...")
        verdict = await sanjaya.synthesize(prompt, named_results)
        models_used.append("sanjaya")

    # Calculate Metrics
    elapsed = time.time() - start_time
    latency_ms = int(elapsed * 1000)
    
    # Simple cost estimation heuristic
    cost_usd = 0.002 # Base cost
    if mode == "council": cost_usd = 0.015
    elif mode == "multitask": cost_usd = 0.020
    
    # Inject Metadata into Verdict
    try:
        verdict_json = json.loads(verdict)
        if isinstance(verdict_json, dict):
            verdict_json["metadata"] = {
                "mode": mode,
                "latency_ms": latency_ms,
                "models_used": models_used,
                "timestamp": datetime.now().isoformat()
            }
            verdict = json.dumps(verdict_json)
    except:
        # If verdict is just text, try to wrap it or leave it
        pass

    # Store Metrics in Supabase
    try:
        supabase.table("metrics").insert({
            "job_id": job_id,
            "mode": mode,
            "latency_ms": latency_ms,
            "cost_usd": cost_usd,
            "models_used": models_used,
            "timestamp": datetime.now().isoformat()
        }).execute()
    except Exception as e:
        print(f"Metrics Log Error: {e}")

    # Store in Supabase
    # 1. Store the Verdict (Encrypted)
    data = {
        "job_id": job_id,
        "user_id": user_id,
        "prompt": encrypt(prompt),
        "verdict": encrypt(verdict),
        "sanjaya_vote": encrypt(named_results.get("sanjaya", "N/A (Judge)")),
        "vayu_vote": encrypt(named_results.get("vayu", "")),
        "aryabhata_vote": encrypt(named_results.get("aryabhata", "")),
        "chanakya_vote": encrypt(named_results.get("chanakya", "")),
        "ramanujan_vote": encrypt(named_results.get("ramanujan", "")),
        "created_at": time.strftime('%Y-%m-%d %H:%M:%S')
    }
    
    try:
        supabase.table("verdicts").insert(data).execute()
        print(f"Job {job_id} Completed and Saved.")
        
        # Notify Frontend via Redis (Pub/Sub or Result Key)
        # Using a simple result key for polling
        redis.set(f"job:{job_id}", json.dumps({"status": "completed", "verdict": verdict}))
        
    except Exception as e:
        print(f"Database Error: {e}")

async def check_system_health():
    print("\n--- 🛡️  Kavacha Protocol: System Health Check ---")
    
    # Check Redis
    try:
        redis.ping()
        print("✅ Redis: Connected")
    except Exception as e:
        print(f"❌ Redis: Failed ({e})")
        return False

    # Check Supabase
    try:
        # Simple query to check connection
        # supabase.table("verdicts").select("count", count="exact").execute()
        # Using a lightweight auth check or just assuming client init is ok if no error
        print("✅ Supabase: Client Initialized") 
    except Exception as e:
        print(f"❌ Supabase: Failed ({e})")
        return False

    # Check Pancha Ratna
    clients = {
        "Sanjaya (Gemini)": sanjaya,
        "Vayu (Groq)": vayu,
        "Aryabhata (Mistral)": aryabhata,
        "Chanakya (Cohere)": chanakya,
        "Ramanujan (OpenRouter)": ramanujan,
        "Llama Guard": llama_guard
    }

    all_healthy = True
    for name, client in clients.items():
        is_healthy, msg = await client.check_health()
        if is_healthy:
            print(f"✅ {name}: Online")
        else:
            print(f"❌ {name}: Offline ({msg})")
            all_healthy = False
    
    print("--------------------------------------------------\n")
    return all_healthy

async def worker_loop():
    print("Vega Engine Initializing...")
    
    # Run Health Check
    if not await check_system_health():
        print("⚠️  System Health Check Failed. Some components are offline.")
        print("    Starting anyway in degraded mode...")
    else:
        print("🚀 System Health Check Passed. All systems operational.")

    print("Vega Engine Started. Waiting for petitions...")
    while True:
        # Pop from Redis Queue (Blocking pop not supported in REST API, so polling)
        # lpop returns the element or None
        job_json = redis.lpop(QUEUE_KEY)
        
        if job_json:
            try:
                job_data = json.loads(job_json)
                # Run in background task to allow concurrency
                asyncio.create_task(process_job(job_data))
            except Exception as e:
                print(f"Job Parse Error: {e}")
        else:
            await asyncio.sleep(1) # Poll interval

if __name__ == "__main__":
    try:
        asyncio.run(worker_loop())
    except KeyboardInterrupt:
        print("Vega Engine Stopped.")
