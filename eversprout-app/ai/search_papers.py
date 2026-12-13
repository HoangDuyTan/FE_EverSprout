import json
import threading
from functools import lru_cache
from pathlib import Path
import numpy as np

DATA_PATH = Path(__file__).resolve().parent / "data" / "embeddings.json"
_model_lock = threading.Lock()


@lru_cache(maxsize=1)
def _load_model():
    from sentence_transformers import SentenceTransformer
    return SentenceTransformer("intfloat/multilingual-e5-small")


def get_model():
    with _model_lock:
        return _load_model()


def warm_up():
    if not DATA_PATH.is_file():
        return
    try:
        get_model()
        print("[AI] Model RAG đã sẵn sàng", flush=True)
    except Exception as exc:
        print("[AI] Không nạp được model RAG:", type(exc).__name__, exc, flush=True)


def search_papers(question: str, top_k: int = 3) -> list[dict]:
    if not DATA_PATH.is_file():
        return []

    chunks = json.loads(DATA_PATH.read_text(encoding="utf-8"))
    if not chunks:
        return []

    query_vector = get_model().encode("query: " + question, normalize_embeddings=True)
    document_vectors = np.asarray([chunk["embedding"] for chunk in chunks], dtype=np.float32)
    if document_vectors.ndim != 2 or document_vectors.shape[1] != len(query_vector):
        raise ValueError("Embedding không hợp lệ. Hãy chạy lại python embed_chunks.py")

    scores = document_vectors @ query_vector
    indices = np.argsort(scores)[::-1][:max(0, min(top_k, 5))]
    return [
        {
            "title": chunks[i]["title"],
            "url": chunks[i]["url"],
            "page": chunks[i]["page"],
            "text": chunks[i]["text"],
            "score": float(scores[i]),
        }
        for i in indices
    ]


if __name__ == "__main__":
    question = input("Nhập câu hỏi: ").strip()
    for index, item in enumerate(search_papers(question), start=1):
        print(f"\n[{index}] Điểm: {item['score']:.4f} | Trang: {item['page']}")
        print(item["title"], item["url"])
        print(item["text"][:400])
