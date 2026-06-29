from search.tavily import TavilySearch
from dotenv import load_dotenv
import os
from google.genai import Client, types

load_dotenv()

search_engine = TavilySearch()
GEMINI_KEY = os.getenv("GEMINI_KEY")
client = Client(api_key=GEMINI_KEY)

def context_builder(query: str) -> str:
    
    results = search_engine.search(query)
    context = "\n\n".join([f"Source: {r['url']}\nTitle: {r['title']}\nContent: {r['content']}" for r in results['results']])
    return context

def get_prompt(query: str) -> str:
    context = context_builder(query)

    search_prompt = f"""
    You are an AI Search Assistant.
    Use ONLY the provided sources.
    If information isn't available, say so.

    Sources:
    {context}

    Question:
    {query}

    Generate citations.
    """
    return search_prompt

def get_result(query: str):
    search_prompt = get_prompt(query)

    response = client.models.generate_content_stream(
        # model="gemini-3.5-flash",
        model= "gemini-3.1-flash-lite",
        contents=search_prompt
    )
    for chunk in response:
        yield chunk.text

for chunk in get_result('What outlook of the BAJAJFINANCE stock?'):
    print(chunk, end="", flush=True)
print()

