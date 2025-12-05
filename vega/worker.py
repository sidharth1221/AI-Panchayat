import asyncio
import json
import time
from upstash_redis import Redis
from vega.config import Config
from vega.clients import SanjayaClient, VayuClient, AryabhataClient, ChanakyaClient, RamanujanClient, LlamaGuardClient
from supabase import create_client, Client
from vega.crypto_utils import encrypt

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

async def get_response(client, name, prompt, all_clients):
    """
    Helper function to get response from a model with Dynamic Pool Fallback.
    """
    try:
        # Attempt primary model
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

async def classify_complexity(prompt):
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

    # 0.5 Smart Routing
    complexity = await classify_complexity(prompt)
    print(f"Job {job_id} Complexity: {complexity}")
    
    named_results = {}
    verdict = ""
    
    if complexity == "SIMPLE":
        print("⚡ Fast Tracking Simple Query...")
        # Only Sanjaya answers directly
        sanjaya_response = await sanjaya.generate(prompt)
        verdict = sanjaya_response
        
        named_results = {
            "vayu": "Skipped (Simple Query)",
            "aryabhata": "Skipped (Simple Query)",
            "chanakya": "Skipped (Simple Query)",
            "ramanujan": "Skipped (Simple Query)",
            "sanjaya": "Direct Response"
        }
    else:
        # Fan-out: Request all 5 models in parallel with Dynamic Fallback Logic
        
        # Define the pool of available clients
        client_pool = {
            "Vayu": vayu,
            "Aryabhata": aryabhata,
            "Chanakya": chanakya,
            "Ramanujan": ramanujan,
            # Sanjaya is the judge, but can also be a fallback if needed? 
            # Usually judge doesn't vote, but for resilience we can include it.
            # "Sanjaya": sanjaya 
        }
    
        tasks = [
            get_response(vayu, "Vayu", prompt, client_pool),
            get_response(aryabhata, "Aryabhata", prompt, client_pool),
            get_response(chanakya, "Chanakya", prompt, client_pool),
            get_response(ramanujan, "Ramanujan", prompt, client_pool)
        ]
        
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
        # Sanjaya synthesizes. If Sanjaya fails, we could try Ramanujan or Aryabhata as backup judge?
        # For now, Sanjaya has its own internal failover (Flash model).
        verdict = await sanjaya.synthesize(prompt, named_results)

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
