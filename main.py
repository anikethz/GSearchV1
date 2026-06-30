from search.tavily import TavilySearch
from citations import CitationManager
from dotenv import load_dotenv
import os
from google.genai import Client, types

load_dotenv()

search_engine = TavilySearch()
GEMINI_KEY = os.getenv("GEMINI_KEY")
client = Client(api_key=GEMINI_KEY)


def context_builder(query: str):
    """
    Runs the search query and returns the context string + a CitationManager instance.
    """
    results = search_engine.search(query)
    citation_manager = CitationManager(results["results"])
    context = citation_manager.get_context_str()
    return context, citation_manager


def get_prompt(query: str, context: str) -> str:
    search_prompt = f"""
    You are an AI Search Assistant.
    Use ONLY the provided sources.
    If information isn't available, say so.
    Cite sources inline using their numeric IDs like [1], [2], etc.

    Sources:
    {context}

    Question:
    {query}

    Provide a clear, well-structured answer with inline citations.
    """
    return search_prompt


def get_result(query: str):
    """
    Generator that yields text chunks from the Gemini stream,
    then yields a final sentinel with the citations JSON.
    Returns a tuple: (text_generator, citation_manager)
    """
    context, citation_manager = context_builder(query)
    search_prompt = get_prompt(query, context)

    response = client.models.generate_content_stream(
        model="gemini-3.1-flash-lite",
        contents=search_prompt,
    )

    def stream():
        for chunk in response:
            if chunk.text:
                yield chunk.text

    return stream, citation_manager


if __name__ == "__main__":
    stream_fn, citation_manager = get_result("What is the outlook of the BAJAJFINANCE stock?")
    for chunk in stream_fn():
        print(chunk, end="", flush=True)
    print()
    print("\nCitations:")
    print(citation_manager.get_citations_json())
