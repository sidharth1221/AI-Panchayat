import asyncio
import os
import cohere
from openai import AsyncOpenAI
from vega.config import Config

async def list_openrouter_models():
    print("\n--- OpenRouter Models ---")
    try:
        client = AsyncOpenAI(
            base_url="https://openrouter.ai/api/v1",
            api_key=Config.OPENROUTER_API_KEY,
        )
        models = await client.models.list()
        # Filter for deepseek
        deepseek_models = [m.id for m in models.data if "deepseek" in m.id.lower()]
        print("Available DeepSeek Models:")
        for m in deepseek_models:
            print(f" - {m}")
    except Exception as e:
        print(f"OpenRouter Error: {e}")

def list_cohere_models():
    print("\n--- Cohere Models ---")
    try:
        client = cohere.ClientV2(api_key=Config.COHERE_API_KEY)
        models = client.models.list()
        # Filter for command
        command_models = [m.name for m in models.models if "command" in m.name.lower()]
        print("Available Command Models:")
        for m in command_models:
            print(f" - {m}")
    except Exception as e:
        print(f"Cohere Error: {e}")

async def main():
    await list_openrouter_models()
    list_cohere_models()

if __name__ == "__main__":
    asyncio.run(main())
