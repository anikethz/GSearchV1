from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
import json
import os
import uuid
from datetime import datetime, timezone

from main import get_result

app = FastAPI(title="GSearch V1 API")

# ---------------------------------------------------------------------------
# CORS — allow Vite dev server and any local origin
# ---------------------------------------------------------------------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------------------------------------------
# Conversation history helpers
# ---------------------------------------------------------------------------
HISTORY_FILE = os.path.join(os.path.dirname(__file__), "conversations.json")


def _read_history() -> list:
    if not os.path.exists(HISTORY_FILE):
        return []
    with open(HISTORY_FILE, "r", encoding="utf-8") as f:
        try:
            return json.load(f)
        except json.JSONDecodeError:
            return []


def _write_history(history: list) -> None:
    with open(HISTORY_FILE, "w", encoding="utf-8") as f:
        json.dump(history, f, indent=2, ensure_ascii=False)


# ---------------------------------------------------------------------------
# Schemas
# ---------------------------------------------------------------------------
class SearchRequest(BaseModel):
    query: str


class HistoryEntry(BaseModel):
    id: str
    query: str
    summary: str
    citations: list
    timestamp: str


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------

@app.post("/api/search")
async def search(request: SearchRequest):
    """
    Stream the AI answer for a search query via SSE.

    SSE event format:
      - data: {"type": "chunk", "text": "..."}      → streamed answer chunks
      - data: {"type": "citations", "data": [...]}   → final citations array
      - data: {"type": "done"}                        → stream complete
    """
    query = request.query.strip()
    if not query:
        raise HTTPException(status_code=400, detail="Query cannot be empty")

    stream_fn, citation_manager = get_result(query)

    def generate():
        full_text = []
        for chunk in stream_fn():
            full_text.append(chunk)
            payload = json.dumps({"type": "chunk", "text": chunk})
            yield f"data: {payload}\n\n"

        # Send citations after streaming completes
        citations = citation_manager.get_citations()
        citations_payload = json.dumps({"type": "citations", "data": citations})
        yield f"data: {citations_payload}\n\n"

        # Persist to conversation history
        summary = "".join(full_text)
        entry = {
            "id": str(uuid.uuid4()),
            "query": query,
            "summary": summary,
            "citations": citations,
            "timestamp": datetime.now(timezone.utc).isoformat(),
        }
        history = _read_history()
        history.insert(0, entry)  # newest first
        _write_history(history)

        done_payload = json.dumps({"type": "done", "id": entry["id"]})
        yield f"data: {done_payload}\n\n"

    return StreamingResponse(
        generate(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
        },
    )


@app.get("/api/history")
async def get_history():
    """Return all conversation history entries, newest first."""
    return _read_history()


@app.post("/api/history")
async def add_history(entry: HistoryEntry):
    """Manually add a history entry (used by client if needed)."""
    history = _read_history()
    history.insert(0, entry.model_dump())
    _write_history(history)
    return {"status": "ok", "id": entry.id}


@app.delete("/api/history/{entry_id}")
async def delete_history(entry_id: str):
    """Delete a history entry by ID."""
    history = _read_history()
    new_history = [h for h in history if h["id"] != entry_id]
    if len(new_history) == len(history):
        raise HTTPException(status_code=404, detail="Entry not found")
    _write_history(new_history)
    return {"status": "ok"}


@app.get("/api/health")
async def health():
    return {"status": "ok"}
