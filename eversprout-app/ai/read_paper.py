from pathlib import Path
from pypdf import PdfReader

BASE_DIR = Path(__file__).resolve().parent
pdf_path = BASE_DIR / "data" / "papers" / "citrus_seedling_water_stress.pdf"
output_path = BASE_DIR / "data" / "paper_text.txt"

reader = PdfReader(pdf_path)

print("Số trang PDF:", len(reader.pages))

all_text = []

for page_number, page in enumerate(reader.pages, start=1):
    text = page.extract_text() or ""

    if text.strip():
        all_text.append(f"\n--- Trang {page_number} ---\n{text}")

    print(f"Trang {page_number}: {len(text)} ký tự")

content = "\n".join(all_text)

if content.strip():
    output_path.write_text(content, encoding="utf-8")

    print("\nTổng số ký tự:", len(content))
    print("\nNội dung mẫu:\n")
    print(content[:1000])
    print("\nĐã lưu nội dung vào:", output_path)
else:
    print("Không trích xuất được văn bản từ PDF.")
