import unicodedata
import re

def normalize(text: str) -> str:
    text = text.lower().strip()
    text = unicodedata.normalize("NFD", text)
    return "".join(ch for ch in text if unicodedata.category(ch) != "Mn").replace("đ", "d")

def contains(text: str, phrase: str) -> bool:
    return bool(re.search(r"(?<![a-z0-9])" + re.escape(phrase) + r"(?![a-z0-9])", text))


def classify_intent(question: str) -> str:
    text = normalize(question).strip(" .!?\n")

    greetings = {"xin chao", "chao", "hi", "hello", "hey", "chao shop", "alo"}
    if text in greetings:
        return "greeting"

    product_words = [
        "gia", "bao nhieu tien", "mua", "ban cay", "shop ban", "co ban", "ban gi",
        "san pham", "con hang", "het hang", "ton kho", "shop co",
        "cua hang co", "dat hang", "loai cay nao", "cay nao", "chon cay",
        "goi y cay", "de xuat cay", "tu van cay", "tim cay",
        "phi ship", "giao hang", "thanh toan", "khuyen mai", "bao nhieu dong"
    ]
    if any(contains(text, phrase) for phrase in product_words):
        return "product"

    care_words = [
        "cham soc", "cham", "tuoi", "thieu nuoc", "ngap", "ung nuoc", "heo",
        "vang la", "benh", "sau benh", "sau hai", "sau an la",
        "trong cay", "trong chau", "trong hoa", "trong rau", "cach trong",
        "dat trong", "anh sang", "phan bon", "bon phan", "dinh duong",
        "re cay", "ra hoa", "ra trai", "phat trien", "sinh truong",
        "do am", "nhiet do", "cat tia", "uom", "nay mam", "cay bi", "la bi"
    ]
    if any(contains(text, phrase) for phrase in care_words):
        return "care"

    return "other"
