import json
from typing import List, Dict, Any

class CitationManager:
    def __init__(self, search_results: List[Dict[str, Any]]):
        """
        Initializes the CitationManager with search results.
        Assigns an ID to each source.
        """
        self.citations = []
        for index, result in enumerate(search_results, start=1):
            self.citations.append({
                "id": index,
                "title": result.get("title", ""),
                "url": result.get("url", "")
            })
        self.raw_results = search_results

    def get_context_str(self) -> str:
        """
        Formats search results for context builder with explicit numeric IDs.
        """
        context_parts = []
        for item, result in zip(self.citations, self.raw_results):
            part = (
                f"[{item['id']}] Title: {item['title']}\n"
                f"Source: {item['url']}\n"
                f"Content: {result.get('content', '')}"
            )
            context_parts.append(part)
        return "\n\n".join(context_parts)

    def get_citations_json(self) -> str:
        """
        Returns the citations in JSON format.
        """
        return json.dumps(self.citations, indent=2)

    def get_citations(self) -> List[Dict[str, Any]]:
        """
        Returns the raw list of citations.
        """
        return self.citations
