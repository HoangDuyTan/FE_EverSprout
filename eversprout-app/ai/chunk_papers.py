import json
import re
from pathlib import Path
from pypdf import PdfReader

BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data"

CHUNK_SIZE = 200
OVERLAP = 40

def split_text(text):
    text = re.sub(r"\s+", " ", text).strip()
    words = text.split()

    chunks = []
    step = CHUNK_SIZE - OVERLAP

    for start in range(0, len(words), step):
        chunk = words[start:start + CHUNK_SIZE]

        if chunk:
            chunks.append(" ".join(chunk))

        if start + CHUNK_SIZE >= len(words):
            break

    return chunks


papers = json.loads(
    (DATA_DIR / "papers.json").read_text(encoding="utf-8")
)

all_chunks = []

for paper in papers:
    pdf_path = DATA_DIR / "papers" / paper["file"]
    reader = PdfReader(pdf_path)

    for page_number, page in enumerate(reader.pages, start=1):
        text = page.extract_text() or ""
        chunks = split_text(text)

        for chunk_number, chunk in enumerate(chunks, start=1):
            all_chunks.append({
                "id": f"{paper['id']}-p{page_number}-c{chunk_number}",
                "paper_id": paper["id"],
                "title": paper["title"],
                "year": paper["year"],
                "url": paper["url"],
                "page": page_number,
                "text": chunk
            })

output_path = DATA_DIR / "chunks.json"

output_path.write_text(
    json.dumps(all_chunks, ensure_ascii=False, indent=2),
    encoding="utf-8"
)

print("Tổng số chunks:", len(all_chunks))
print("Đã lưu vào:", output_path)

if all_chunks:
    print("\nChunk đầu tiên:")
    print(json.dumps(all_chunks[0], ensure_ascii=False, indent=2)[:1000])
