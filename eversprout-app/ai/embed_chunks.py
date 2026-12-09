import json
from pathlib import Path
from sentence_transformers import SentenceTransformer

BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data"

chunks = json.loads((DATA_DIR / "chunks.json").read_text(encoding="utf-8"))

if not chunks:
    raise ValueError("Không tìm thấy chunks để tạo embedding")

model = SentenceTransformer("intfloat/multilingual-e5-small")

texts = ["passage: " + chunk["text"] for chunk in chunks]

vectors = model.encode(
    texts,
    batch_size=8,
    normalize_embeddings=True,
    show_progress_bar=True
)

results = []

for chunk, vector in zip(chunks, vectors):
    results.append({
        **chunk,
        "embedding": vector.tolist()
    })

output_path = DATA_DIR / "embeddings.json"
output_path.write_text(
    json.dumps(results, ensure_ascii=False),
    encoding="utf-8"
)

print("Tổng số chunks:", len(results))
print("Số chiều mỗi vector:", len(results[0]["embedding"]))
print("Đã lưu vào:", output_path)
