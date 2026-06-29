from .base import SearchProvider
from tavily import TavilyClient
import os

class TavilySearch(SearchProvider):
    def __init__(self):
        self.tavily = TavilyClient(api_key=os.getenv("TAVILY_KEY"))
    
    def search(self, query: str):
        response = self.tavily.search(query=query, max_results=5)
        return response
