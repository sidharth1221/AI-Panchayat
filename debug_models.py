import asyncio
from vega.clients import SanjayaClient, VayuClient, AryabhataClient, ChanakyaClient, RamanujanClient, LlamaGuardClient

async def test_models():
    print("--- Diagnostic Report ---")
    
    clients = {
        "Sanjaya (Gemini)": SanjayaClient(),
        "Vayu (Groq)": VayuClient(),
        "Aryabhata (Mistral)": AryabhataClient(),
        "Chanakya (Cohere)": ChanakyaClient(),
        "Ramanujan (OpenRouter)": RamanujanClient(),
        "Llama Guard": LlamaGuardClient()
    }

    for name, client in clients.items():
        print(f"\nTesting {name}...")
        try:
            is_healthy, msg = await client.check_health()
            if is_healthy:
                print(f"✅ PASS")
            else:
                print(f"❌ FAIL: {msg}")
        except Exception as e:
            print(f"❌ CRITICAL FAIL: {e}")

if __name__ == "__main__":
    asyncio.run(test_models())
