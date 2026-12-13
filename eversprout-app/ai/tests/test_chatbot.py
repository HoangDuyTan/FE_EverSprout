import os
import unittest
from pathlib import Path
from unittest.mock import MagicMock, patch

from intent_router import classify_intent


class IntentTests(unittest.TestCase):
    def test_greeting(self):
        self.assertEqual(classify_intent("Xin chào!"), "greeting")

    def test_products(self):
        for question in ["Cây bưởi bao nhiêu tiền?", "Cây nào dễ trồng?", "Shop có bán cây bưởi không?"]:
            self.assertEqual(classify_intent(question), "product", question)

    def test_care(self):
        for question in ["Cây bưởi bị vàng lá", "Cây cam thiếu nước", "Cách trồng rau sạch?"]:
            self.assertEqual(classify_intent(question), "care", question)

    def test_out_of_scope(self):
        self.assertEqual(classify_intent("React Router hoạt động thế nào?"), "other")
        self.assertEqual(classify_intent("Cách làm bánh pizza?"), "other")


class ChatTests(unittest.TestCase):
    def setUp(self):
        import main
        self.main = main
        self.client = __import__("fastapi.testclient", fromlist=["TestClient"]).TestClient(main.app)

    def test_health(self):
        response = self.client.get("/api/health")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["status"], "ok")

    def test_cors_preflight(self):
        response = self.client.options("/api/chat", headers={
            "Origin": "http://localhost:5173",
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "content-type",
        })
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.headers.get("access-control-allow-origin"), "http://localhost:5173")

    def test_cors_preflight_other_local_port(self):
        for origin in ["http://localhost:5175", "http://127.0.0.1:4173"]:
            response = self.client.options("/api/chat", headers={
                "Origin": origin,
                "Access-Control-Request-Method": "POST",
                "Access-Control-Request-Headers": "content-type",
            })
            self.assertEqual(response.status_code, 200, origin)
            self.assertEqual(response.headers.get("access-control-allow-origin"), origin)

    def test_cors_rejects_remote_origin(self):
        response = self.client.options("/api/chat", headers={
            "Origin": "http://evil.example.com",
            "Access-Control-Request-Method": "POST",
        })
        self.assertIsNone(response.headers.get("access-control-allow-origin"))

    def test_validation(self):
        response = self.client.post("/api/chat", json={"question": "   "})
        self.assertEqual(response.status_code, 422)

    def test_greeting_without_api_key(self):
        with patch.dict(os.environ, {"GROQ_API_KEY": ""}):
            response = self.client.post("/api/chat", json={"question": "Xin chào"})
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["intent"], "greeting")
        self.assertEqual(response.json()["sources"], [])

    def test_products_pass_catalog_to_model(self):
        completion = MagicMock()
        completion.choices = [MagicMock(message=MagicMock(content="Cây bưởi: 80.000đ, còn 60 cây."))]
        with patch.dict(os.environ, {"GROQ_API_KEY": "fake-key"}), patch.object(self.main, "Groq") as groq:
            groq.return_value.chat.completions.create.return_value = completion
            response = self.client.post("/api/chat", json={
                "question": "Cây bưởi giá bao nhiêu?",
                "products": [{"id": 4, "name": "Cây giống Bưởi Da Xanh", "price": 80000, "stock": 60}]
            })
            messages = groq.return_value.chat.completions.create.call_args.kwargs["messages"]
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["intent"], "product")
        self.assertIn("80.000đ", messages[-1]["content"])
        self.assertEqual(response.json()["sources"], [])

    def test_care_cites_only_used_sources(self):
        completion = MagicMock()
        completion.choices = [MagicMock(message=MagicMock(content="Có thể ảnh hưởng tăng trưởng [1]."))]
        mock_papers = [
            {"title": "Paper A", "url": "https://doi.org/10.1234/a", "page": 2, "text": "Water stress...", "score": 0.8},
            {"title": "Paper B", "url": "https://doi.org/10.1234/b", "page": 3, "text": "Other...", "score": 0.7},
        ]
        with patch.dict(os.environ, {"GROQ_API_KEY": "fake-key"}), patch.object(self.main, "Groq") as groq, patch.object(self.main, "search_papers", return_value=mock_papers):
            groq.return_value.chat.completions.create.return_value = completion
            response = self.client.post("/api/chat", json={"question": "Thiếu nước ảnh hưởng ra sao?"})
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["intent"], "care")
        self.assertEqual(len(response.json()["sources"]), 1)
        self.assertEqual(response.json()["sources"][0]["ref"], 1)


if __name__ == "__main__":
    unittest.main()
